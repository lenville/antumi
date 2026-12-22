import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { pluginName } from './plugin-name'
import { setLocale } from './i18n'

const plugin = { id: 'p', name: '', sources: [{ name: 'A' }, { name: 'B' }, { name: 'C' }], pages: [] }

describe('list separator follows the interface language', () => {
  afterEach(() => setLocale('zh-CN'))

  it('joins with a comma in English and the enumeration comma in Chinese', () => {
    setLocale('en')
    expect(pluginName(plugin as never)).toBe('A, B, C')
    setLocale('zh-CN')
    expect(pluginName(plugin as never)).toBe('A、B、C')
  })
})

const SRC = fileURLToPath(new URL('../..', import.meta.url))

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return name === 'locales' ? [] : sources(path)
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : []
  })
}

// Renderer and main text that is not a list separator in the interface, or is Chinese by design.
const ALLOWED = new Set([
  'renderer/src/markdown-syntax.ts', // regex over Chinese punctuation
  'renderer/src/voice/voice-text-merger.ts', // transcript punctuation cleanup
  'renderer/src/components/MobileSettings.tsx', // splits what the user typed
  'renderer/src/components/ResumableSessions.tsx', // Chinese-only branch ahead of Intl.ListFormat
])

describe('hard-coded enumeration comma', () => {
  it('is not used to join lists shown in the interface', () => {
    const offenders = sources(SRC)
      .filter((file) => !ALLOWED.has(relative(SRC, file)))
      .filter((file) => /join\(\s*['"`]、['"`]\s*\)|\$\{[^}]*\}、\$\{/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(SRC, file))
    expect(offenders).toEqual([])
  })
})

// Full-width punctuation glued to a value or a catalog text reads wrong in English: it belongs
// in the catalog (see text-punctuation.ts). Comment lines and the catalog itself are not read.
const FULL_WIDTH = '：，；（）。！？'
const GLUED = new RegExp(
  [
    `\\}[${FULL_WIDTH}]`,
    `[${FULL_WIDTH}]\\$?\\{`,
    `join\\(\\s*['"\`][${FULL_WIDTH}]['"\`]\\s*\\)`,
    `[${FULL_WIDTH}]['"\`]\\s*\\+`,
    `\\+\\s*['"\`][${FULL_WIDTH}]`
  ].join('|')
)

// Chinese by design: prompts and templates for agents, danmaku lines, a page of the pet playground
// and the browser host's errors, which go to the agent.
const CHINESE_BY_DESIGN = new Set([
  'renderer/src/agent-patrol.ts',
  'renderer/src/danmaku-local.ts',
  'renderer/src/discussion-requirements.ts',
  'renderer/src/routine-templates.ts',
  'renderer/src/support-report.ts',
  'renderer/src/components/PetPlayground.tsx',
  'main/browser/element-failure.ts',
  'main/browser/actions.ts',
  'main/browser/action-deadline.ts'
])

describe('full-width punctuation in interface text', () => {
  it('is not glued to values or catalog texts', () => {
    const offenders = sources(SRC)
      .filter((file) => !CHINESE_BY_DESIGN.has(relative(SRC, file)) && !ALLOWED.has(relative(SRC, file)))
      .flatMap((file) =>
        readFileSync(file, 'utf8')
          .split('\n')
          .flatMap((line, index) => (/^\s*(\/\/|\*|\/\*)/.test(line) || !GLUED.test(line) ? [] : [`${relative(SRC, file)}:${index + 1}`]))
      )
    expect(offenders).toEqual([])
  })
})
