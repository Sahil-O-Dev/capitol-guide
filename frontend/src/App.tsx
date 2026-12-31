import { useEffect, useState } from 'react'
import AtlasMap from './AtlasMap'
import { Delegation } from './Directory'
import Profile from './Profile'
import { places } from './geography'
import { HOUSE } from './members'
import type { Chamber, Member } from './members'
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
            Member records come from Congress.gov. The directory and profile use the same portrait.
            When Congress.gov lacks a large photo, Capitol Guide also checks Images of Congress
            using the member’s Bioguide ID.
            Each profile credits the displayed photo.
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
  const [openedMember, setOpenedMember] = useState<Member | null>(null)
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

  function select(nextState: string, nextChamber: Chamber) {
    if (nextState !== state || nextChamber !== chamber) {
      window.history.pushState(null, '', directoryUrl(nextState, nextChamber))
      setSelection(readSelection())
    }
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
            <a href={`${directory}&view=sources`} aria-current={sources ? 'page' : undefined}>
              Sources
            </a>
          </nav>
        </div>
      </header>
      {sources ? (
        <Sources back={directory} />
      ) : member ? (
        <Profile
          key={member}
          id={member}
          back={directory}
          onBack={() => {
            window.history.pushState(null, '', directory)
            setSelection(readSelection())
            window.scrollTo(0, 0)
            requestAnimationFrame(() =>
              document.getElementById(state ? 'delegation' : 'place')?.focus({ preventScroll: true }),
            )
          }}
          summary={openedMember?.bioguideId === member ? openedMember : null}
        />
      ) : (
        <main id="main" className="wrap finder">
          <h1>{state ? `${state} delegation` : 'Who represents you?'}</h1>
          {!state && <p className="lead">Choose a chamber, then select your state.</p>}
          <div className="filters">
            <fieldset>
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
            <div className="place-filter">
              <label className="place-label" htmlFor="place">
                State or territory
              </label>
              <select
                id="place"
                value={state}
                onChange={(event) => select(event.target.value, chamber)}
              >
                <option value="">Choose a state…</option>
                {places.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </div>
          </div>
          {state ? (
            <Delegation
              key={directory}
              state={state}
              chamber={chamber}
              directoryUrl={directory}
              onOpenMember={(summary, href) => {
                window.history.pushState(null, '', href)
                setOpenedMember(summary)
                setSelection(readSelection())
                window.scrollTo(0, 0)
                requestAnimationFrame(() =>
                  document
                    .querySelector<HTMLElement>('.profile-intro h1')
                    ?.focus({ preventScroll: true }),
                )
              }}
              onShowMap={() => {
                select('', chamber)
                requestAnimationFrame(() => document.getElementById('place')?.focus())
              }}
            />
          ) : (
            <AtlasMap
              onSelect={(name) => {
                select(name, chamber)
                requestAnimationFrame(() => document.getElementById('delegation')?.focus())
              }}
            />
          )}
        </main>
      )}
    </>
  )
}

export default App
