// Source dates are calendar dates, so format them in UTC to keep the published day.
export function formatDate(value: string | null, timeZone = 'UTC') {
  const date = new Date(value ?? NaN)
  if (Number.isNaN(date.getTime())) return 'Unavailable'
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone,
  })
}

export function yearRange(start: number | null, end: number | null) {
  if (start == null && end == null) return 'Years unavailable'
  if (start == null) return `Until ${end}`
  return end == null ? `From ${start}` : `${start}–${end}`
}

export function ordinal(value: number) {
  const lastTwo = value % 100
  if (lastTwo >= 11 && lastTwo <= 13) return `${value}th`
  return `${value}${['th', 'st', 'nd', 'rd'][value % 10] ?? 'th'}`
}

// Joins the details that are present, leaving out missing ones.
export function joinDetails(...details: (string | false | null | undefined)[]) {
  return details.filter(Boolean).join(' · ')
}
