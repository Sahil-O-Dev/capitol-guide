import { useState } from 'react'
import { places } from './geography'
import { displayName, districtLabel, HOUSE, useMemberRequest, webUrl } from './members'
import type { Chamber, Member } from './members'

export function Portrait({ member }: { member: Member }) {
  const [failed, setFailed] = useState(false)
  const url = webUrl(member.imageUrl)
  if (url && !failed)
    return (
      <img
        className="portrait"
        src={url}
        alt={displayName(member.name)}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    )
  return (
    <div className="portrait placeholder" role="img" aria-label="Portrait unavailable">
      <svg viewBox="0 0 64 68" aria-hidden="true">
        <circle cx="32" cy="21" r="12" />
        <path d="M9 61c1-14 10-22 23-22s22 8 23 22Z" />
      </svg>
    </div>
  )
}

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
}: {
  state: string
  chamber: Chamber
  directoryUrl: string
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
    <section className="directory" id="delegation" tabIndex={-1} aria-labelledby="delegation-title">
      <div className="section-line">
        <div>
          <p className="eyebrow">{chamber}</p>
          <h2 id="delegation-title">{state} delegation</h2>
        </div>
        <a href="#chamber" className="text-action">
          Change selection ↑
        </a>
      </div>
      <div role="status" className="result-status">
        {result.status === 'loading' && 'Loading members…'}
        {result.status === 'ready' &&
          (members.length
            ? `${members.length} ${members.length === 1 ? 'member' : 'members'}`
            : 'No members are listed for this selection in the saved directory.')}
      </div>
      {(result.status === 'error' || result.status === 'missing') && (
        <ErrorNotice retry={retry}>We couldn’t load this delegation. Please try again.</ErrorNotice>
      )}
      <div className="member-grid">
        {members.map((member) => (
          <a
            className="member-card"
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
              <span className="card-link">
                View profile <span aria-hidden="true">→</span>
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

const ranges = [
  ['A', 'F'],
  ['G', 'M'],
  ['N', 'S'],
  ['T', 'W'],
]

export function StateIndex({ onSelect }: { onSelect: (state: string) => void }) {
  return (
    <section className="directory index-section" aria-labelledby="index-title">
      <div className="section-line">
        <h2 id="index-title">State index</h2>
        <span className="muted">Browse alphabetically</span>
      </div>
      <div className="index-grid">
        {ranges.map(([first, last]) => (
          <details key={first}>
            <summary>
              {first} — {last}
              <span className="expand-mark" aria-hidden="true" />
            </summary>
            <ul>
              {places
                .filter((name) => name[0] >= first && name[0] <= last)
                .map((name) => (
                  <li key={name}>
                    <button onClick={() => onSelect(name)}>{name}</button>
                  </li>
                ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  )
}
