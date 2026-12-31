import AppLink from './AppLink'
import ErrorNotice from './ErrorNotice'
import Portrait from './Portrait'
import { displayName, districtLabel, HOUSE } from './members'
import type { Chamber, Member } from './members'
import { memberUrl } from './navigation'
import { useRequest } from './useRequest'

function byDistrictThenName(a: Member, b: Member) {
  return (a.district ?? Infinity) - (b.district ?? Infinity) || a.name.localeCompare(b.name)
}

function countLabel(count: number) {
  if (count === 0) return 'No members are listed for this selection in the saved directory.'
  return count === 1 ? '1 member' : `${count} members`
}

function MemberCard({ member }: { member: Member }) {
  return (
    <>
      <Portrait member={member} />
      <div className="member-copy">
        <span className="eyebrow">
          {member.chamber === HOUSE ? districtLabel(member.district) : 'Senate'}
        </span>
        <h3>{displayName(member.name)}</h3>
        <p>{member.partyName}</p>
      </div>
    </>
  )
}

export default function Delegation({
  state,
  chamber,
  directory,
  onOpenMember,
  onShowMap,
}: {
  state: string
  chamber: Chamber
  directory: string
  onOpenMember: (member: Member) => void
  onShowMap: () => void
}) {
  const query = new URLSearchParams({ state, chamber })
  const { result, retry } = useRequest<Member[]>(`/api/members?${query}`)
  const members = result.status === 'ready' ? result.data.toSorted(byDistrictThenName) : []

  return (
    <section className="directory" id="delegation" tabIndex={-1} aria-label="Delegation members">
      <div className="results-heading">
        <button className="text-action" onClick={onShowMap}>
          ← Map
        </button>
        <div role="status" className="result-status">
          {result.status === 'loading' && 'Loading members…'}
          {result.status === 'ready' && countLabel(members.length)}
        </div>
      </div>
      {(result.status === 'error' || result.status === 'missing') && (
        <ErrorNotice retry={retry}>We couldn’t load this delegation. Please try again.</ErrorNotice>
      )}
      <div className="member-grid">
        {members.map((member) => (
          <AppLink
            key={member.bioguideId}
            className="member-card"
            href={memberUrl(directory, member.bioguideId)}
            onNavigate={() => onOpenMember(member)}
          >
            <MemberCard member={member} />
          </AppLink>
        ))}
      </div>
    </section>
  )
}
