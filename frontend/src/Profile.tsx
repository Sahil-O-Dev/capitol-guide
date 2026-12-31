import { useEffect } from 'react'
import { ErrorNotice } from './Directory'
import Portrait from './Portrait'
import { displayName, districtLabel, HOUSE, useMemberRequest, webUrl } from './members'
import type { Member, Profile as ProfileData } from './members'

function years(start: number | null, end: number | null) {
  if (start == null && end == null) return 'Years unavailable'
  if (start == null) return `Until ${end}`
  return end == null ? `From ${start}` : `${start}–${end}`
}

function sourceDate(value: string | null) {
  if (!value) return 'Unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Unavailable'
    : date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      })
}

export default function Profile({
  id,
  back,
  onBack,
  summary,
}: {
  id: string
  back: string
  onBack: () => void
  summary: Member | null
}) {
  const { result, retry } = useMemberRequest<ProfileData>(`/api/members/${encodeURIComponent(id)}`)
  const member = result.status === 'ready' ? result.data : null
  const header = member ?? (result.status === 'loading' ? summary : null)
  const name = header ? displayName(header.name) : 'Member profile'
  useEffect(() => {
    document.title = `${name} · Capitol Guide`
  }, [name])
  const website = webUrl(member?.officialWebsiteUrl ?? null)
  return (
    <main id="main" className="wrap interior">
      <a
        className="back-link"
        href={back}
        onClick={(event) => {
          if (
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return
          event.preventDefault()
          onBack()
        }}
      >
        ← Back to the directory
      </a>
      {result.status === 'loading' && !header && <p role="status">Loading profile…</p>}
      {result.status === 'missing' && (
        <ErrorNotice>This member could not be found in the saved directory.</ErrorNotice>
      )}
      {result.status === 'error' && (
        <ErrorNotice retry={retry}>We couldn’t load this profile.</ErrorNotice>
      )}
      {header && (
        <div className="profile-hero">
          <Portrait key={header.imageUrl ?? header.bioguideId} member={header} profile />
          <div className="profile-intro">
            <p className="eyebrow">{header.chamber}</p>
            <h1 tabIndex={-1}>{name}</h1>
            <p className="profile-sub">
              {[
                header.state,
                header.chamber === HOUSE && districtLabel(header.district),
                header.partyName,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
            {member?.chamberStartYear != null && (
              <p>First served in this chamber in {member.chamberStartYear}.</p>
            )}
            {member?.currentMember != null && (
              <p className="muted">
                {member.currentMember
                  ? 'Listed as current in the source record.'
                  : 'Listed as a former member in the source record.'}
              </p>
            )}
            <div className="profile-links">
              {website && (
                <a className="solid-link" href={website}>
                  Official website ↗
                </a>
              )}
              <a
                className="outline-link"
                href={`https://www.congress.gov/member/_/${encodeURIComponent(header.bioguideId)}`}
              >
                Congress.gov record &amp; legislation ↗
              </a>
            </div>
          </div>
        </div>
      )}
      {member && (
        <div className="history-grid">
          <section>
            <h2>Service history</h2>
            {member.terms.length === 0 && <p>No service terms are available in this record.</p>}
            <ol className="history">
              {member.terms
                .slice()
                .reverse()
                .map((term, i) => (
                  <li key={i}>
                    <span className="period">{years(term.startYear, term.endYear)}</span>
                    <div>
                      <strong>{term.memberType ?? term.chamber ?? 'Congressional service'}</strong>
                      <p>
                        {[
                          term.stateName ?? term.stateCode,
                          term.district != null && districtLabel(term.district),
                          term.congress && `Congress ${term.congress}`,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  </li>
                ))}
            </ol>
          </section>
          <aside>
            <section>
              <h2>Party history</h2>
              {member.partyHistory.length === 0 && (
                <p>No party history is available in this record.</p>
              )}
              <ol className="history">
                {member.partyHistory
                  .slice()
                  .reverse()
                  .map((party, i) => (
                    <li key={i}>
                      <span className="period">{years(party.startYear, party.endYear)}</span>
                      <strong>{party.partyName ?? 'Party unavailable'}</strong>
                    </li>
                  ))}
              </ol>
            </section>
            <div className="record-note">
              <h3>Record details</h3>
              <dl>
                <dt>Source</dt>
                <dd>Congress.gov</dd>
                <dt>Source record updated</dt>
                <dd>{sourceDate(member.sourceUpdateDate)}</dd>
                <dt>Bioguide ID</dt>
                <dd>{member.bioguideId}</dd>
              </dl>
            </div>
          </aside>
        </div>
      )}
    </main>
  )
}
