import { useEffect, useRef, useState, type ReactNode } from 'react'

import { cx } from '../lib/cx'

type Variant = 'banner' | 'rail' | 'inline'
const EMPTY_CLEANUP_PREFIXES: string[] = []

const HEIGHT: Record<Variant, string> = {
  banner: 'min-h-[132px]',
  rail: 'min-h-[196px]',
  inline: 'min-h-[104px]',
}

type Props = {
  id: string
  variant?: Variant
  label?: string
  className?: string
  children?: ReactNode
  scriptSrc?: string
  reloadKey?: string
  cleanupPrefixes?: string[]
  clearPoweredBy?: boolean
  onReady?: (id: string) => void
}

/**
 * Isolated Travelpayouts widget host. Scripts are injected only on the client,
 * replaced when the route/currency URL changes, and removed on unmount.
 */
export function AffiliateWidgetSlot({
  id,
  variant = 'banner',
  label = 'Partner offer',
  className,
  children,
  scriptSrc,
  reloadKey = '',
  cleanupPrefixes = EMPTY_CLEANUP_PREFIXES,
  clearPoweredBy = false,
  onReady,
}: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host || !scriptSrc) return

    let disposed = false
    setLoaded(false)
    host.hidden = false
    host.style.display = ''
    host.replaceChildren()

    const removeGeneratedNodes = () => {
      cleanupPrefixes.forEach((prefix) => {
        document.querySelectorAll<HTMLElement>('[id^="' + prefix + '"]').forEach((node) => node.remove())
      })
      host.querySelectorAll<HTMLElement>('[id^="powered_by_"]').forEach((node) => node.remove())
      if (clearPoweredBy) document.querySelectorAll<HTMLElement>('[id^="powered_by_"]').forEach((node) => node.remove())
      document.querySelectorAll<HTMLScriptElement>('script[data-trexifly-widget="' + id + '"]').forEach((node) => node.remove())
    }

    removeGeneratedNodes()

    const script = document.createElement('script')
    script.async = true
    script.charset = 'utf-8'
    script.src = scriptSrc
    script.dataset.trexiflyWidget = id
    script.onload = () => {
      if (disposed) return
      setLoaded(true)
      onReady?.(id)
    }
    script.onerror = () => {
      if (disposed) return
      host.hidden = true
      host.style.display = 'none'
    }
    host.appendChild(script)

    return () => {
      disposed = true
      script.onload = null
      script.onerror = null
      script.remove()
      removeGeneratedNodes()
      host.replaceChildren()
    }
  }, [id, scriptSrc, reloadKey, onReady, cleanupPrefixes.join('|'), clearPoweredBy])

  return (
    <div
      ref={hostRef}
      id={id}
      data-affiliate-slot={id}
      data-affiliate-variant={variant}
      data-affiliate-label={label}
      data-widget-loaded={loaded ? 'true' : 'false'}
      aria-label={label}
      aria-busy={Boolean(scriptSrc) && !loaded}
      className={cx(
        'relative flex flex-col justify-center gap-2 overflow-hidden rounded-card border border-dashed border-white/15 bg-white/[0.015] p-4 empty:hidden',
        HEIGHT[variant],
        className,
      )}
    >
      {children}
    </div>
  )
}
