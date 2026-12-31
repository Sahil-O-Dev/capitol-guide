import AtlasMap from './AtlasMap'
import Delegation from './Delegation'
import { places } from './geography'
import { HOUSE, SENATE } from './members'
import type { Chamber, Member } from './members'

function ChamberSwitch({
  chamber,
  onChange,
}: {
  chamber: Chamber
  onChange: (chamber: Chamber) => void
}) {
  return (
    <fieldset>
      <legend>Chamber</legend>
      <div className="chamber-options">
        {([HOUSE, SENATE] as const).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="chamber"
              value={value}
              checked={chamber === value}
              onChange={() => onChange(value)}
            />
            <span>{value === HOUSE ? 'House' : 'Senate'}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function PlaceSelect({ state, onChange }: { state: string; onChange: (state: string) => void }) {
  return (
    <div className="place-filter">
      <label className="place-label" htmlFor="place">
        State or territory
      </label>
      <select id="place" value={state} onChange={(event) => onChange(event.target.value)}>
        <option value="">Choose a state…</option>
        {places.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </div>
  )
}

export default function Finder({
  state,
  chamber,
  directory,
  onSelect,
  onOpenMember,
}: {
  state: string
  chamber: Chamber
  directory: string
  onSelect: (state: string, chamber: Chamber, focusId?: string) => void
  onOpenMember: (member: Member) => void
}) {
  return (
    <main id="main" className="wrap finder">
      <h1>{state ? `${state} delegation` : 'Who represents you?'}</h1>
      {!state && <p className="lead">Choose a chamber, then select your state.</p>}
      <div className="filters">
        <ChamberSwitch chamber={chamber} onChange={(value) => onSelect(state, value)} />
        <PlaceSelect state={state} onChange={(value) => onSelect(value, chamber)} />
      </div>
      {state ? (
        <Delegation
          key={directory}
          state={state}
          chamber={chamber}
          directory={directory}
          onOpenMember={onOpenMember}
          onShowMap={() => onSelect('', chamber, 'place')}
        />
      ) : (
        <AtlasMap onSelect={(name) => onSelect(name, chamber, 'delegation')} />
      )}
    </main>
  )
}
