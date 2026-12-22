import { createHash, randomBytes } from 'node:crypto'
import { copyFile, link, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { z } from 'zod'
import { CommitSha, SkillName, SkillRepoId, type SkillEntry, type SkillRef, type SkillRepo } from '@antumi/protocol'
import { Rejection } from './rejection'

// The one plugin every bundle is, so a skill keeps its name (antumi-skills:<skill>) and the
// agent's prompt its text from one start to the next.
export const BUNDLE_PLUGIN = { name: 'antumi-skills', version: '1.0.0' } as const
const BUNDLE_FORMAT_VERSION = 3
// Skills are text with a few scripts; one past this is not, and is left out rather than taking the
// others with it. The bundle's own limit only stops a selection from filling the disk.
export const MAX_SKILL_BYTES = 32 * 1024 * 1024
export const MAX_BUNDLE_BYTES = 128 * 1024 * 1024

const EntrySchema = z.object({ repo: SkillRepoId, commit: CommitSha, skill: SkillName })
const SkippedSchema = EntrySchema.extend({ reason: z.string() })
const Manifest = z.object({ version: z.literal(BUNDLE_FORMAT_VERSION), entries: z.array(EntrySchema), skipped: z.array(SkippedSchema) })
const AnyManifest = z.object({ version: z.number().int().positive(), entries: z.array(EntrySchema), skipped: z.array(EntrySchema).optional() })
type Entry = z.infer<typeof EntrySchema>

// skipped: chosen and installed, but left out of this bundle (too large, unreadable), with why.
export type SkippedSkill = SkillRef & { reason: string }
export type SkillBundle = { dir: string; skills: SkillRef[]; missing: SkillRef[]; skipped: SkippedSkill[] }
// Writes one skill's files into target, spending budget.left; a Rejection leaves the skill out.
export type SkillMaterializer = (repo: SkillRepo, skill: SkillEntry, target: string, budget: { left: number }) => Promise<void>

export const reposDir = (root: string) => path.join(root, 'repos')
export const bundlesDir = (root: string) => path.join(root, 'bundles')

export function safeSkillSegments(dir: string): string[] | null {
  if (dir === '.') return []
  if (!dir || dir.includes('\0') || dir.includes('\\') || dir.startsWith('/') || dir.endsWith('/') || dir.includes(':')) return null
  const parts = dir.split('/')
  if (parts.some((part) => !part || part === '.' || part === '..' || part.toLowerCase() === '.git')) return null
  if (process.platform === 'win32' && parts.some((part) =>
    /[<>"|?*\x00-\x1f]|[. ]$/.test(part) || /^(?:con|prn|aux|nul|(?:com|lpt)[1-9¹²³]) *(?:\.|$)/i.test(part)
  )) return null
  return parts
}

// Windows indexers and recently exited git subprocesses can briefly lock a directory handle on rename.
export async function moveDir(from: string, to: string): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    try {
      await rename(from, to)
      return
    } catch (error) {
      const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined
      if (process.platform !== 'win32' || attempt >= 5 || (code !== 'EPERM' && code !== 'EBUSY' && code !== 'EACCES')) throw error
      await new Promise((resolve) => setTimeout(resolve, 40 * (attempt + 1)))
    }
  }
}

// Names the bundle by what goes in it: the same skills at the same pins give the same folder,
// which keeps an agent's prompt cache warm; a pin moved gives a new one. The plugin's name is in
// the key too, so a bundle of another name is never mistaken for this one.
export function bundleKey(entries: readonly Entry[]): string {
  const sorted = [...entries].sort((a, b) => a.repo.localeCompare(b.repo) || a.skill.localeCompare(b.skill))
  const pinned = JSON.stringify(sorted.map(({ repo, commit, skill }) => ({ repo, commit, skill })))
  return createHash('sha256').update(`${BUNDLE_PLUGIN.name}@v${BUNDLE_FORMAT_VERSION}\n${pinned}`).digest('hex').slice(0, 16)
}

// The folder an agent is given for these skills: the Agent Skills layout under .agents/skills,
// which Cursor reads from a folder it is given, and the same skills as a Claude Code plugin. The
// second layout is hard links to the first, so a skill costs its size once. A skill that cannot be
// written is left out and told of; the others are still given. With every one left out the
// bundle is still written, empty, so the next start does not try again.
// SkillsLibrary serializes builds and removal, so a stale cache can be replaced before publishing.
export async function buildBundle(root: string, repos: readonly SkillRepo[], refs: readonly SkillRef[], materialize: SkillMaterializer): Promise<SkillBundle | null> {
  const chosen: Entry[] = []
  const selected: Array<{ repo: SkillRepo; skill: SkillEntry; entry: Entry }> = []
  const missing: SkillRef[] = []
  for (const ref of refs) {
    const repo = repos.find((each) => each.id === ref.repo)
    const skill = repo?.skills.find((each) => each.name === ref.skill && each.problem === null)
    if (!repo || !skill) { missing.push(ref); continue }
    if (chosen.some((entry) => entry.skill === ref.skill)) throw new Rejection('skills-name-conflict', `两个仓库都有技能 ${ref.skill}`)
    const entry = { repo: repo.id, commit: repo.commit, skill: skill.name }
    chosen.push(entry)
    selected.push({ repo, skill, entry })
  }
  if (chosen.length === 0) return null
  const key = bundleKey(chosen)
  const dir = path.join(bundlesDir(root), key)
  const cached = await readManifest(dir, key)
  if (cached) return { dir, skills: cached.entries.map(skillRef), missing, skipped: cached.skipped.map(({ repo, skill, reason }) => ({ repo, skill, reason })) }
  const tmp = path.join(bundlesDir(root), `.tmp-${randomBytes(4).toString('hex')}`)
  const entries: Entry[] = []
  const skipped: Array<Entry & { reason: string }> = []
  try {
    let left = MAX_BUNDLE_BYTES
    for (const { repo, skill, entry } of selected) {
      const target = path.join(tmp, 'skills', skill.name)
      const budget = { left: Math.min(MAX_SKILL_BYTES, left) }
      try {
        await materialize(repo, skill, target, budget)
      } catch (error) {
        if (!(error instanceof Rejection)) throw error
        await rm(target, { recursive: true, force: true })
        skipped.push({ ...entry, reason: error.reason === 'skills-too-large' && left < MAX_SKILL_BYTES ? 'skills-bundle-full' : error.reason })
        continue
      }
      left -= Math.min(MAX_SKILL_BYTES, left) - budget.left
      await linkTree(target, path.join(tmp, '.agents', 'skills', skill.name))
      entries.push(entry)
    }
    // Both roots exist even when empty: Codex is told of .agents/skills by path.
    for (const layout of ['skills', path.join('.agents', 'skills'), '.claude-plugin']) await mkdir(path.join(tmp, layout), { recursive: true })
    await writeFile(path.join(tmp, '.claude-plugin', 'plugin.json'), `${JSON.stringify(BUNDLE_PLUGIN, null, 2)}\n`)
    await writeFile(path.join(tmp, 'bundle.json'), `${JSON.stringify({ version: BUNDLE_FORMAT_VERSION, entries, skipped, builtAt: Date.now() }, null, 2)}\n`)
    await rm(dir, { recursive: true, force: true })
    await moveDir(tmp, dir)
  } catch (error) {
    await rm(tmp, { recursive: true, force: true })
    throw error
  }
  return { dir, skills: entries.map(skillRef), missing, skipped: skipped.map(({ repo, skill, reason }) => ({ repo, skill, reason })) }
}

const skillRef = ({ repo, skill }: Entry): SkillRef => ({ repo, skill })

const MIB = 1024 * 1024
// What a chat says of skills left out of its start, one sentence per reason.
export function skippedSkillsNotice(skipped: readonly SkippedSkill[], agentLabel: string): string | null {
  if (!skipped.length) return null
  const names = (reason: (each: string) => boolean) => skipped.filter((each) => reason(each.reason)).map((each) => each.skill).join('、')
  const parts = [
    [names((reason) => reason === 'skills-too-large'), `超过 ${MAX_SKILL_BYTES / MIB} MiB`],
    [names((reason) => reason === 'skills-bundle-full'), `放不下（已启用的技能合计超过 ${MAX_BUNDLE_BYTES / MIB} MiB）`],
    [names((reason) => reason !== 'skills-too-large' && reason !== 'skills-bundle-full'), '读不出来']
  ].filter(([list]) => list).map(([list, why]) => `技能 ${list} ${why}`)
  return `${parts.join('；')}，这次没有交给 ${agentLabel}，其余技能照常可用。可在技能设置里关掉它或只给需要的智能体启用。`
}

// Hard links where the file system has them, copies where it does not (another volume, FAT).
async function linkTree(from: string, to: string): Promise<void> {
  await mkdir(to, { recursive: true })
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name)
    const dest = path.join(to, entry.name)
    if (entry.isDirectory()) await linkTree(source, dest)
    else await link(source, dest).catch(() => copyFile(source, dest))
  }
}

async function readManifest(dir: string, key: string): Promise<z.infer<typeof Manifest> | null> {
  try {
    const parsed = Manifest.safeParse(JSON.parse(await readFile(path.join(dir, 'bundle.json'), 'utf8')))
    if (!parsed.success) return null
    return bundleKey([...parsed.data.entries, ...parsed.data.skipped.map(({ repo, commit, skill }) => ({ repo, commit, skill }))]) === key ? parsed.data : null
  } catch {
    return null
  }
}

// Bundles holding a repository's skills, for when the repository goes.
export async function removeBundlesOf(root: string, repoId: string): Promise<void> {
  let names: string[]
  try {
    names = await readdir(bundlesDir(root))
  } catch {
    return
  }
  for (const name of names) {
    const dir = path.join(bundlesDir(root), name)
    const manifest = await readFile(path.join(dir, 'bundle.json'), 'utf8').then((text) => AnyManifest.safeParse(JSON.parse(text))).catch(() => null)
    if (manifest?.success && [...manifest.data.entries, ...manifest.data.skipped ?? []].some((entry) => entry.repo === repoId)) await rm(dir, { recursive: true, force: true })
  }
}
