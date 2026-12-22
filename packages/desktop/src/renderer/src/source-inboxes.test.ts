import { describe, expect, it } from 'vitest'
import type { SourceDescriptor, SourceInbox, SourceIssue } from '@antumi/protocol'
import { activeInboxes, inboxTab, inboxTypeFilter, investigationMode, issueTypes, setInboxTypeFilter, investigationProjects, rememberInvestigationProjects } from './source-inboxes'

const issue = (key: string): SourceIssue => ({
  key, title: key, url: `https://demo.test/${key}`, status: 'Open', statusCategory: 'todo', type: 'Bug', priority: null, updatedAt: null
})
const inbox = (provider: string, instance: string, overrides: Partial<SourceInbox> = {}): SourceInbox => ({
  provider, instance, active: true, items: [], dismissed: [], refreshedAt: 1, refreshing: false, problem: null, ...overrides
})
const source = (provider: string, name: string, instances: string[]): SourceDescriptor => ({
  provider,
  name,
  settings: [],
  instances: instances.map((instance) => ({
    instance, enabled: true, settings: {}, credential: { configured: true, source: 'store', account: null }
  }))
})

describe('source inboxes', () => {
  const sources = [source('jira', 'Jira', ['default']), source('github', 'GitHub', ['default', 'reviews']), source('zentao', '禅道', ['default'])]

  it('lists the active inboxes in source order, naming instances past the default', () => {
    const active = activeInboxes(sources, {
      'github/reviews': inbox('github', 'reviews'),
      'github/default': inbox('github', 'default'),
      'jira/default': inbox('jira', 'default'),
      'zentao/default': inbox('zentao', 'default', { active: false })
    })
    expect(active.map(({ key, name }) => [key, name])).toEqual([
      ['jira/default', 'Jira'],
      ['github/default', 'GitHub'],
      ['github/reviews', 'GitHub · reviews']
    ])
    expect(activeInboxes(null, {})).toEqual([])
  })

  it('keeps the tab asked for, else opens the first with work waiting, else the first', () => {
    const active = activeInboxes(sources, {
      'jira/default': inbox('jira', 'default'),
      'github/default': inbox('github', 'default', { items: [issue('acme/widgets#1')] })
    })
    expect(inboxTab(active, 'jira/default')).toBe('jira/default')
    expect(inboxTab(active, null)).toBe('github/default')
    expect(inboxTab(active, 'github/gone')).toBe('github/default')
    expect(inboxTab(active.slice(0, 1), null)).toBe('jira/default')
    expect(inboxTab([], 'jira/default')).toBeNull()
  })
})

describe('investigation projects', () => {
  it('remembers per inbox where its issues were last looked into', () => {
    expect(investigationProjects('github/default')).toEqual([])
    rememberInvestigationProjects('github/default', ['/code/app', '/code/lib'])
    rememberInvestigationProjects('jira/default', ['/code/api'])
    expect(investigationProjects('github/default')).toEqual(['/code/app', '/code/lib'])
    expect(investigationProjects('jira/default')).toEqual(['/code/api'])
  })
})

describe('investigationMode', () => {
  it('starts read-only until a mode is picked, then keeps the one picked', () => {
    expect(investigationMode('claude', ['ask', 'plan', 'auto'], undefined)).toBe('plan')
    expect(investigationMode('claude', ['ask', 'plan', 'auto'], 'auto')).toBe('auto')
  })

  it('falls back when the mode picked is no longer offered', () => {
    expect(investigationMode('claude', ['ask', 'plan'], 'auto')).toBe('plan')
    expect(investigationMode('claude', ['ask'], 'auto')).toBeNull()
  })

  it('counts the types an inbox holds in the order they first appear', () => {
    const typed = (key: string, type: string): SourceIssue => ({ ...issue(key), type })
    expect(issueTypes([typed('1', 'Pull request'), typed('2', 'Issue'), typed('3', 'Pull request')]))
      .toEqual([{ type: 'Pull request', count: 2 }, { type: 'Issue', count: 1 }])
    expect(issueTypes([])).toEqual([])
  })

  it('keeps each inbox\'s type filter apart', () => {
    setInboxTypeFilter('github/default', 'Issue')
    expect(inboxTypeFilter('github/default')).toBe('Issue')
    expect(inboxTypeFilter('jira/default')).toBeNull()
    setInboxTypeFilter('github/default', null)
    expect(inboxTypeFilter('github/default')).toBeNull()
  })
})
