import { useEffect, useMemo, useState } from 'react'

type Props = { enabled: boolean; flightSearchCode: string }

const FLIGHT_PAGE_ORIGIN = 'https://flights.trexifly.com'

export function TravelpayoutsFlightsWidget({ enabled, flightSearchCode }: Props) {
  const [frameHeight, setFrameHeight] = useState(1400)
  const [frameLoaded, setFrameLoaded] = useState(false)
  const frameUrl = useMemo(
    () => FLIGHT_PAGE_ORIGIN + '/?flightSearch=' + encodeURIComponent(flightSearchCode),
    [flightSearchCode],
  )

  useEffect(() => {
    if (!enabled) return
    const fitViewport = () => setFrameHeight(window.innerWidth < 640 ? 1650 : window.innerWidth < 1024 ? 1500 : 1400)
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== FLIGHT_PAGE_ORIGIN) return
      const payload = event.data as { type?: string; height?: number; iframeHeight?: number } | null
      if (!payload || (payload.type !== 'trexifly:resize' && payload.type !== 'tpwl:resize')) return
      const nextHeight = Number(payload.height ?? payload.iframeHeight)
      if (Number.isFinite(nextHeight) && nextHeight >= 500 && nextHeight <= 12000) setFrameHeight(Math.ceil(nextHeight))
    }
    fitViewport()
    window.addEventListener('resize', fitViewport, { passive: true })
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('resize', fitViewport)
      window.removeEventListener('message', onMessage)
    }
  }, [enabled])

  if (!enabled || !flightSearchCode) {
    return <div role="status" className="w-full bg-white px-4 py-12 text-center text-sm text-slate-600">Preparing your live flight search...</div>
  }

  return <section aria-label="Live Trexifly flight results" className="w-full min-w-0 overflow-hidden bg-white">
    <iframe
      key={frameUrl}
      title="Trexifly live flight search and airline tickets"
      src={frameUrl}
      loading="eager"
      referrerPolicy="strict-origin-when-cross-origin"
      allow="clipboard-write; fullscreen"
      onLoad={() => setFrameLoaded(true)}
      className="block w-full border-0 bg-white"
      style={{ height: `clamp(1050px, ${frameHeight}px, 12000px)`, minHeight: '1050px', border: 0 }}
    />
    <div className="flex justify-end bg-white px-2 py-2 sm:px-4">
      <a
        href={frameUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs font-medium text-slate-500 underline decoration-slate-300 underline-offset-4 transition hover:text-[#1F4FD1]"
      >
        Open full-screen flight search &#x2197;
      </a>
    </div>
    {!frameLoaded && <span className="sr-only" role="status">Loading live flight search</span>}
  </section>
}
