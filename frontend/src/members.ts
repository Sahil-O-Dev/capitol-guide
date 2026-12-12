import { useEffect, useState } from 'react'

export const HOUSE = 'House of Representatives'
export type Chamber = typeof HOUSE | 'Senate'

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

export interface Profile extends Member {
  chamberStartYear: number | null
  officialWebsiteUrl: string | null
  sourceUpdateDate: string | null
  currentMember: boolean | null
  terms: Term[]
  partyHistory: Party[]
}

type Result<T> = { status: 'loading' | 'missing' | 'error' } | { status: 'ready'; data: T }

// Callers key the component by selection, so stale results never label a new delegation.
export function useMemberRequest<T>(url: string) {
  const [result, setResult] = useState<Result<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        })
        if (!response.ok) {
          setResult({ status: response.status === 404 ? 'missing' : 'error' })
          return
        }
        const data: T = await response.json()
        if (!controller.signal.aborted) setResult({ status: 'ready', data })
      } catch {
        if (!controller.signal.aborted) setResult({ status: 'error' })
      }
    }
    void load()
    return () => controller.abort()
  }, [url, attempt])

  function retry() {
    setResult({ status: 'loading' })
    setAttempt((value) => value + 1)
  }
  return { result, retry }
}

export function displayName(name: string) {
  const [family, ...given] = name.split(', ')
  return given.length ? [given[0], family, ...given.slice(1)].join(' ') : name
}

export function districtLabel(district: number | null) {
  if (district == null) return 'District unavailable'
  return district === 0 ? 'At large' : `District ${district}`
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
