import { useState } from 'react'
import { abbreviations, states } from './geography'

const smallStates = new Set(['CT', 'DE', 'DC', 'MD', 'MA', 'NH', 'NJ', 'RI', 'VT'])

// Place labels on the landmass for states whose geographic centroid falls off-center.
const labelOffsets: Record<string, [number, number]> = {
  MI: [14, 15],
  FL: [12, 4],
  HI: [0, 15],
  ID: [-4, 15],
  WV: [-3, 0],
}

export default function AtlasMap({ onSelect }: { onSelect: (state: string) => void }) {
  const [hovered, setHovered] = useState('')

  return (
    <figure className="atlas" aria-label="Interactive United States map">
      <svg
        viewBox="-32 -10 1036 640"
        className="us-map"
        aria-hidden="true"
        onMouseLeave={() => setHovered('')}
      >
        {states.map(({ name, outline }) => (
          <path
            key={name}
            d={outline}
            className="state"
            onMouseEnter={() => setHovered(name)}
            onClick={() => onSelect(name)}
          >
            <title>{name}</title>
          </path>
        ))}
        <g className="map-labels" textAnchor="middle" dominantBaseline="middle">
          {states.map(({ name, center: [x, y] }) => {
            const code = abbreviations[name]
            if (smallStates.has(code)) return null
            const [dx, dy] = labelOffsets[code] ?? [0, 0]
            return (
              <text key={code} x={x + dx} y={y + dy}>
                {code}
              </text>
            )
          })}
        </g>
      </svg>
      <figcaption className="map-caption">{hovered}</figcaption>
    </figure>
  )
}
