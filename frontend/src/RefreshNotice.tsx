import { formatDate } from './format'
import { useRequest } from './useRequest'

const visitorTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

export default function RefreshNotice() {
  const { result } = useRequest<{ completedAt: string }>('/api/refreshes/latest')

  if (result.status === 'ready') {
    return <p>Directory last updated {formatDate(result.data.completedAt, visitorTimeZone)}.</p>
  }
  if (result.status === 'missing') {
    return <p>The date of the last directory update has not been recorded.</p>
  }
  return null
}
