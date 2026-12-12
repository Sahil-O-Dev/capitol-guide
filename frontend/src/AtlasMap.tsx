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

export default function AtlasMap({
  selected,
  onSelect,
}: {
  selected: string
  onSelect: (state: string) => void
}) {
  const [hovered, setHovered] = useState('')
  return (
    <section className="atlas" aria-label="Interactive United States map">
      <div className="atlas-heading">
        <div>
          <span className="map-kicker">Delegation map</span>
          <h2>United States</h2>
        </div>
        <svg className="compass" viewBox="0 0 44 58" aria-hidden="true">
          <text x="22" y="9" textAnchor="middle">
            N
          </text>
          <path
            d="M22 15 26 32 40 36 26 39 22 55 18 39 4 36 18 32Z"
            fill="none"
            stroke="currentColor"
          />
          <path
            d="M22 15V36L18 32ZM40 36H22L26 32ZM22 55V36L26 39ZM4 36H22L18 39Z"
            fill="currentColor"
          />
        </svg>
      </div>
      <svg
        viewBox="-32 -10 1036 640"
        className="us-map"
        aria-hidden="true"
        onMouseLeave={() => setHovered('')}
      >
        <g className="ocean-labels" textAnchor="middle">
          <text x="56" y="400" transform="rotate(15 56 400)">
            Pacific
          </text>
          <text x="52" y="422" transform="rotate(15 52 422)">
            Ocean
          </text>
          <text x="915" y="372" transform="rotate(-16 915 372)">
            Atlantic
          </text>
          <text x="921" y="395" transform="rotate(-16 921 395)">
            Ocean
          </text>
        </g>
        {states.map(({ name, outline }) => (
          <path
            key={name}
            d={outline}
            className={name === selected ? 'state selected' : 'state'}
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
      <div className="map-caption">
        <span>
          <span className="legend-square" />
          {hovered || selected || 'Select a state'}
        </span>
        <span>Albers USA projection</span>
      </div>
    </section>
  )
}
