import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'

import { cx } from '../lib/cx'
import { CURRENCY_OPTIONS, SUGGESTED_CURRENCIES, LANGUAGES, usePrefs, type Currency } from '../lib/prefs'
import { Icon, type IconName } from './Icons'

type NavItem = { key: string; to: string; icon: IconName; short: string }

const NAV: NavItem[] = [
  { key: 'hotels', to: '/?tab=hotels', icon: 'bed', short: 'Stays' },
  { key: 'flights', to: '/?tab=flights', icon: 'plane', short: 'Flights' },
  { key: 'transfers', to: '/?tab=transfers', icon: 'car', short: 'Airport Transfers' },
  { key: 'umrah', to: '/umrah', icon: 'compass', short: 'Umrah & Hajj' },
  { key: 'northern', to: '/pakistan-tours', icon: 'mapPin', short: 'Northern Areas Tours' },
]

export function Logo({ className }: { className?: string }) {
  return <Link to="/" aria-label="Trexifly home" className={cx('trexifly-wordmark flex shrink-0 items-center gap-1.5 font-extrabold tracking-tight', className)}>
    <span>Trexifly</span>
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-[var(--primary-green)]" fill="currentColor">
      <path d="M21.7 2.3c-.4-.4-1.1-.4-1.6-.1L3.2 12.1c-.8.5-.6 1.7.3 1.9l6.1 1.5 1.5 6.1c.2.9 1.4 1.1 1.9.3L22 3.9c.3-.5.1-1.2-.3-1.6ZM11 13l6.4-6.4-5.1 8.9-.8-2.5L9 12.2 11 13Z" />
    </svg>
  </Link>
}

function PrefsMenu() {
  const { currency, setCurrency, lang, setLang, symbol, fxStatus, fxUpdatedAt } = usePrefs()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const short = LANGUAGES.find((language) => language.id === lang)?.short ?? 'EN'
  const filteredCurrencies = useMemo(() => CURRENCY_OPTIONS.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()) ||
    item.code.toLowerCase().includes(query.trim().toLowerCase())
  ), [query])
  const chooseCurrency = (code: Currency) => {
    setCurrency(code)
    setOpen(false)
    setQuery('')
  }
  const suggested = SUGGESTED_CURRENCIES.map((code) => CURRENCY_OPTIONS.find((item) => item.code === code)!).filter(Boolean)
  const fxMessage = fxStatus === 'live'
    ? 'Exchange rates updated from a live reference feed.'
    : fxStatus === 'cached'
      ? 'Using recently cached exchange rates.'
      : fxStatus === 'loading'
        ? 'Loading current reference exchange ratesâ€¦'
        : 'Live rates are unavailable. Fallback reference rates are estimates; your booking partner sets the final charge currency and amount.'

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="trexifly-prefs-trigger flex items-center gap-1.5 rounded-full border border-[var(--border-light)] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#262626] transition hover:border-[var(--primary-green)] hover:bg-[var(--bg-mint)] sm:px-3"
      >
        <span className="text-[var(--primary-green)]">{symbol}</span>
        <span>{currency}</span>
        <span aria-hidden="true" className="text-[var(--primary-green-dark)]">·</span>
        <span className="text-[#134E3A]">{short}</span>
        <Icon name="chevronDown" className={cx('size-3.5 text-faint transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Select your currency and language"
          className="glass !whitespace-normal absolute right-0 top-[calc(100%+10px)] z-50 flex max-h-[calc(100dvh-5rem)] w-[min(23rem,calc(100vw-1.5rem))] min-w-0 flex-col overflow-x-hidden overflow-y-auto rounded-card p-4 shadow-2xl sm:p-5 max-[639px]:fixed max-[639px]:inset-x-2 max-[639px]:top-2 max-[639px]:w-auto max-[639px]:max-h-[calc(100dvh-1rem)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-semibold text-ink [html[data-theme=dark]_&]:!text-[#E8F0EC]">Select your currency</h2>
              <p className="mt-1 min-w-0 break-words text-[11px] leading-relaxed text-muted [html[data-theme=dark]_&]:!text-[#A9BDB4]">
                Where applicable, prices will be converted toâ€”and shown inâ€”the currency you select. The currency you pay in may differ based on your reservation, and a service fee may also apply.
              </p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close currency selector" className="rounded-full p-1.5 text-muted hover:bg-white/10 hover:text-ink">
              <Icon name="close" className="size-4" />
            </button>
          </div>

          <label className="mt-4 flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-rose [html[data-theme=dark]_&]:!border-[#24382F] [html[data-theme=dark]_&]:!bg-[#142520]">
            <Icon name="search" className="size-4 shrink-0 text-slate-400 [html[data-theme=dark]_&]:!text-[#A9BDB4]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search currency or code"
              aria-label="Search currency or code"
              className="min-w-0 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 [html[data-theme=dark]_&]:!text-[#E8F0EC] [html[data-theme=dark]_&]:placeholder:!text-[#A9BDB4]"
            />
          </label>

          <div className="mt-4 min-h-0 min-w-0 w-full space-y-4 overflow-x-hidden overflow-y-auto pr-1">
            {!query.trim() && (
              <section>
                <p className="eyebrow text-faint [html[data-theme=dark]_&]:!text-[#A9BDB4]">Suggested for you</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {suggested.map((option) => (
                    <button
                      key={option.code}
                      type="button"
                      onClick={() => chooseCurrency(option.code)}
                      aria-pressed={option.code === currency}
                      className={cx(
                        'flex min-h-[58px] min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition [html[data-theme=dark]_&]:!text-[#E8F0EC]',
                        option.code === currency ? 'border-[var(--primary-green)] bg-[var(--bg-mint)] [html[data-theme=dark]_&]:!border-[var(--accent-gold)] [html[data-theme=dark]_&]:!bg-[var(--primary-green-dark)] [html[data-theme=dark]_&]:!text-white' : 'border-slate-200 bg-white hover:border-[var(--primary-green)] [html[data-theme=dark]_&]:!border-[#24382F] [html[data-theme=dark]_&]:!bg-[#142520] [html[data-theme=dark]_&]:hover:!border-[var(--accent-gold)]',
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block min-w-0 whitespace-normal break-words text-xs font-semibold text-slate-900 [html[data-theme=dark]_&]:!text-[#E8F0EC]">{option.name}</span>
                        <span className="mt-0.5 block text-[10px] text-slate-600 [html[data-theme=dark]_&]:!text-[#A9BDB4]">{option.code}</span>
                      </span>
                      {option.code === currency && <Icon name="check" className="size-4 shrink-0 text-[var(--primary-green)] [html[data-theme=dark]_&]:!text-white" />}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section>
              <p className="eyebrow text-faint [html[data-theme=dark]_&]:!text-[#A9BDB4]">{query.trim() ? 'Search results' : 'All currencies'}</p>
              <div className="mt-2 divide-y divide-slate-100">
                {filteredCurrencies.map((option) => (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => chooseCurrency(option.code)}
                    aria-pressed={option.code === currency}
                    className={cx('flex w-full min-w-0 items-center justify-between gap-3 rounded-lg border px-2.5 py-2.5 text-left transition [html[data-theme=dark]_&]:!text-[#E8F0EC]', option.code === currency ? 'border-[var(--accent-gold)] bg-[var(--primary-green-dark)] text-white [html[data-theme=dark]_&]:!bg-[var(--primary-green-dark)] [html[data-theme=dark]_&]:!text-white' : 'border-transparent hover:bg-slate-50 [html[data-theme=dark]_&]:hover:!bg-[#142520]')}
                  >
                    <span className="min-w-0">
                      <span className="block min-w-0 whitespace-normal break-words text-sm font-medium text-slate-800 [html[data-theme=dark]_&]:!text-[#E8F0EC]">{option.name}</span>
                      <span className="block text-[10px] tracking-wide text-slate-600 [html[data-theme=dark]_&]:!text-[#A9BDB4]">{option.code}</span>
                    </span>
                    {option.code === currency
                      ? <Icon name="check" className="size-4 shrink-0 text-white" />
                      : <span className="text-xs text-slate-600">{new Intl.NumberFormat('en', { style: 'currency', currency: option.code, currencyDisplay: 'narrowSymbol' }).formatToParts(1).find((part) => part.type === 'currency')?.value ?? option.code}</span>}
                  </button>
                ))}
                {filteredCurrencies.length === 0 && <p className="px-2.5 py-5 text-center text-sm text-slate-600 [html[data-theme=dark]_&]:!text-[#A9BDB4]">No matching currency found.</p>}
              </div>
            </section>

            {!query.trim() && (
              <section className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-3 [html[data-theme=dark]_&]:!border-[#24382F] [html[data-theme=dark]_&]:!bg-[#142520]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 [html[data-theme=dark]_&]:!text-[#E8F0EC]">Property's currency</span>
                  <span className="text-sm font-semibold text-slate-600 [html[data-theme=dark]_&]:!text-[#A9BDB4]">â‚¬ $ Â£</span>
                </div>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-600 [html[data-theme=dark]_&]:!text-[#A9BDB4]">
                  Original property currency will be shown when the booking partner provides it.
                </p>
              </section>
            )}
          </div>

          <div className="mt-3 border-t border-slate-200 pt-3 [html[data-theme=dark]_&]:!border-[#24382F]">
            <p className="eyebrow text-faint [html[data-theme=dark]_&]:!text-[#A9BDB4]">Language</p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {LANGUAGES.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => { setLang(option.id); setOpen(false) }}
                  aria-pressed={option.id === lang}
                  className={cx(
                    'rounded-lg border px-2 py-2 text-xs transition',
                    option.id === lang ? 'border-[var(--primary-green)] bg-[var(--bg-mint)] font-semibold text-slate-900 [html[data-theme=dark]_&]:!border-[var(--accent-gold)] [html[data-theme=dark]_&]:!bg-[var(--primary-green-dark)] [html[data-theme=dark]_&]:!text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50 [html[data-theme=dark]_&]:!border-[#24382F] [html[data-theme=dark]_&]:!text-[#E8F0EC] [html[data-theme=dark]_&]:hover:!bg-[#142520]',
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-slate-600 [html[data-theme=dark]_&]:!text-[#A9BDB4]">Only selected interface labels are translated. Some pages and partner content remain in English.</p>
            <p className="mt-3 text-[10px] leading-relaxed text-slate-600 [html[data-theme=dark]_&]:!text-[#A9BDB4]">
              {fxMessage}{fxUpdatedAt ? ' Last update: ' + new Date(fxUpdatedAt).toLocaleString() + '.' : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
export function Header() {
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const [notice, setNotice] = useState('')
  const [authMode, setAuthMode] = useState<'signin'|'register'|null>(null)




  useEffect(() => { const openAccount = () => setAuthMode('signin'); window.addEventListener('trexifly:open-account', openAccount); return () => window.removeEventListener('trexifly:open-account', openAccount) }, [])
  const { theme, setTheme } = usePrefs()
  const activeTab = params.get('tab') ?? (params.get('service') === 'airport-transfer' ? 'transfers' : params.get('type') === 'hotels' ? 'hotels' : params.get('type') === 'cars' ? 'cars' : params.get('type') === 'tours' ? 'tours' : 'hotels')
  const isActive = (key: string) => key === 'umrah' ? pathname === '/umrah' : key === 'northern' ? pathname === '/pakistan-tours' : pathname === '/' ? activeTab === key : (params.get('type') === key || (key === 'transfers' && params.get('service') === 'airport-transfer'))
  return (
    <header className="site-header relative z-50 border-b border-slate-200 bg-[#FFFFFF] text-slate-900">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 2xl:max-w-[1600px]">
        <div className="trexifly-header-main flex min-h-[80px] items-center justify-between gap-4 xl:gap-6">
          <Logo />
                  <nav aria-label="Travel categories" className="hidden min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap 2xl:flex">
          {NAV.map(item => <Link key={item.key} to={item.to} onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })} aria-current={isActive(item.key) ? 'page' : undefined} className={cx('inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2.5 text-sm font-semibold transition', isActive(item.key) ? 'border-[var(--primary-green)] bg-[var(--primary-green)] text-white shadow-[0_5px_16px_rgba(19,78,58,.18)]' : 'border-transparent text-slate-700 hover:border-[var(--border-light)] hover:bg-[var(--bg-mint)] hover:text-[var(--primary-green)]')}><Icon name={item.icon} className={cx('size-4', isActive(item.key) ? 'text-white' : 'text-[var(--primary-green)]')} />{item.short}</Link>)}
        </nav>
          <div className="trexifly-header-actions flex shrink-0 items-center gap-1 whitespace-nowrap sm:gap-3">
            <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} aria-pressed={theme === 'dark'} className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--border-light)] bg-white text-[var(--primary-green-dark)] transition hover:bg-[var(--bg-mint)] hover:text-[var(--primary-green)]" title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>{theme === 'dark' ? <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z"/></svg>}</button>
            <PrefsMenu />
            <a href="https://wa.me/923244921494" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Support" className="trexifly-whatsapp-link inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-2.5 py-2 text-sm font-bold text-[#0D3829] transition hover:bg-[#C59B27] sm:px-3"><Icon name="whatsapp" className="size-4" /><span className="hidden xl:inline">WhatsApp Support</span></a>
            <Link to="/my-trips" className="hidden rounded-lg border border-[var(--border-light)] px-3 py-2 text-sm font-semibold text-[var(--primary-green)] transition hover:bg-[var(--bg-mint)] [html[data-theme=dark]_&]:!text-white 2xl:inline-flex">My Trips</Link>
            <button onClick={() => setAuthMode('signin')} className="trexifly-account-link rounded-lg bg-[#134E3A] px-2 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#0D3829] sm:px-3">Account</button>
          </div>
        </div>
                <nav aria-label="Travel categories" className="no-scrollbar flex gap-2 overflow-x-auto pb-3 2xl:hidden">
          {NAV.map(item => <Link key={item.key} to={item.to} onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })} aria-current={isActive(item.key) ? 'page' : undefined} className={cx('inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2.5 text-sm font-semibold transition', isActive(item.key) ? 'border-[var(--primary-green)] bg-[var(--primary-green)] text-white shadow-[0_5px_16px_rgba(19,78,58,.18)]' : 'border-transparent text-slate-700 hover:border-[var(--border-light)] hover:bg-[var(--bg-mint)] hover:text-[var(--primary-green)]')}><Icon name={item.icon} className={cx('size-4', isActive(item.key) ? 'text-white' : 'text-[var(--primary-green)]')} />{item.short}</Link>)}
          <Link to="/my-trips" className="inline-flex shrink-0 items-center rounded-full border border-[var(--border-light)] px-3.5 py-2.5 text-sm font-semibold text-[var(--primary-green)] transition hover:bg-[var(--bg-mint)] [html[data-theme=dark]_&]:!text-white">My Trips</Link>
        </nav>
      </div>
      {notice && <div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/50 p-4" onClick={() => setNotice('')}><div className="max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl" onClick={e => e.stopPropagation()}><h2 className="text-lg font-bold">Trexifly</h2><p className="mt-2 text-sm leading-6 text-slate-600">{notice}</p><button onClick={() => setNotice('')} className="mt-5 rounded-lg bg-[var(--primary-green)] px-5 py-2.5 text-sm font-bold text-white">Close</button></div></div>}
      {authMode && <div role="dialog" aria-modal="true" aria-labelledby="trexifly-auth-title" className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/65 p-4 backdrop-blur-sm" onClick={()=>setAuthMode(null)}>
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_30px_90px_rgba(80,25,0,.35)]" onClick={e=>e.stopPropagation()}>
          <div className="bg-[var(--primary-green-dark)] p-6 text-white"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-white">Trexifly account</p><h2 id="trexifly-auth-title" className="mt-1 text-2xl font-extrabold">Account access is not available yet</h2></div><button type="button" onClick={()=>setAuthMode(null)} aria-label="Close" className="rounded-full bg-white/15 p-2 text-white">Ã—</button></div><p className="mt-2 text-sm text-white">Use My Trips to save itineraries in this browser while account services are being built.</p></div>
          <div className="p-6">
            <div className="rounded-2xl border border-[var(--border-light)] bg-[var(--bg-mint)] p-4">
              <p className="text-sm font-bold text-[var(--text-dark)]">Sign-in and registration are not connected yet.</p>
              <p className="mt-2 text-xs leading-5 text-[var(--text-dark)]">Do not enter a password here. This panel does not create or authenticate accounts. Saved trips remain on this browser only.</p>
            </div>
            <Link to="/my-trips" onClick={() => setAuthMode(null)} className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[var(--primary-green)] px-4 py-3 text-sm font-bold text-white hover:bg-[var(--primary-green-dark)]">Open My Trips</Link>
            <button type="button" onClick={() => setAuthMode(null)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Close</button>
          </div>
        </div>
      </div>}
    </header>
  )
}

export function MobileTabBar() { return null }

export function Footer() {
  const { currency } = usePrefs()
  const location = useLocation()
  const showTourWhatsApp = location.pathname === '/umrah' || location.pathname === '/pakistan-tours'

  return (
    <footer id="help" className="trexifly-footer mt-16 border-t border-gray-200 bg-white pb-28 text-gray-700 md:pb-12">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-white">Email: <a className="underline" href="mailto:info@trexifly.com">info@trexifly.com</a></p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-gray-600">
            Compare flights and stays, arrange airport transfers, and explore Umrah & Hajj packages and Pakistan northern areas tours.
          </p>

        </div>

        <div>
          <h2 className="mb-3 font-semibold text-gray-900">Explore</h2>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="transition hover:text-[var(--accent-gold)]">Home</Link></li>
            <li><Link to="/?tab=hotels" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })} className="transition hover:text-[var(--accent-gold)]">Stays</Link></li>
            <li><Link to="/?tab=flights" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })} className="transition hover:text-[var(--accent-gold)]">Flights</Link></li>
            <li><Link to="/flights/lahore-to-dubai" className="transition hover:text-[var(--accent-gold)]">Lahore to Dubai Flights</Link></li>
            <li><Link to="/flights/islamabad-to-london" className="transition hover:text-[var(--accent-gold)]">Islamabad to London Flights</Link></li>
            <li><Link to="/hotels/hunza-valley" className="transition hover:text-[var(--accent-gold)]">Hunza Valley Hotels</Link></li>
            <li><Link to="/hotels/skardu" className="transition hover:text-[var(--accent-gold)]">Skardu Hotels</Link></li>
            <li><Link to="/umrah" className="transition hover:text-[var(--accent-gold)]">Umrah & Hajj Packages</Link></li>
            <li><Link to="/pakistan-tours" className="transition hover:text-[var(--accent-gold)]">Pakistan Northern Areas Tours</Link></li>
            <li><Link to="/?tab=transfers" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })} className="transition hover:text-[var(--accent-gold)]">Airport Transfers</Link></li>
            <li><Link to="/my-trips" className="transition hover:text-[var(--accent-gold)]">My Trips / Booking Tracker</Link></li>
            <li><button type="button" onClick={() => window.dispatchEvent(new CustomEvent("trexifly:open-account"))} className="transition hover:text-[var(--accent-gold)]">Account</button></li>
            <li><Link to="/guides" className="transition hover:text-[var(--accent-gold)]">Travel Guides</Link></li>
            <li><Link to="/about" className="transition hover:text-[var(--accent-gold)]">About Us</Link></li>
            <li><Link to="/contact" className="transition hover:text-[var(--accent-gold)]">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 font-semibold text-gray-900">Legal &amp; Policies</h2>
          <ul className="space-y-2 text-sm">
            <li><Link to="/privacy-policy" className="transition hover:text-[var(--accent-gold)]">Privacy Policy</Link></li>
            <li><Link to="/terms" className="transition hover:text-[var(--accent-gold)]">Terms &amp; Conditions</Link></li>
            <li><Link to="/affiliate-disclosure" className="transition hover:text-[var(--accent-gold)]">Affiliate Disclosure</Link></li>
            <li><button type="button" onClick={() => window.dispatchEvent(new Event("trexifly:cookie-settings"))} className="transition hover:text-[var(--accent-gold)]">Cookie Preferences</button></li>
          </ul>
        </div>

        {showTourWhatsApp && <div>
          <h2 className="mb-3 font-semibold text-gray-900">Need Help?</h2>
          <p className="mb-2 text-sm text-gray-600">Northern Pakistan trip-planning assistance and travel support:</p>
          <a
            href="https://wa.me/923244921494?text=Hello%20Trexifly%2C%20I%20would%20like%20travel%20planning%20assistance."
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Trexifly on WhatsApp" title="Chat on WhatsApp" className="inline-flex size-11 items-center justify-center rounded-full bg-[#25D366] text-white transition hover:bg-[#1DA851] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
          >
            <Icon name="whatsapp" className="size-5" />
          </a>
          <p className="mt-3 text-xs leading-relaxed text-gray-500">Message us to discuss custom itinerary assistance, group travel or general enquiries.</p>
        </div>}
      </div>

      <div className="border-t border-gray-100 px-4 py-5">
        <details className="mx-auto max-w-5xl text-xs text-gray-500">
          <summary className="cursor-pointer text-center font-semibold text-gray-700 hover:text-[var(--accent-gold)]">Image credits &amp; licences</summary>
          <div className="mx-auto mt-3 max-w-4xl space-y-2 leading-relaxed">
            <p><a className="font-semibold underline" href="https://unsplash.com/photos/badshahi-mosque-in-lahore-nsl053jtAek" target="_blank" rel="noopener noreferrer">Lahore / Badshahi Mosque</a> - Photo by Syawish Rehman; cropped and served locally as <code>/images/destinations/lahore.webp</code> under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>
            <p><a className="font-semibold underline" href="https://commons.wikimedia.org/wiki/File:Faisal_Mosque,Islamabad.jpg" target="_blank" rel="noopener noreferrer">Islamabad / Faisal Mosque</a> - Photo by Aqkh; cropped and served locally as <code>/images/destinations/islamabad.webp</code> under <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (crop is an adaptation).</p>
            <p><a className="font-semibold underline" href="https://commons.wikimedia.org/wiki/File:Dammam_Corniche_(1).jpg" target="_blank" rel="noopener noreferrer">Dammam / Corniche</a> - Photo by RadosÅ‚aw Botev; cropped and served locally as <code>/images/destinations/dammam.webp</code> under <a className="underline" href="https://creativecommons.org/licenses/by/3.0/pl/" target="_blank" rel="noopener noreferrer">CC BY 3.0 Poland</a> (crop is an adaptation).</p>
            <p><a className="font-semibold underline" href="https://commons.wikimedia.org/wiki/File:Kaaba,_Makkah.jpg" target="_blank" rel="noopener noreferrer">Makkah / Kaaba at Masjid al-Haram</a> - Photo by Moataz Tawfek Egbaria; cropped and served locally as <code>/images/destinations/makkah.webp</code> under <a className="underline" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a> (crop is an adaptation).</p>
            <p>Hunza / Attabad local photos: <a className="font-semibold underline" href="https://unsplash.com/photos/brown-rocky-mountain-beside-blue-sea-during-daytime-X8KiHDdfkQo" target="_blank" rel="noopener noreferrer">Ijaz Rafi</a>, <a className="font-semibold underline" href="https://unsplash.com/photos/turquoise-lake-between-rugged-mountain-cliffs-aPIq6Q5OSrQ" target="_blank" rel="noopener noreferrer">Asim Rehman</a> and <a className="font-semibold underline" href="https://unsplash.com/photos/a-body-of-water-with-mountains-in-the-background-nnjZ1StmKv4" target="_blank" rel="noopener noreferrer">Abdullah Kashif</a>; downloaded locally under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>
            <p><a className="font-semibold underline" href="https://unsplash.com/photos/a-scenic-view-of-a-forest-with-mountains-in-the-background-MqHIxpIr_pU">Shangrila Lake, Skardu</a> - Photo by Moez Mustafa; downloaded locally from Unsplash under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>
            <p><a className="font-semibold underline" href="https://unsplash.com/photos/a-lake-surrounded-by-mountains-under-a-cloudy-sky-wOAaDxhIyYc">Skardu / Deosai mountain landscape</a> - Photo by Shoaib KHAN; downloaded locally from Unsplash under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>
            <p><a className="font-semibold underline" href="https://unsplash.com/photos/a-body-of-water-surrounded-by-mountains-under-a-blue-sky-8vxXyJAY5Wg">Skardu lake</a> - Photo by Sakhi Saad; downloaded locally from Unsplash under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>
            <p><a className="font-semibold underline" href="https://unsplash.com/photos/a-grassy-field-with-mountains-in-the-background-fmOQpHKrKDc">Mahodand Lake / Swat valley</a> - Photo by Malik Muhammad Hamza Anjum; downloaded locally from Unsplash under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>`r`n            <p><a className="font-semibold underline" href="https://unsplash.com/photos/a-river-running-through-a-town-surrounded-by-mountains-q6SEOGPepak">Kalam river</a> - Photo by Jalal Ajmal; downloaded locally from Unsplash under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>
            <p><a className="font-semibold underline" href="https://unsplash.com/photos/a-ski-slope-with-people-skiing-down-it-IeX1NM58p7I">Malam Jabba ski resort</a> - Photo by Fiza Hamd; downloaded locally from Unsplash under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>
            <p><a className="font-semibold underline" href="https://unsplash.com/photos/kaaba-at-masjid-al-haram-in-mecca-ceNCWYqL8DY">Kaaba / Masjid al-Haram</a> - Photo by Sam Riz; downloaded locally from Unsplash under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>
            <p><a className="font-semibold underline" href="https://unsplash.com/photos/al-masjid-an-nabawi-dome-in-medina-c1QVYdg5_io">Masjid an-Nabawi, Madinah</a> - Photo by Vincent Marcini; downloaded locally from Unsplash under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>
            <p><a className="font-semibold underline" href="https://unsplash.com/photos/a-tall-building-with-a-clock-on-the-top-of-it-Z9c3e3yGztc">Makkah Clock Tower</a> - Photo by Haythem Gataa; downloaded locally from Unsplash under the <a className="underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a>.</p>
            <p>All listed files are served from Trexifly's local <code>/images/tours/</code> assets; visitor browsers do not hotlink these gallery images from Wikimedia Commons or Unsplash.</p>
            <p>Other destination, accommodation-category and activity photographs are sourced from <a className="font-semibold underline" href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash</a> under the Unsplash License, which permits commercial use without mandatory photographer attribution (subject to its restrictions).</p>
          </div>
        </details>
      </div>

      <div className="border-t border-gray-100 px-4 py-4 text-center text-xs text-gray-500">
        <p>© 2026 Trexifly. All rights reserved. We may earn a commission when you book through our partner links at no extra cost to you.</p>
        <p className="mt-1">Prices shown in {currency} may be indicative; confirm availability, taxes and final prices with the booking partner.</p>
      </div>
    </footer>
  )
}
