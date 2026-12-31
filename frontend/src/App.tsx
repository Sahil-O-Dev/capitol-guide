import { useEffect, useState } from 'react'
import Finder from './Finder'
import Profile from './Profile'
import RefreshNotice from './RefreshNotice'
import Sources from './Sources'
import type { Chamber, Member } from './members'
import { directoryUrl, memberUrl, readSelection, sourcesUrl } from './navigation'
import './App.css'

// Wait for React to draw the new view, then move keyboard and screen reader focus into it.
function focusAfterRender(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }))
}

export default function App() {
  const [selection, setSelection] = useState(readSelection)
  const [openedMember, setOpenedMember] = useState<Member | null>(null)
  const { state, chamber, memberId, showSources } = selection
  const directory = directoryUrl(state, chamber)

  useEffect(() => {
    const syncWithUrl = () => setSelection(readSelection())
    window.addEventListener('popstate', syncWithUrl)
    return () => window.removeEventListener('popstate', syncWithUrl)
  }, [])

  useEffect(() => {
    if (!memberId) document.title = `${showSources ? 'Sources' : 'Member atlas'} · Capitol Guide`
  }, [memberId, showSources])

  function goTo(url: string) {
    window.history.pushState(null, '', url)
    setSelection(readSelection())
  }

  function select(nextState: string, nextChamber: Chamber, focusId?: string) {
    goTo(directoryUrl(nextState, nextChamber))
    if (focusId) {
      window.scrollTo(0, 0)
      focusAfterRender(focusId)
    }
  }

  function openMember(member: Member) {
    setOpenedMember(member)
    goTo(memberUrl(directory, member.bioguideId))
    window.scrollTo(0, 0)
    focusAfterRender('profile-name')
  }

  function renderPage() {
    if (showSources) return <Sources back={directory} />
    if (memberId) {
      return (
        <Profile
          key={memberId}
          id={memberId}
          summary={openedMember?.bioguideId === memberId ? openedMember : null}
          back={directory}
          onBack={() => select(state, chamber, state ? 'delegation' : 'place')}
        />
      )
    }
    return (
      <Finder
        state={state}
        chamber={chamber}
        directory={directory}
        onSelect={select}
        onOpenMember={openMember}
      />
    )
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="masthead">
        <div className="wrap masthead-inner">
          <a href="/" className="brand" aria-label="Capitol Guide home">
            <img width="38" height="38" src="/favicon.svg" alt="" />
            <span>Capitol Guide</span>
          </a>
          <nav aria-label="Main navigation">
            <a href={sourcesUrl(directory)} aria-current={showSources ? 'page' : undefined}>
              Sources
            </a>
          </nav>
        </div>
      </header>
      {renderPage()}
      <footer className="wrap site-footer">
        <p>Member records from Congress.gov.</p>
        <RefreshNotice />
      </footer>
    </>
  )
}
