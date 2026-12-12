import { useState } from 'react'
import { displayName, webUrl } from './members'
import type { Member } from './members'

export default function Portrait({
  member,
  profile = false,
}: {
  member: Member
  profile?: boolean
}) {
  const [attempt, setAttempt] = useState(0)
  const [maxWidth, setMaxWidth] = useState<number>()
  const saved = webUrl(member.imageUrl)
  const full =
    profile &&
    saved &&
    /^https:\/\/www\.congress\.gov\/img\/member\/[\w-]+_200\.jpg(?:\?.*)?$/i.test(saved)
      ? saved.replace(/_200\.jpg(?=\?|$)/i, '.jpg')
      : undefined
  const archive =
    full && /^[A-Z]\d{6}$/.test(member.bioguideId)
      ? `https://unitedstates.github.io/images/congress/original/${member.bioguideId}.jpg`
      : undefined
  const sources = [full, archive, saved].filter(Boolean)
  const source = sources[attempt]

  const portrait = source ? (
    <img
      key={source}
      className="portrait"
      src={source}
      alt={displayName(member.name)}
      loading={profile ? 'eager' : 'lazy'}
      style={profile ? { maxWidth } : undefined}
      onLoad={
        profile
          ? (event) => {
              // Some older Congress.gov originals are themselves thumbnails.
              if (source === full && archive && event.currentTarget.naturalWidth <= 200) {
                setAttempt(attempt + 1)
                return
              }
              // Reserve one source pixel per device pixel, even for a small fallback.
              setMaxWidth(Math.floor(event.currentTarget.naturalWidth / window.devicePixelRatio))
            }
          : undefined
      }
      onError={() => setAttempt(attempt + 1)}
    />
  ) : (
    <div className="portrait placeholder" role="img" aria-label="Portrait unavailable">
      <svg viewBox="0 0 64 68" aria-hidden="true">
        <circle cx="32" cy="21" r="12" />
        <path d="M9 61c1-14 10-22 23-22s22 8 23 22Z" />
      </svg>
    </div>
  )

  if (!profile) return portrait

  // The API sometimes wraps the credit in an HTML link. Render its text as plain text.
  const savedCredit = member.imageAttribution?.replace(/<\/?a\b[^>]*>/gi, '').trim()
  return (
    <figure>
      {portrait}
      {source && (
        <figcaption>
          {source === archive ? (
            <a href="https://github.com/unitedstates/images">Photo via Images of Congress</a>
          ) : (
            savedCredit || 'Photo via Congress.gov'
          )}
        </figcaption>
      )}
    </figure>
  )
}
