export const HOUSE = 'House of Representatives'
export const SENATE = 'Senate'
export type Chamber = typeof HOUSE | typeof SENATE

export interface Member {
  bioguideId: string
  name: string
  partyName: string
  state: string
  chamber: Chamber
  district: number | null
  imageUrl: string | null
  imageAttribution: string | null
}

export interface Term {
  chamber: string | null
  memberType: string | null
  congress: number | null
  district: number | null
  startYear: number | null
  endYear: number | null
  stateName: string | null
  stateCode: string | null
}

export interface Party {
  partyName: string | null
  startYear: number | null
  endYear: number | null
}

export interface SponsoredBill {
  congress: number
  billType: string
  billNumber: string
  title: string
  introducedDate: string
  policyArea: string | null
  latestAction: string | null
  latestActionDate: string | null
}

export interface MemberProfile extends Member {
  chamberStartYear: number | null
  officialWebsiteUrl: string | null
  sourceUpdateDate: string | null
  currentMember: boolean | null
  terms: Term[]
  partyHistory: Party[]
  sponsoredBills: SponsoredBill[]
}

// Congress.gov lists names as "Family, Given, Suffix".
export function displayName(name: string) {
  const [family, given, ...suffixes] = name.split(', ')
  return given ? [given, family, ...suffixes].join(' ') : name
}

export function districtLabel(district: number | null) {
  if (district == null) return 'District unavailable'
  return district === 0 ? 'At large' : `District ${district}`
}

export function congressUrl(bioguideId: string) {
  return `https://www.congress.gov/member/_/${encodeURIComponent(bioguideId)}`
}

export function webUrl(value: string | null) {
  if (!value) return undefined
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}
