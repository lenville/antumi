import { SourceQuestionLoop, type QuestionState, type QuestionSubject } from './source-question-loop'

// For tests of what comes after a question is let go: the user lets every question go as soon as
// it is held, as if they had read it. What holding does is tested on SourceQuestionLoop itself.
export class ApprovingQuestionLoop extends SourceQuestionLoop {
  override state(subject: QuestionSubject): QuestionState {
    const state = super.state(subject)
    if (state.kind !== 'review') return state
    this.approve(subject.runId, subject.stage, this.view(subject.runId, subject.stage)?.id ?? '')
    return super.state(subject)
  }
}
