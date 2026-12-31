import { useEffect, useState } from 'react'

type Result<T> = { status: 'loading' | 'missing' | 'error' } | { status: 'ready'; data: T }

// Callers key the component by selection, so stale results never label a new delegation.
export function useRequest<T>(url: string) {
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
