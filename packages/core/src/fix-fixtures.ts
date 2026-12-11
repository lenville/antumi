import { SourceFixService } from './source-fix-service'
import type { SourceFixStore } from './source-fix-store'

// For tests of what a task does once the user let it: every go-ahead it comes to wait on is given
// at once. A rework's, a PR feedback's and a reply's go as the user's own do, on what a card shows
// (approveShown), so what they send is held to what was shown; a start's and a delivery's at once,
// so the pass under way goes on. What waiting does, and a delivery's card, are tested on
// SourceFixService itself.
export class ApprovingFixService extends SourceFixService {
  constructor(store: SourceFixStore, deps: ConstructorParameters<typeof SourceFixService>[1]) {
    let self: SourceFixService | null = null
    super(store, { ...deps, changed: (id, info) => {
      deps.changed(id, info)
      if (!self || info.state !== 'waiting-user' || !info.approval) return
      const service = self
      const step = info.approval
      const record = store.get(id)
      if (step === 'deliver' || !(record?.reopen || record?.awaitsReply)) {
        try { service.approve(id, step, info.revision) } catch { /* asked again when it changes */ }
        return
      }
      // What is not yet there to show (comments still being read) goes once it is.
      void service.approvalView(id).then((view) => { if (view?.revision) service.approveShown(id, step, view.revision) }).catch(() => { /* asked again when it changes */ })
    } })
    self = this
  }
}
