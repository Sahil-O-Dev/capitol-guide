import type { ReactNode } from 'react'

export default function ErrorNotice({
  children,
  retry,
}: {
  children: ReactNode
  retry?: () => void
}) {
  return (
    <div className="notice" role="alert">
      <p>{children}</p>
      {retry && (
        <button className="text-action" onClick={retry}>
          Try again <span aria-hidden="true">↻</span>
        </button>
      )}
    </div>
  )
}
