import Portrait from './Portrait'
import { displayName, districtLabel, HOUSE, useMemberRequest } from './members'
import type { Chamber, Member } from './members'

export function ErrorNotice({
  children,
  retry,
}: {
  children: React.ReactNode
  retry?: () => void
}) {
  return (
    <div className="notice" role="alert">
      <p>{children}</p>
      {retry && (
        <button className="text-action" onClick={retry}>
          Try again <span aria-hidden="true">↻</span>
        </button>
      )}
    </div>
  )
}

export function Delegation({
  state,
  chamber,
  directoryUrl,
  onShowMap,
  onOpenMember,
}: {
  state: string
  chamber: Chamber
  directoryUrl: string
  onOpenMember: (member: Member, href: string) => void
  onShowMap: () => void
}) {
  const query = new URLSearchParams({ state, chamber })
  const { result, retry } = useMemberRequest<Member[]>(`/api/members?${query}`)
  const members =
    result.status === 'ready'
      ? [...result.data].sort(
          (a, b) =>
            (a.district ?? Infinity) - (b.district ?? Infinity) || a.name.localeCompare(b.name),
        )
      : []
  return (
    <section className="directory" id="delegation" tabIndex={-1} aria-label="Delegation members">
      <div className="results-heading">
        <button className="text-action" onClick={onShowMap}>
          ← Map
        </button>
        <div role="status" className="result-status">
          {result.status === 'loading' && 'Loading members…'}
          {result.status === 'ready' &&
            (members.length
              ? `${members.length} ${members.length === 1 ? 'member' : 'members'}`
              : 'No members are listed for this selection in the saved directory.')}
        </div>
      </div>
      {(result.status === 'error' || result.status === 'missing') && (
        <ErrorNotice retry={retry}>We couldn’t load this delegation. Please try again.</ErrorNotice>
      )}
      <div className="member-grid">
        {members.map((member) => (
          <a
            className="member-card"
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
              onOpenMember(member, event.currentTarget.href)
            }}
            key={member.bioguideId}
            href={`${directoryUrl}&member=${encodeURIComponent(member.bioguideId)}`}
          >
            <Portrait member={member} />
            <div className="member-copy">
              <span className="eyebrow">
                {member.chamber === HOUSE ? districtLabel(member.district) : 'Senate'}
              </span>
              <h3>{displayName(member.name)}</h3>
              <p>{member.partyName}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
