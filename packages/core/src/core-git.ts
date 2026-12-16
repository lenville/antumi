// What core passes every git it runs itself. A workspace can hold, committed as plain files, a bare
// repository whose config names a command (core.fsmonitor and the like): git run in it takes it for
// the repository it is in and runs that command, outside every sandbox, as core shows a change or a
// branch. Set on the command line, as the agents' git gets it in readOnlyAgentEnv, a repository's own
// config cannot undo either.
export const CORE_GIT_GUARD: readonly string[] = ['-c', 'safe.bareRepository=explicit', '-c', 'core.fsmonitor=false']
