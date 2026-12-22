import { createElement, isValidElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MessageFormatter } from '../../shared/message-format'
import { addCatalog, contentText, getLanguage, getLocale, languageReady, localized, messageSearchText, setLanguage, setLocale, t, tr, useLocale } from './i18n'
import { STATUS_LABEL, chatDayAndTime, dayWithWeekday, reasonText } from './labels'
import { compact, finePercent } from './stat-format'
import { mentionedMembers } from './discussions'
import { ROUTINE_TEMPLATES } from './routine-templates'

afterEach(() => setLocale('zh-CN'))
// A few Portuguese strings that do not ship, so the tests never depend on a real translation.
addCatalog('pt-BR', () => import('../../fixtures/locales/pt-BR.json').then((module) => module.default))

describe('message catalog', () => {
  it('formats English singular and plural forms, including zero', () => {
    setLocale('en')
    expect(t('chatTools.readFiles', { count: 1 })).toBe('Read 1 file')
    expect(t('chatTools.readFiles', { count: 2 })).toBe('Read 2 files')
    expect(t('chatTools.readFiles', { count: 0 })).toBe('Read 0 files')
    setLocale('zh-CN')
    expect(t('chatTools.readFiles', { count: 1 })).toBe('读取 1 个文件')
  })

  it('keeps user values literal and escapes rich text without parsing HTML', () => {
    setLocale('en')
    const user = '中文 <script>{label}</script>'
    expect(t('ConversationActions.actionsForConversation', { value1: user })).toBe(`Actions for conversation “${user}”`)
    const rich = tr('ChatCommandSettings.save', { value1: createElement('kbd', null, '<Enter>') })
    expect(renderToStaticMarkup(createElement('button', null, rich))).toBe('<button>Save<kbd>&lt;Enter&gt;</kbd></button>')
    expect(renderToStaticMarkup(createElement('p', null, tr('ConversationActions.actionsForConversation', { value1: createElement('b', null, '{x} <i>') })))).toBe('<p>Actions for conversation “<b>{x} &lt;i&gt;</b>”</p>')
  })

  it('wraps a tagged sentence part in the element its handler makes, which keeps working', () => {
    const onClick = vi.fn()
    const link = (children: ReactNode) => createElement('button', { type: 'button', onClick }, children)
    setLocale('en')
    const en = tr('SchedulesPanel.keepComputerAwakeIsOffSchedulesWillNot', { link })
    expect(renderToStaticMarkup(createElement('p', null, en))).toBe('<p>“Keep computer awake” is off. Schedules will not run while it sleeps.<button type="button">Keep awake when schedules are pending</button></p>')
    setLocale('zh-CN')
    const zh = tr('SchedulesPanel.keepComputerAwakeIsOffSchedulesWillNot', { link })
    expect(renderToStaticMarkup(createElement('p', null, zh))).toBe('<p>「保持电脑唤醒」已关闭，电脑睡着时预约不会运行。<button type="button">改为有预约时保持唤醒</button></p>')
    const button = (node: ReactNode): ReactNode => Array.isArray(node) ? node.map(button).find(Boolean) : isValidElement<{ children?: ReactNode; onClick?: () => void }>(node) ? (node.type === 'button' ? node : button(node.props.children)) : null
    const found = button(zh)
    if (isValidElement<{ onClick: () => void }>(found)) found.props.onClick()
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('formats element values and tags together, reading neither as markup', () => {
    const messages = new MessageFormatter()
    messages.add('en', { Sample: { both: 'Hi {name}, <link>open {what}</link> now' } })
    const nodes = messages.parts<ReactNode>('en', 'Sample.both', {
      name: createElement('b', null, '<i>{x}</i>'),
      what: '<script>',
      link: (children: ReactNode[]) => createElement('a', { href: '#' }, ...children)
    })
    expect(renderToStaticMarkup(createElement('p', null, ...nodes))).toBe('<p>Hi <b>&lt;i&gt;{x}&lt;/i&gt;</b>, <a href="#">open &lt;script&gt;</a> now</p>')
  })

  it('formats a plural whose count also leads the text', () => {
    setLocale('en')
    expect(t('RequestPopup.newReplies', { count: 1 })).toBe('1 new reply')
    expect(t('RequestPopup.newReplies', { count: 3 })).toBe('3 new replies')
    expect(t('ActivityHeatmap.activeOnDaysOverThePastYearLongest', { active: 1, longest: 12 })).toBe('Active on 1 day over the past year · Longest streak: 12 days')
  })
})

describe('a language that is not bundled', () => {
  afterEach(() => setLocale('zh-CN'))

  it('loads on demand, switches only once loaded, and falls back to English for what it lacks', async () => {
    setLocale('en')
    const seen: string[] = []
    const stop = useLocale.subscribe((state) => seen.push(state.language))
    const switching = setLanguage('pt-BR')
    expect(getLanguage()).toBe('en')
    await switching
    stop()
    expect(seen).toEqual(['pt-BR'])
    expect(getLocale()).toBe('en')
    expect(t('labels.pending')).toBe('Pendente')
    expect(t('labels.profileNotFound')).toBe('This agent no longer exists')
    expect(t('chatTools.readFiles', { count: 1 })).toBe('Leu 1 arquivo')
    // Portuguese plural rules, not English ones: 0 takes the singular, 2 the plural.
    expect(t('chatTools.readFiles', { count: 0 })).toBe('Leu 0 arquivo')
    expect(t('chatTools.readFiles', { count: 2 })).toBe('Leu 2 arquivos')
    // A million takes Portuguese's "many" form, which the text leaves to "other"; # groups digits as Portuguese does.
    expect(t('RequestPopup.newReplies', { count: 1_000_000 })).toBe('1.000.000 novas respostas')
    expect(t('ConversationActions.actionsForConversation', { value1: 'x' })).toBe('Actions for conversation “x”')
    expect(contentText({ zh: '中文', en: 'English' })).toBe('English')
    expect(messageSearchText('Pending')).toBe('Pendente Pending')
  })

  it('lets the last of two quick switches win', async () => {
    void setLanguage('pt-BR')
    setLocale('en')
    await languageReady()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(getLanguage()).toBe('en')
  })

  it('updates localized tables between two languages that share a content locale', async () => {
    setLocale('en')
    const table = localized(() => ({ pending: t('labels.pending') }))
    expect(table.pending).toBe('Pending')
    await setLanguage('pt-BR')
    expect(table.pending).toBe('Pendente')
  })

  it('formats numbers the way the interface language writes them, not as English', async () => {
    await setLanguage('pt-BR')
    expect(compact(12_345)).toBe('12,3\u00a0mil')
    expect(finePercent(0.987)).toBe('98,7%')
  })

  it('writes dates the way the interface language does', async () => {
    await setLanguage('pt-BR')
    const now = new Date(2026, 9, 20, 12).getTime()
    expect(chatDayAndTime(new Date(2025, 9, 19, 9, 5).getTime(), now)).toBe('19 de out. de 2025 09:05')
  })
})

describe('live language changes', () => {
  it('updates presentation maps and arrays without changing their identity', () => {
    const table = localized(() => ({ pending: t('labels.pending') }))
    const list = localized(() => [t('labels.pending')])
    const tableReference = table
    expect(table.pending).toBe('未执行')
    setLocale('en')
    expect(table).toBe(tableReference)
    expect(Object.entries(table)).toEqual([['pending', 'Pending']])
    expect([...list]).toEqual(['Pending'])
    expect(STATUS_LABEL.pending).toBe('Pending')
    setLocale('zh-CN')
    expect(list[0]).toBe('未执行')
  })

  it('notifies subscribers once per effective language change', () => {
    const seen: string[] = []
    const stop = useLocale.subscribe((state) => seen.push(state.locale))
    setLocale('en')
    setLocale('en')
    setLocale('zh-CN')
    stop()
    expect(seen).toEqual(['en', 'zh-CN'])
    expect(getLocale()).toBe('zh-CN')
  })

  it('localizes errors, dates, numbers, and search while keeping unknown details intact', () => {
    setLocale('en')
    expect(reasonText('missing-repo', 'internal')).toBe('Add a project first')
    expect(reasonText('unknown', '外部 {detail}')).toBe('外部 {detail}')
    const now = new Date(2026, 9, 20, 12).getTime()
    expect(chatDayAndTime(new Date(2025, 9, 19, 9, 5).getTime(), now)).toBe('Oct 19, 2025 09:05')
    expect(compact(10000)).toBe('10K')
    expect(dayWithWeekday(new Date(2026, 11, 19))).toBe('Sat, Dec 19')
    expect(messageSearchText('Appearance')).toBe('Appearance')
    setLocale('zh-CN')
    expect(dayWithWeekday(new Date(2026, 11, 19))).toBe('12月19日 周六')
    expect(messageSearchText('Appearance')).toContain('外观')
    expect(messageSearchText('外观')).toContain('Appearance')
  })

  it('accepts mentions from either language and keeps template instructions independent', () => {
    const members = [{ id: 'a', name: 'Member A' }, { id: 'b', name: 'Member B' }]
    const instructions = ROUTINE_TEMPLATES.map((template) => template.text)
    setLocale('en')
    expect(mentionedMembers('@everyone please answer', members)).toEqual(['a', 'b'])
    expect(mentionedMembers('@所有人 请回答', members)).toEqual(['a', 'b'])
    expect(ROUTINE_TEMPLATES[0]?.title).toBe('Daily code review')
    expect(ROUTINE_TEMPLATES.map((template) => template.text)).toEqual(instructions)
  })
})
