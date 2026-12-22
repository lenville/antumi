import type { ReactNode } from 'react'
import type { PluginAccess, PluginAccessAdded, PluginContribution, PluginSkipped } from '@antumi/protocol'
import { t } from '../i18n'
import { useBackendLocationShown } from '../backend-location-state'
import { accessOverview, accessSummary, accessView, contributionRows, type AccessLine } from '../plugin-access-view'

function Lines({ lines }: { lines: AccessLine[] }) {
  return <ul className="plugin-access-lines">
    {lines.map((line, index) => <li key={`${index}:${line.id}`}>{line.text}</li>)}
  </ul>
}

function Brings({ lines }: { lines: AccessLine[] }) {
  if (lines.length === 0) return null
  return <section>
    <h3>{t('PluginAccess.bringsHeading')}</h3>
    <Lines lines={lines} />
  </section>
}

// Both parts of an access list, the enforced one first. `added` shows only what is there, for the
// items an update brings (code and MCP servers among them); otherwise an empty part says so instead
// of vanishing. brings: what a first install brings besides, listed even with no access list.
// overview: how much there is of each kind comes first, as a dialog asks about all of it; others is
// how much that dialog lists after this.
export function PluginAccessList({ access, added, brings, overview, others = 0 }: { access: PluginAccess | PluginAccessAdded | undefined; added?: boolean; brings?: PluginAccessAdded; overview?: boolean; others?: number }) {
  const remote = useBackendLocationShown()
  const brought = brings ? accessView(brings).brings : []
  const total = overview ? accessOverview([access, brings], others) : ''
  if (!access) return <>
    <p className="plugin-access-empty">{t('PluginAccess.missing')}</p>
    {total && <p className="plugin-access-total">{total}</p>}
    {brought.length > 0 && <div className="plugin-access"><Brings lines={brought} /></div>}
  </>
  const view = accessView(access)
  const files = access.files.length > 0 || access.processes.length > 0
  return <>{total && <p className="plugin-access-total">{total}</p>}<div className="plugin-access">
    {(!added || view.antumi.length > 0) && <section>
      <h3>{t('PluginAccess.antumiHeading')}</h3>
      {view.antumi.length > 0 ? <Lines lines={view.antumi} /> : <p className="plugin-access-empty">{t('PluginAccess.antumiNone')}</p>}
    </section>}
    {/* After what Antumi grants, a line each of a fixed few: the package can make its own lists long. */}
    <Brings lines={[...view.brings, ...brought]} />
    {(!added || view.declared.length > 0) && <section>
      <h3>{t('PluginAccess.declaredHeading')}</h3>
      {view.declared.length > 0 ? <Lines lines={view.declared} /> : <p className="plugin-access-empty">{t('PluginAccess.declaredNone')}</p>}
      {remote && files && <p className="plugin-access-empty">{t('PluginAccess.remoteNote')}</p>}
    </section>}
    {view.reasons.length > 0 && <section className="plugin-access-why">
      <h3>{t('PluginAccess.reasonsHeading')}</h3>
      <Lines lines={view.reasons} />
    </section>}
  </div></>
}

export function PluginContributionList({ contributions, skipped, known, others = [] }: { others?: readonly string[]; contributions: readonly PluginContribution[]; skipped?: readonly PluginSkipped[]; known?: (item: PluginContribution) => string | undefined }) {
  const rows = contributionRows(contributions, skipped, known)
  if (rows.length + others.length === 0) return null
  return <div className="plugin-access">
    <section>
      <h3>{t('PluginAccess.contributionsHeading')}</h3>
      <ul className="plugin-access-lines">
        {rows.map((row, index) => <li key={`${index}:${row.id}`}>{row.kind} · {row.name}{row.skipped !== undefined && <span className="plugin-access-skipped"> · {t('PluginAccess.skippedReason', { reason: row.skipped })}</span>}</li>)}
        {others.map((line, index) => <li key={`${index}:${line}`}>{line}</li>)}
      </ul>
    </section>
  </div>
}

// When a plugin runs by itself (what it subscribes to, its schedules), in words.
export function PluginRunsList({ lines }: { lines: readonly string[] }) {
  if (lines.length === 0) return null
  return <div className="plugin-access">
    <section>
      <h3>{t('PluginEvents.heading')}</h3>
      <ul className="plugin-access-lines">{lines.map((line, index) => <li key={`${index}:${line}`}>{line}</li>)}</ul>
    </section>
  </div>
}

// What a settings row shows of a plugin after its marks: a one-line summary that opens into the
// full list. `marks` leads the same line.
export function PluginAccessDetails({ marks, access, contributions, skipped, summarize, known, runs = [] }: { runs?: readonly string[]; marks?: ReactNode; access: PluginAccess | undefined; contributions?: readonly PluginContribution[]; skipped?: readonly PluginSkipped[]; summarize: boolean; known?: (item: PluginContribution) => string | undefined }) {
  const hasContributions = (contributions?.length ?? 0) > 0
  const hasRuns = runs.length > 0
  const opens = hasContributions || hasRuns || (summarize && access)
  if (!marks && !summarize && !hasContributions && !hasRuns) return null
  // Nothing to open: the line stands as it is.
  if (!opens) return <div className="plugin-details">{marks}{summarize && <span className="plugin-access-empty">{accessSummary(access)}</span>}</div>
  return <div className="plugin-details">{marks}<details>
    <summary>{summarize ? accessSummary(access) : hasContributions ? t('PluginAccess.contributionsHeading') : t('PluginEvents.heading')}</summary>
    {summarize && access && <PluginAccessList access={access} />}
    <PluginRunsList lines={runs} />
    {hasContributions && <PluginContributionList contributions={contributions ?? []} skipped={skipped} known={known} />}
  </details></div>
}
