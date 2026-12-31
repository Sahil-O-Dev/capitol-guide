import { useEffect } from 'react'
import AppLink from './AppLink'
import ErrorNotice from './ErrorNotice'
import Portrait from './Portrait'
import SponsoredBills from './SponsoredBills'
import { formatDate, joinDetails, ordinal, yearRange } from './format'
import { congressUrl, displayName, districtLabel, HOUSE, webUrl } from './members'
import type { Member, MemberProfile, Party, Term } from './members'
import { useRequest } from './useRequest'

function ProfileHeader({ member, profile }: { member: Member; profile: MemberProfile | null }) {
  const website = webUrl(profile?.officialWebsiteUrl ?? null)
  return (
    <div className="profile-hero">
      <Portrait key={member.imageUrl} member={member} profile />
      <div className="profile-intro">
        <p className="eyebrow">{member.chamber}</p>
        <h1 id="profile-name" tabIndex={-1}>
          {displayName(member.name)}
        </h1>
        <p className="profile-sub">
          {joinDetails(
            member.state,
            member.chamber === HOUSE && districtLabel(member.district),
            member.partyName,
          )}
        </p>
        {profile?.chamberStartYear != null && (
          <p>First served in this chamber in {profile.chamberStartYear}.</p>
        )}
        {profile?.currentMember != null && (
          <p className="muted">
            {profile.currentMember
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
          <a className="outline-link" href={congressUrl(member.bioguideId)}>
            Congress.gov record ↗
          </a>
        </div>
      </div>
    </div>
  )
}

function ServiceHistory({ terms }: { terms: Term[] }) {
  return (
    <section>
      <h2>Service history</h2>
      {terms.length === 0 && <p>No service terms are available in this record.</p>}
      <ol className="history">
        {terms.toReversed().map((term, i) => (
          <li key={i}>
            <span className="period">{yearRange(term.startYear, term.endYear)}</span>
            <div>
              <strong>{term.memberType ?? term.chamber ?? 'Congressional service'}</strong>
              <p>
                {joinDetails(
                  term.stateName ?? term.stateCode,
                  term.district != null && districtLabel(term.district),
                  term.congress != null && `${ordinal(term.congress)} Congress`,
                )}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function PartyHistory({ parties }: { parties: Party[] }) {
  return (
    <section>
      <h2>Party history</h2>
      {parties.length === 0 && <p>No party history is available in this record.</p>}
      <ol className="history">
        {parties.toReversed().map((party, i) => (
          <li key={i}>
            <span className="period">{yearRange(party.startYear, party.endYear)}</span>
            <strong>{party.partyName ?? 'Party unavailable'}</strong>
          </li>
        ))}
      </ol>
    </section>
  )
}

function RecordDetails({ profile }: { profile: MemberProfile }) {
  return (
    <div className="record-note">
      <h3>Record details</h3>
      <dl>
        <dt>Source</dt>
        <dd>Congress.gov</dd>
        <dt>Source record updated</dt>
        <dd>{formatDate(profile.sourceUpdateDate)}</dd>
        <dt>Bioguide ID</dt>
        <dd>{profile.bioguideId}</dd>
      </dl>
    </div>
  )
}

export default function Profile({
  id,
  summary,
  back,
  onBack,
}: {
  id: string
  summary: Member | null
  back: string
  onBack: () => void
}) {
  const { result, retry } = useRequest<MemberProfile>(`/api/members/${encodeURIComponent(id)}`)
  const profile = result.status === 'ready' ? result.data : null
  // The directory already has the basic details, so show them while the full profile loads.
  const member = profile ?? (result.status === 'loading' ? summary : null)
  const name = member ? displayName(member.name) : 'Member profile'

  useEffect(() => {
    document.title = `${name} · Capitol Guide`
  }, [name])

  return (
    <main id="main" className="wrap interior">
      <AppLink className="back-link" href={back} onNavigate={onBack}>
        ← Back to the directory
      </AppLink>
      {result.status === 'loading' && !member && <p role="status">Loading profile…</p>}
      {result.status === 'missing' && (
        <ErrorNotice>This member could not be found in the saved directory.</ErrorNotice>
      )}
      {result.status === 'error' && (
        <ErrorNotice retry={retry}>We couldn’t load this profile.</ErrorNotice>
      )}
      {member && <ProfileHeader member={member} profile={profile} />}
      {profile && (
        <div className="history-grid">
          <div>
            <SponsoredBills bills={profile.sponsoredBills} bioguideId={profile.bioguideId} />
            <ServiceHistory terms={profile.terms} />
          </div>
          <aside>
            <PartyHistory parties={profile.partyHistory} />
            <RecordDetails profile={profile} />
          </aside>
        </div>
      )}
    </main>
  )
}
