import { webUrl } from './members'
import type { Member } from './members'

// Photos to try, best first. Portrait moves to the next one when a photo fails to load.
interface PortraitOption {
  url: string
  source: 'congress-original' | 'archive' | 'saved'
}

// Keep the choice across directory/profile navigation, until the page is reloaded.
const selectedUrls = new Map<string, string>()

function portraitKey(member: Member) {
  return `${member.bioguideId}:${member.imageUrl}`
}

export function portraitOptions(member: Member): PortraitOption[] {
  const saved = webUrl(member.imageUrl)
  if (!saved) return []

  const options: PortraitOption[] = []
  if (/^https:\/\/www\.congress\.gov\/img\/member\/[\w-]+_200\.jpg(?:\?.*)?$/i.test(saved)) {
    options.push({
      url: saved.replace(/_200\.jpg(?=\?|$)/i, '.jpg'),
      source: 'congress-original',
    })
    if (/^[A-Z]\d{6}$/.test(member.bioguideId)) {
      options.push({
        url: `https://unitedstates.github.io/images/congress/original/${member.bioguideId}.jpg`,
        source: 'archive',
      })
    }
  }
  options.push({ url: saved, source: 'saved' })
  return options
}

export function initialPortraitIndex(member: Member, options: PortraitOption[]) {
  const selected = selectedUrls.get(portraitKey(member))
  const index = options.findIndex((option) => option.url === selected)
  return Math.max(0, index)
}

export function rememberPortrait(member: Member, url: string) {
  selectedUrls.set(portraitKey(member), url)
}
