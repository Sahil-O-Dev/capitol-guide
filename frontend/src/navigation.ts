import { places } from './geography'
import { HOUSE, SENATE } from './members'
import type { Chamber } from './members'

// The URL holds the whole selection, so every view can be shared, reloaded and reached with Back.
export function readSelection() {
  const query = new URLSearchParams(window.location.search)
  const place = query.get('state') ?? ''
  const chamber: Chamber = query.get('chamber') === 'senate' ? SENATE : HOUSE
  return {
    state: places.includes(place) ? place : '',
    chamber,
    memberId: query.get('member'),
    showSources: query.get('view') === 'sources',
  }
}

export function directoryUrl(state: string, chamber: Chamber) {
  const query = new URLSearchParams({ chamber: chamber === HOUSE ? 'house' : 'senate' })
  if (state) query.set('state', state)
  return `?${query}`
}

export function memberUrl(directory: string, bioguideId: string) {
  return `${directory}&member=${encodeURIComponent(bioguideId)}`
}

export function sourcesUrl(directory: string) {
  return `${directory}&view=sources`
}
