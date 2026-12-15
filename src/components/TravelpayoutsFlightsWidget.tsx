import { useEffect } from 'react'

type Props = { enabled: boolean; flightSearchCode: string; apiProbeUrl?: string }

export function TravelpayoutsFlightsWidget({ enabled, flightSearchCode }: Props) {
  useEffect(() => {
    if (!enabled || !flightSearchCode) return

    const widgetWindow = window as Window & { __trexiflyTpwl24990Requested?: boolean }
    if (widgetWindow.__trexiflyTpwl24990Requested) return
    widgetWindow.__trexiflyTpwl24990Requested = true

    if (document.querySelector('script[data-trexifly-widget="24990"]')) return

    const script = document.createElement('script')
    script.type = 'module'
    script.src = 'https://tpwdg.com/wl_web/main.js?wl_id=24990'
    script.dataset.trexiflyWidget = '24990'
    document.head.appendChild(script)
  }, [enabled, flightSearchCode])

  if (!enabled || !flightSearchCode) {
    return <div role="status" className="w-full rounded-xl bg-white px-4 py-12 text-center text-sm text-slate-600">Preparing your live flight search...</div>
  }

  return (
    <section aria-label="Live airline search and flight results" className="mx-auto w-full max-w-7xl px-0 py-3 sm:px-2">
      <div id="tpwl-search" style={{ maxWidth: '1100px', margin: '20px auto' }} />
      <div id="tpwl-tickets" style={{ maxWidth: '1100px', margin: '20px auto' }} />
      <p className="mt-3 text-[11px] leading-5 text-slate-500">Compare current airline options, filters and booking choices here on Trexifly. Final availability, baggage rules, fare conditions and payment terms are confirmed by the selected booking partner.</p>
    </section>
  )
}