import { SourceFixService } from './source-fix-service'
import type { SourceFixStore } from './source-fix-store'

// For tests of what a task does once the user let it: every start and delivery that comes to wait
// on their go-ahead gets it at once, and the pass under way goes on. What waiting does is tested on
// SourceFixService itself.
export class ApprovingFixService extends SourceFixService {
  constructor(store: SourceFixStore, deps: ConstructorParameters<typeof SourceFixService>[1]) {
    let self: SourceFixService | null = null
    super(store, { ...deps, changed: (id, info) => {
      deps.changed(id, info)
      // What is not yet there to approve (comments still being read) is approved once it is.
      if (self && info.state === 'waiting-user' && info.approval) try { self.approve(id, info.approval, info.revision) } catch { /* asked again when it changes */ }
    } })
    self = this
  }
}
