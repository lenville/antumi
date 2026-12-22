import { accessAdded, isPinnedPluginEntry, type PluginAccessAdded, type PluginApproval, type PluginContributionKind, type PluginInfo, type PluginInspection, type PluginMarketEntry, type PluginInstallSource, type PluginWidenedRefusal, type RpcConnection } from '@antumi/protocol'
import { askConfirm } from '../confirm-dialog'
import { t, translation } from '../i18n'
import { known, pluginName } from '../plugin-name'
import { inspectionApproval, marketApproval, updateApproval, withApproval } from '../plugin-approval'
import { pluginRunsLines } from '../plugin-events-view'
import { PluginAccessList, PluginContributionList, PluginRunsList } from './PluginAccessList'
import { shownName } from './shown-text'

const listsAll = (rpc: RpcConnection) => rpc.features.includes('plugin-brings')

const LOOKS: readonly PluginContributionKind[] = ['pet', 'markdownTheme', 'palette']
const looksOf = (inspection: PluginInspection) => known(inspection.contributions).filter((item) => LOOKS.includes(item.kind))
const VIEW_TEXT = { panel: 'PluginAccess.addsPanel', overview: 'PluginAccess.addsOverview' } as const
// What a newer core lists that this version cannot read, by number: it cannot say more.
const unknownOf = ({ sources, pages, contributions, events, schedules, commands, views, mentions, promptContext }: PluginInspection) =>
  [sources, pages, contributions, events, schedules, commands, views, mentions, [promptContext]].reduce((sum, items) => sum + (items ?? []).filter((item) => item === null).length, 0)
const placesOf = (inspection: PluginInspection) => [
  ...known(inspection.sources).map((source) => t('PluginAccess.addsSource', { name: shownName(source.name) })),
  ...known(inspection.pages).map((page) => t('PluginAccess.addsPage', { name: shownName(translation(page.translations)?.label ?? page.label) })),
  ...known(inspection.views).map((view) => t(VIEW_TEXT[view.slot], { name: shownName(translation(view.translations)?.title ?? view.title) })),
  ...known(inspection.commands).map((command) => t('PluginAccess.addsCommand', { name: shownName(translation(command.translations)?.title ?? command.title) }))
]
const runsOf = (inspection: PluginInspection) => pluginRunsLines({ events: known(inspection.events), schedules: known(inspection.schedules), mentions: known(inspection.mentions), promptContext: inspection.promptContext ?? undefined })
const otherCount = (inspection: PluginInspection) => looksOf(inspection).length + placesOf(inspection).length + runsOf(inspection).length + unknownOf(inspection)

const OlderBackend = () => <p className="plugin-access-empty">{t('PluginAccess.olderBackend')}</p>

// What a package brings that PluginInspection.brings leaves out: its pets and looks, its pages and
// sources, and when it runs by itself. Of a core that sends none (before plugin-brings) its contributions are all that is known, by name, and the
// dialog says what it cannot tell.
function Unlisted({ rpc, inspection }: { rpc: RpcConnection; inspection: PluginInspection }) {
  const all = listsAll(rpc)
  const unknown = unknownOf(inspection)
  return <>
    <PluginContributionList contributions={all ? looksOf(inspection) : known(inspection.contributions)} others={placesOf(inspection)} />
    <PluginRunsList lines={runsOf(inspection)} />
    {unknown > 0 && <p className="plugin-access-empty">{t('PluginAccess.unknownItems', { count: unknown })}</p>}
    {!all && <OlderBackend />}
  </>
}

// Installs a package the user picked after showing what it asks for, holding core to that package
// (plugin-approval). Core without plugin-access takes it as before. Null: the user declined, so
// nothing was installed.
export async function installAfterReview(rpc: RpcConnection, source: PluginInstallSource): Promise<PluginInfo | null> {
  if (!rpc.features.includes('plugin-access')) return rpc.call('plugins.install', { source })
  const inspection = await rpc.call('plugins.inspect', { source })
  // A core before approvals does not say what it adds to the installed version: work it out here.
  const installed = rpc.features.includes('plugin-approval') ? null : (await rpc.call('plugins.list', {})).find((plugin) => plugin.id === inspection.id)
  const added = inspection.added ?? (installed ? accessAdded(installed.access, inspection.access) : null)
  const name = shownName(pluginName(inspection))
  // Another package of the user's own files, taking the place of the one installed.
  const takesOver = inspection.takesOver ? `\n${t('PluginAccess.takesOver', { version: inspection.takesOver })}` : ''
  const confirmed = await askConfirm(added
    ? { title: t('PluginAccess.installNewTitle', { name, version: inspection.version }), message: t('PluginAccess.installNewBody') + takesOver, confirm: t('PluginAccess.installConfirmAccess'), content: <><PluginAccessList access={added} added overview={listsAll(rpc)} others={otherCount(inspection)} /><Unlisted rpc={rpc} inspection={inspection} /></> }
    : {
        title: t('PluginAccess.installTitle', { name }),
        message: t('PluginAccess.installBody', { version: inspection.version, code: inspection.code ? t('PluginAccess.hasCode') : t('PluginAccess.noCode') }) + takesOver,
        confirm: t('PluginAccess.installConfirm'),
        // A package with code and no list says so; one of data alone has nothing to declare.
        content: <>
          <PluginAccessList access={inspection.access ?? (inspection.code ? undefined : { antumi: [], network: [], files: [], processes: [] })} brings={inspection.brings} overview={listsAll(rpc)} others={otherCount(inspection)} />
          <Unlisted rpc={rpc} inspection={inspection} />
        </>
      })
  if (!confirmed) return null
  const shownAdded = added ?? inspection.brings
  const approval = { ...inspectionApproval(inspection), ...(shownAdded ? { added: shownAdded } : {}) }
  return withApproval(inspection.id, approval, (shown, acceptAccess) => rpc.call('plugins.install', { source, ...consent(shown, acceptAccess) }), askWidened(rpc, name, 'install', inspection.version))
}

// Registers a directory the author picked, to run from where it is. The access list is shown as for
// any plugin; a later reload asks nothing, the manifest being the author's own. Null: declined.
export async function installDevAfterReview(rpc: RpcConnection, path: string): Promise<PluginInfo | null> {
  const inspection = await rpc.call('plugins.inspectDev', { path })
  const confirmed = await askConfirm({
    title: t('PluginDev.confirmTitle', { name: shownName(pluginName(inspection)) }),
    message: t('PluginDev.confirmBody', { version: inspection.version, code: inspection.code ? t('PluginAccess.hasCode') : t('PluginAccess.noCode'), path }),
    confirm: t('PluginDev.confirm'),
    content: <><PluginAccessList access={inspection.access ?? (inspection.code ? undefined : { antumi: [], network: [], files: [], processes: [] })} brings={inspection.brings} overview={listsAll(rpc)} others={otherCount(inspection)} /><Unlisted rpc={rpc} inspection={inspection} /></>
  })
  if (!confirmed) return null
  return rpc.call('plugins.installDev', { path })
}

// Installs what the market lists. A scanned release shows its pinned access list before anything is
// downloaded, and is held to its hash; an unscanned entry has none to show and says so. The market
// does not list a package's MCP servers and the like: core names them once it has the package, and
// they are asked about then. Null: the user declined.
export async function installFromMarket(rpc: RpcConnection, entry: PluginMarketEntry): Promise<PluginInfo | null> {
  const name = shownName(entry.name)
  const confirmed = await askConfirm(isPinnedPluginEntry(entry)
    ? {
        title: t('PluginAccess.installTitle', { name }),
        message: t('PluginMarket.pinnedBody', { version: entry.version, code: entry.code ? t('PluginAccess.hasCode') : t('PluginAccess.noCode'), at: entry.scanned.at }),
        confirm: t('PluginAccess.installConfirm'),
        // The market's own list alone: what else the package has is only known once core has it.
        content: <><PluginAccessList access={entry.access} overview={listsAll(rpc)} />{listsAll(rpc) ? <p className="plugin-access-empty">{t('PluginMarket.moreMayFollow')}</p> : <OlderBackend />}</>
      }
    : { title: t('PluginAccess.installTitle', { name }), message: t('PluginMarket.unpinnedBody'), confirm: t('PluginAccess.installConfirm') })
  if (!confirmed) return null
  const approval = isPinnedPluginEntry(entry) ? marketApproval(entry) : undefined
  return withApproval(entry.id, approval, (shown, acceptAccess) => rpc.call('plugins.installMarket', { id: entry.id, ...consent(shown, acceptAccess) }), askWidened(rpc, name, 'first', isPinnedPluginEntry(entry) ? entry.version : ''))
}

function consent(approval: PluginApproval | undefined, acceptAccess: boolean) {
  return { ...(approval ? { approval } : {}), ...(acceptAccess ? { acceptAccess } : {}) }
}

type Kind = 'first' | 'install' | 'update' | 'switch'
const TITLE = { first: 'PluginAccess.installFirstTitle', install: 'PluginAccess.installNewTitle', update: 'PluginAccess.updateTitle', switch: 'PluginAccess.switchTitle' } as const
const BODY = { first: 'PluginAccess.installFirstBody', install: 'PluginAccess.installNewBody', update: 'PluginAccess.updateBody', switch: 'PluginAccess.switchBody' } as const
const CONFIRM = { first: 'PluginAccess.installConfirmAccess', install: 'PluginAccess.installConfirmAccess', update: 'PluginAccess.updateConfirm', switch: 'PluginAccess.widenedSwitch' } as const

function askAdded(rpc: RpcConnection, name: string, kind: Kind, version: string, added: PluginAccessAdded): Promise<boolean> {
  return askConfirm({ title: t(TITLE[kind], { name, version }), message: t(BODY[kind]), confirm: t(CONFIRM[kind]), content: <><PluginAccessList access={added} added overview={listsAll(rpc)} />{!listsAll(rpc) && <OlderBackend />}</> })
}

// What core found a version to add beyond what was shown, listed; a core before approvals names
// nothing, and the dialog can only say there is more.
function askWidened(rpc: RpcConnection, name: string, kind: Kind, version: string): (refusal: PluginWidenedRefusal | null) => Promise<boolean> {
  return (refusal) => refusal
    ? askAdded(rpc, name, kind, refusal.version, refusal.added)
    : askConfirm({ title: t('PluginAccess.widenedTitle', { version }), message: t('PluginAccess.widenedBody', { name }), confirm: t(CONFIRM[kind]) })
}

export async function updateAfterReview(rpc: RpcConnection, plugin: PluginInfo): Promise<PluginInfo | null> {
  const update = (approval: PluginApproval | undefined, acceptAccess: boolean) => rpc.call('plugins.update', { id: plugin.id, ...consent(approval, acceptAccess) })
  // Older core neither reports nor asks: the call goes as it always did.
  if (!rpc.features.includes('plugin-access')) return update(undefined, false)
  const name = shownName(pluginName(plugin))
  const approval = updateApproval(plugin)
  if (approval?.added && !await askAdded(rpc, name, 'update', approval.version, approval.added)) return null
  return withApproval(plugin.id, approval, update, askWidened(rpc, name, 'update', plugin.update?.latestVersion ?? ''))
}

export async function rollbackAfterReview(rpc: RpcConnection, plugin: PluginInfo, version: string): Promise<PluginInfo | null> {
  const rollback = (approval: PluginApproval | undefined, acceptAccess: boolean) => rpc.call('plugins.rollback', { id: plugin.id, version, ...consent(approval, acceptAccess) })
  if (!rpc.features.includes('plugin-access')) return rollback(undefined, false)
  const name = shownName(pluginName(plugin))
  // The kept version's manifest is core's to read; without that, the dialog cannot say what is added.
  const inspection = rpc.features.includes('plugin-version-inspect') ? await rpc.call('plugins.inspectVersion', { id: plugin.id, version }) : null
  const added = inspection ? inspection.added ?? (rpc.features.includes('plugin-approval') ? null : accessAdded(plugin.access, inspection.access)) : null
  if (added && !await askAdded(rpc, name, 'switch', version, added)) return null
  const approval = inspection ? { ...inspectionApproval(inspection), ...(added ? { added } : {}) } : undefined
  return withApproval(plugin.id, approval, rollback, askWidened(rpc, name, 'switch', version))
}
