import { useEffect, useState } from 'react'
import AtlasMap from './AtlasMap'
import { Delegation, StateIndex } from './Directory'
import Profile from './Profile'
import { places } from './geography'
import { HOUSE } from './members'
import type { Chamber } from './members'
import './App.css'

function readSelection() {
  const query = new URLSearchParams(window.location.search)
  const place = query.get('state') ?? ''
  const chamber: Chamber = query.get('chamber') === 'senate' ? 'Senate' : HOUSE
  return {
    state: places.includes(place) ? place : '',
    chamber,
    member: query.get('member'),
    sources: query.get('view') === 'sources',
  }
}

function directoryUrl(state: string, chamber: Chamber) {
  const query = new URLSearchParams({ chamber: chamber === HOUSE ? 'house' : 'senate' })
  if (state) query.set('state', state)
  return `?${query}`
}

function Brand() {
  return (
    <>
      <img width="38" height="38" src="/favicon.svg" alt="" />
      <span>Capitol Guide</span>
    </>
  )
}

function Sources({ back }: { back: string }) {
  return (
    <main id="main" className="wrap interior sources">
      <a className="back-link" href={back}>
        ← Back to the atlas
      </a>
      <h1>
        Sources <em>&amp; records.</em>
      </h1>
      <section>
        <h2>Member directory</h2>
        <div>
          <p>
            Member profiles, portraits, party affiliations, and service histories come from
            Congress.gov. The directory reads the most recent records saved by Capitol Guide.
          </p>
          <a className="text-action" href="https://www.congress.gov/members">
            Congress.gov member directory ↗
          </a>
        </div>
      </section>
      <section>
        <h2>Record dates</h2>
        <div>
          <p>
            Each profile shows the date Congress.gov last updated that member’s source record, when
            available. The date of Capitol Guide’s last successful import is currently unavailable.
          </p>
        </div>
      </section>
      <section>
        <h2>Map boundaries</h2>
        <div>
          <p>
            The atlas uses the U.S. Census Bureau’s 2017 cartographic state boundaries from U.S.
            Atlas. Alaska and Hawaii appear as insets. The state selector also includes the District
            of Columbia and the five inhabited territories.
          </p>
          <a className="text-action" href="https://github.com/topojson/us-atlas">
            U.S. Atlas map data ↗
          </a>
        </div>
      </section>
    </main>
  )
}

function App() {
  const [selection, setSelection] = useState(readSelection)
  const { state, chamber, sources, member } = selection
  const directory = directoryUrl(state, chamber)

  useEffect(() => {
    const sync = () => setSelection(readSelection())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  useEffect(() => {
    if (!member) document.title = `${sources ? 'Sources' : 'Member atlas'} · Capitol Guide`
  }, [member, sources])

  function select(nextState: string, nextChamber: Chamber, showResults = false) {
    if (nextState !== state || nextChamber !== chamber) {
      window.history.pushState(null, '', directoryUrl(nextState, nextChamber))
      setSelection(readSelection())
    }
    if (nextState && showResults)
      requestAnimationFrame(() => {
        document.getElementById('delegation')?.focus({ preventScroll: true })
        document.getElementById('delegation')?.scrollIntoView({ block: 'start' })
      })
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="masthead">
        <div className="wrap masthead-inner">
          <a href="/" className="brand" aria-label="Capitol Guide home">
            <Brand />
          </a>
          <nav aria-label="Main navigation">
            <a href={directory} aria-current={sources || member ? undefined : 'page'}>
              Member atlas
            </a>
            <a href={`${directory}&view=sources`} aria-current={sources ? 'page' : undefined}>
              Sources
            </a>
          </nav>
        </div>
      </header>
      {sources ? (
        <Sources back={directory} />
      ) : member ? (
        <Profile id={member} back={state ? `${directory}#delegation` : directory} />
      ) : (
        <main id="main" className="wrap">
          <div className="atlas-layout">
            <section className="lookup" aria-labelledby="atlas-title">
              <p className="eyebrow rule">Congressional directory</p>
              <h1 id="atlas-title">
                Explore <br />
                <em>Congress.</em>
              </h1>
              <p className="lead">
                Find the people who represent you in the U.S. House and Senate.
              </p>
              <fieldset id="chamber" tabIndex={-1}>
                <legend>Chamber</legend>
                <div className="chamber-options">
                  {([HOUSE, 'Senate'] as const).map((value) => (
                    <label key={value}>
                      <input
                        type="radio"
                        name="chamber"
                        value={value}
                        checked={chamber === value}
                        onChange={() => select(state, value)}
                      />
                      <span>{value === HOUSE ? 'House' : 'Senate'}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="place-heading">
                <label className="place-label" htmlFor="place">
                  State or territory
                </label>
                {state && <a href="#delegation">View delegation ↓</a>}
              </div>
              <div className="select-wrap">
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M16 8c0 4-6 9-6 9S4 12 4 8a6 6 0 1 1 12 0Z" />
                  <circle cx="10" cy="8" r="2" />
                </svg>
                <select
                  id="place"
                  value={state}
                  onChange={(event) => select(event.target.value, chamber)}
                >
                  <option value="">Choose a state or territory</option>
                  {places.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
                <span aria-hidden="true" className="chevron" />
              </div>
            </section>
            <AtlasMap selected={state} onSelect={(name) => select(name, chamber, true)} />
          </div>
          {state ? (
            <Delegation key={directory} state={state} chamber={chamber} directoryUrl={directory} />
          ) : (
            <StateIndex onSelect={(name) => select(name, chamber, true)} />
          )}
        </main>
      )}
      <footer>
        <div className="wrap footer-inner">
          <span>Capitol Guide</span>
          <a href={`${directory}&view=sources`}>
            Data &amp; sources <span aria-hidden="true">↗</span>
          </a>
        </div>
      </footer>
    </>
  )
}

export default App
