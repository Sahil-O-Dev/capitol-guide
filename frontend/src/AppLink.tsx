import type { MouseEvent, ReactNode } from 'react'

// A real link that changes views without reloading the page. Clicks meant for the browser,
// such as opening a new tab, keep their normal behavior.
export default function AppLink({
  href,
  className,
  onNavigate,
  children,
}: {
  href: string
  className: string
  onNavigate: () => void
  children: ReactNode
}) {
  function handleClick(event: MouseEvent) {
    const isPlainClick =
      event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
    if (!isPlainClick) return
    event.preventDefault()
    onNavigate()
  }

  return (
    <a href={href} className={className} onClick={handleClick}>
      {children}
    </a>
  )
}
