// What core passes every git it runs itself. A workspace can hold, committed as plain files, a bare
// repository whose config names a command (core.fsmonitor and the like): git run in it takes it for
// the repository it is in and runs that command, outside every sandbox, as core shows a change or a
// branch. Set on the command line, as the agents' git gets it in readOnlyAgentEnv, a repository's own
// config cannot undo either.
export const CORE_GIT_GUARD: readonly string[] = ['-c', 'safe.bareRepository=explicit', '-c', 'core.fsmonitor=false']

// Whether the git core runs knows safe.bareRepository (2.38 and later). An older one passes over it
// in silence and takes a committed bare repository for the one it is in, running the filter and
// textconv commands its config names as core shows a change: a run nobody watches does not start on
// it. No git at all runs none; a git that does not say its version, or a check that fails (a timeout
// on a busy machine), is taken for an old one, and asked again next time rather than kept.
let bareGuarded: Promise<boolean> | null = null
export function gitGuardsBare(run: (args: readonly string[]) => Promise<string> = defaultRun): Promise<boolean> {
  bareGuarded ??= run(['--version']).then((out) => {
    const found = /^git version (\d+)\.(\d+)/m.exec(out)
    return found !== null && (Number(found[1]) > 2 || (Number(found[1]) === 2 && Number(found[2]) >= 38))
  }, (error: NodeJS.ErrnoException) => error?.code === 'ENOENT')
  const answer = bareGuarded
  void answer.then((guarded) => { if (!guarded && bareGuarded === answer) bareGuarded = null })
  return answer
}

export function resetGitGuardsBare(): void {
  bareGuarded = null
}

async function defaultRun(args: readonly string[]): Promise<string> {
  const { execFile } = await import('node:child_process')
  return new Promise((resolve, reject) => execFile('git', [...args], { timeout: 10_000 }, (error, stdout) => error ? reject(error) : resolve(stdout)))
}
