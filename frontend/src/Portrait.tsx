import { useState } from 'react'
import { displayName } from './members'
import type { Member } from './members'
import { initialPortraitIndex, portraitOptions, rememberPortrait } from './portraits'

function Placeholder() {
  return (
    <div className="portrait placeholder" role="img" aria-label="Portrait unavailable">
      <svg viewBox="0 0 64 68" aria-hidden="true">
        <circle cx="32" cy="21" r="12" />
        <path d="M9 61c1-14 10-22 23-22s22 8 23 22Z" />
      </svg>
    </div>
  )
}

export default function Portrait({
  member,
  profile = false,
}: {
  member: Member
  profile?: boolean
}) {
  const options = portraitOptions(member)
  const [index, setIndex] = useState(() => initialPortraitIndex(member, options))
  const [width, setWidth] = useState<number>()
  const photo = options[index]

  const portrait = photo ? (
    <img
      key={photo.url}
      className="portrait"
      src={photo.url}
      alt={displayName(member.name)}
      loading={profile ? 'eager' : 'lazy'}
      style={{
        opacity: width ? 1 : 0,
        maxWidth: profile && width ? Math.floor(width / window.devicePixelRatio) : undefined,
      }}
      onLoad={(event) => {
        const pixels = event.currentTarget.naturalWidth

        // Some Congress.gov originals are themselves thumbnails.
        if (
          photo.source === 'congress-original' &&
          pixels <= 200 &&
          options[index + 1]?.source === 'archive'
        ) {
          setIndex(index + 1)
          return
        }
        rememberPortrait(member, photo.url)
        setWidth(pixels)
      }}
      onError={() => setIndex(index + 1)}
    />
  ) : (
    <Placeholder />
  )

  if (!profile) return portrait

  // The API sometimes wraps the credit in an HTML link. Show only its text.
  const savedCredit = member.imageAttribution?.replace(/<\/?a\b[^>]*>/gi, '').trim()
  return (
    <figure>
      <div className="profile-photo-frame">{portrait}</div>
      {photo && width !== undefined && (
        <figcaption>
          {photo.source === 'archive' ? (
            <a href="https://github.com/unitedstates/images">Photo via Images of Congress</a>
          ) : (
            savedCredit || 'Photo via Congress.gov'
          )}
        </figcaption>
      )}
    </figure>
  )
}
