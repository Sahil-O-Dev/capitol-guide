import { ordinal } from './format'
import type { SponsoredBill } from './members'

const billTypes: Record<string, { label: string; path: string }> = {
  HR: { label: 'H.R.', path: 'house-bill' },
  HRES: { label: 'H.Res.', path: 'house-resolution' },
  HJRES: { label: 'H.J.Res.', path: 'house-joint-resolution' },
  HCONRES: { label: 'H.Con.Res.', path: 'house-concurrent-resolution' },
  S: { label: 'S.', path: 'senate-bill' },
  SRES: { label: 'S.Res.', path: 'senate-resolution' },
  SJRES: { label: 'S.J.Res.', path: 'senate-joint-resolution' },
  SCONRES: { label: 'S.Con.Res.', path: 'senate-concurrent-resolution' },
}

export function billLabel({ billType, billNumber }: SponsoredBill) {
  return `${billTypes[billType]?.label ?? billType} ${billNumber}`
}

export function billUrl({ congress, billType, billNumber }: SponsoredBill) {
  const type = billTypes[billType]
  if (!type) return undefined
  return `https://www.congress.gov/bill/${ordinal(congress)}-congress/${type.path}/${billNumber}`
}
