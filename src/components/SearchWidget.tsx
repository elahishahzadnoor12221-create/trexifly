import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode, type SetStateAction } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Icon, type IconName } from './Icons'
import { getAirportDisplayRegion, getIataLocationSuggestions, hasExactIataLocationMatch, isoIn, type SearchQuery, PLACES, type AirportRecord, type CityRecord, setAirportDirectory, setCityDirectory, resolveFlightLocationCode } from '../lib/data'
import { imgFallback } from '../lib/imageFallback'
import { FlightDatePicker } from './FlightDatePicker'
import { buildWhiteLabelSearchCode } from '../lib/whiteLabel'

type Tab = 'hotels' | 'flights' | 'cars' | 'tours' | 'transfers'
const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'hotels', label: 'Stays', icon: 'bed' },
  { id: 'flights', label: 'Flights', icon: 'plane' },
  { id: 'transfers', label: 'Airport Transfers', icon: 'car' },
]
function flightIataCode(value: string): string { return resolveFlightLocationCode(value) }
function isValidFlightAirport(value: string): boolean { return Boolean(resolveFlightLocationCode(value)) }
type MultiCityLegInput = { from: string; to: string; date: string }
function flightLocationLabel(codeOrName: string): string {
  const code = resolveFlightLocationCode(codeOrName)
  const place = PLACES.find(item => item.code === code)
  return place ? place.city + ' (' + place.code + ') - ' + (place.airport ? place.airport + ', ' : '') + place.country : codeOrName
}
function readMultiCityLegs(params: URLSearchParams): MultiCityLegInput[] {
  const raw = params.get('legs') ?? params.get('flightSegments')
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    const rows = Array.isArray(parsed) ? parsed : parsed && typeof parsed === 'object' && 'legs' in parsed && Array.isArray((parsed as { legs?: unknown }).legs) ? (parsed as { legs: unknown[] }).legs : []
    return rows.flatMap((item): MultiCityLegInput[] => {
      if (!item || typeof item !== 'object') return []
      const leg = item as Record<string, unknown>
      const from = String(leg.origin ?? leg.from ?? '').trim()
      const to = String(leg.destination ?? leg.to ?? '').trim()
      const date = String(leg.date ?? leg.departDate ?? leg.departureDate ?? '').trim()
      const originCode = resolveFlightLocationCode(from)
      const destinationCode = resolveFlightLocationCode(to)
      return originCode && destinationCode && originCode !== destinationCode && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? [{ from: flightLocationLabel(originCode), to: flightLocationLabel(destinationCode), date }]
        : []
    })
  } catch { return [] }
}
let locationOptionsCache: string[] | undefined
function getLocationOptions(): string[] {
  if (locationOptionsCache) return locationOptionsCache
  const CURATED_AIRPORTS = PLACES.filter((p) => p.code).map((p) => `${p.city} (${p.code}) - ${p.airport ? p.airport + ", " : ""}${p.country}`)
  const WORLD_DESTINATIONS = ["Dubai, United Arab Emirates","Abu Dhabi, United Arab Emirates","Doha, Qatar","Riyadh, Saudi Arabia","Jeddah, Saudi Arabia","Makkah, Saudi Arabia","Madinah, Saudi Arabia","Muscat, Oman","Istanbul, Türkiye","Antalya, Türkiye","London, United Kingdom","Manchester, United Kingdom","Paris, France","Nice, France","Amsterdam, Netherlands","Rome, Italy","Milan, Italy","Barcelona, Spain","Madrid, Spain","Zurich, Switzerland","Geneva, Switzerland","Berlin, Germany","Munich, Germany","Vienna, Austria","Prague, Czechia","Athens, Greece","New York, United States","Los Angeles, United States","San Francisco, United States","Miami, United States","Orlando, United States","Toronto, Canada","Vancouver, Canada","Montreal, Canada","Mexico City, Mexico","Cancun, Mexico","São Paulo, Brazil","Rio de Janeiro, Brazil","Buenos Aires, Argentina","Lahore, Pakistan","Islamabad, Pakistan","Karachi, Pakistan","Hunza Valley, Pakistan","Hunza, Pakistan","Swat, Pakistan","Kalam, Pakistan","Skardu, Pakistan","Bangkok, Thailand","Phuket, Thailand","Singapore","Kuala Lumpur, Malaysia","Bali, Indonesia","Jakarta, Indonesia","Hong Kong","Tokyo, Japan","Osaka, Japan","Seoul, South Korea","Shanghai, China","Beijing, China","Delhi, India","Mumbai, India","Goa, India","Colombo, Sri Lanka","Kathmandu, Nepal","Maldives","Sydney, Australia","Melbourne, Australia","Auckland, New Zealand","Cairo, Egypt","Cape Town, South Africa","Johannesburg, South Africa","Nairobi, Kenya","Marrakech, Morocco","Tbilisi, Georgia","Baku, Azerbaijan"]
  const GLOBAL_STAYS_DESTINATIONS = [
    'Dublin, Ireland','Cork, Ireland','Galway, Ireland','Belfast, Northern Ireland',
    'Edinburgh, Scotland','Glasgow, Scotland','Lisbon, Portugal','Porto, Portugal',
    'Copenhagen, Denmark','Stockholm, Sweden','Oslo, Norway','Helsinki, Finland',
    'Brussels, Belgium','Budapest, Hungary','Warsaw, Poland','Reykjavik, Iceland',
    'Perth, Australia','Brisbane, Australia','Adelaide, Australia','Canberra, Australia',
    'Christchurch, New Zealand','Wellington, New Zealand','Queenstown, New Zealand',
    'Nadi, Fiji','Papeete, French Polynesia','Apia, Samoa','Port Vila, Vanuatu','Suva, Fiji',
    'Honolulu, United States','Boston, United States','Chicago, United States','Seattle, United States',
    'Washington, United States','Calgary, Canada','Ottawa, Canada','Quebec City, Canada',
    'Peshawar, Pakistan','Quetta, Pakistan','Multan, Pakistan','Faisalabad, Pakistan','Gilgit, Pakistan','Chitral, Pakistan'
  ]
  const WORLD_LANDMARKS = [
    'Burj Khalifa, Downtown Dubai, United Arab Emirates','Atlantis The Palm, Palm Jumeirah, Dubai, United Arab Emirates','Burj Al Arab, Jumeirah, Dubai, United Arab Emirates','Dubai Mall, Downtown Dubai, United Arab Emirates','Downtown Dubai, United Arab Emirates','Dubai Marina, United Arab Emirates','Palm Jumeirah, Dubai, United Arab Emirates','Deira, Dubai, United Arab Emirates',
    'Makkah Clock Royal Tower, Makkah, Saudi Arabia','Makkah Clock Tower, Makkah, Saudi Arabia','Pullman Zamzam Makkah, Makkah, Saudi Arabia','Haram Hotels, Makkah, Saudi Arabia','Anwar Al Madinah Movenpick, Madinah, Saudi Arabia','Madinah Haram Area, Madinah, Saudi Arabia','Jeddah Corniche, Jeddah, Saudi Arabia','King Abdulaziz International Airport, Jeddah, Saudi Arabia','Riyadh, Saudi Arabia',
    'Pearl Continental Lahore, Lahore, Pakistan','Serena Hotel Islamabad, Islamabad, Pakistan','Marriott Karachi, Karachi, Pakistan','Gulberg, Lahore, Pakistan','F-7, Islamabad, Pakistan','Clifton, Karachi, Pakistan',
    'Taksim Square, Istanbul, Turkey','Central London, United Kingdom','Heathrow Airport, London, United Kingdom','Hunza Valley, Pakistan','Skardu, Pakistan','Swat Valley, Pakistan','Kalam, Swat, Pakistan','Cappadocia, Turkey'
  ]
  locationOptionsCache = [...new Set([...CURATED_AIRPORTS.map(a => a.replace(/ \([A-Z]{3}\)/, ' Airport')), ...WORLD_DESTINATIONS, ...GLOBAL_STAYS_DESTINATIONS, ...WORLD_LANDMARKS])]
  return locationOptionsCache
}
const field = 'min-w-0 w-full border-0 bg-transparent px-3 py-3 text-sm text-[var(--text-dark)] outline-none placeholder:text-slate-500 dark:text-white'
const label = 'mb-1 block text-[11px] font-semibold text-slate-500'
const cell = 'min-w-0 flex-1 border-b border-slate-200 px-2 py-1 sm:border-b-0 sm:border-r last:border-0'
const todayIsoDate = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
const nextIsoDate = (value: string) => { if (!isRealIsoDate(value)) return todayIsoDate(); const [year, month, day] = value.split('-').map(Number); const date = new Date(year, month - 1, day + 1); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
const isRealIsoDate = (value: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const [year, month, day] = value.split('-').map(Number); const date = new Date(year, month - 1, day); return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day }

function SelectField({ title, value, onChange, options, wide = false }: { title: string; value: string; onChange: (value: string) => void; options: string[]; wide?: boolean }) {
  return <label data-search-field={title} className={cell + (wide ? ' sm:min-w-[250px] sm:flex-[1.7]' : title === 'Trip type' ? ' sm:min-w-[174px] sm:flex-[0.9] lg:min-w-[174px] lg:flex-[0_0_174px]' : title === 'Luggage' ? ' sm:min-w-[105px]' : '')}><span className={label}>{title}</span><select className={field + (title === 'Trip type' ? ' min-w-[132px] max-w-[162px]' : title === 'Luggage' ? ' leading-normal' : '')} value={value} onChange={e => onChange(e.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select></label>
}
function TextField({ title, value, onChange, placeholder, type = 'text', min }: { title: string; value: string; onChange: (value: string) => void; placeholder: string; type?: string; min?: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const openDatePicker = () => {
    const input = inputRef.current
    if (!input) return
    if (typeof input.showPicker === 'function') input.showPicker()
    else { input.focus(); input.click() }
  }
  return <label data-search-field={title} className={cell + (type === 'date' ? ' sm:min-w-[156px]' : '')}><span className={label}>{title}</span><span className={type === 'date' ? 'relative block min-w-0' : 'block min-w-0'}><input ref={inputRef} className={field + (type === 'date' ? ' pr-10' : '')} type={type} min={min} value={value} placeholder={placeholder} autoComplete="off" onChange={e => onChange(e.target.value)} />{type === 'date' && <button type="button" aria-label={`Open ${title} calendar`} onClick={openDatePicker} className="trexifly-date-icon absolute right-2 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-transparent"><Icon name="calendar" className="size-5" /></button>}</span></label>
}
let transferTimeOptionsCache: { value: string; label: string }[] | undefined
function getTransferTimeOptions() {
  if (transferTimeOptionsCache) return transferTimeOptionsCache
  transferTimeOptionsCache = Array.from({ length: 48 }, (_, index) => {
  const hour = Math.floor(index / 2)
  const minute = index % 2 === 0 ? '00' : '30'
  const displayHour = hour % 12 || 12
  const period = hour < 12 ? 'AM' : 'PM'
  return { value: `${String(hour).padStart(2, '0')}:${minute}`, label: `${displayHour}:${minute} ${period}` }
  })
  return transferTimeOptionsCache
}
function TransferTimeField({ value, onChange, title = 'Pick-up time' }: { value: string; onChange: (value: string) => void; title?: string }) {
  const options = getTransferTimeOptions()
  return <label data-search-field={title} className={cell + ' relative sm:min-w-[125px]'}>
    <span className={label}>{title}</span>
    <div className="relative min-w-0">
      <select className={field + ' appearance-none pr-7'} value={value} onChange={event => onChange(event.target.value)}>
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <Icon name="chevronDown" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-500 dark:text-slate-300" />
    </div>
  </label>
}

type AirportCitySelection = { kind: 'Airport' | 'City'; code: string; city: string; country: string; countryCode: string; latitude: number | null; longitude: number | null }
function LocationField({ fieldId, title, value, onChange, placeholder, options = [], countryCode, airportLookup = false, airportDirectoryReady = false, airportRecords = [], cityRecords = [], onSelectLocation, onDirectoryRequest }: { fieldId: string; title: string; value: string; onChange: (value: string) => void; placeholder: string; options?: string[]; countryCode?: string; airportLookup?: boolean; airportDirectoryReady?: boolean; airportRecords?: AirportRecord[]; cityRecords?: CityRecord[]; onSelectLocation?: (location: AirportCitySelection) => void; onDirectoryRequest?: () => void }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const [remote, setRemote] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const selectedStructuredValueRef = useRef('')
  const hasUserEditedRef = useRef(false)
  const initialFlightValueRef = useRef(value)
  const isFlightField = fieldId === 'flight-from' || fieldId === 'flight-to'
  const exactIataMatch = airportLookup && airportDirectoryReady && hasExactIataLocationMatch(value)
  const iataSuggestions = airportLookup && airportDirectoryReady ? getIataLocationSuggestions(value) : []
  const resolveAirportCitySelection = (item: string): AirportCitySelection | null => {
    const code = item.match(/\(([A-Z]{3})\)/)?.[1]
    if (!code) return null
    const airport = airportRecords.find(record => record.code === code)
    if (airport) return { kind: 'Airport', code: airport.code, city: airport.city, country: airport.country, countryCode: airport.countryCode, latitude: airport.latitude, longitude: airport.longitude }
    const city = cityRecords.find(record => record.code === code)
    if (city) return { kind: 'City', code: city.code, city: city.name, country: city.country, countryCode: city.countryCode, latitude: city.latitude, longitude: city.longitude }
    return null
  }
  const selectSuggestion = (item: string) => {
    const structured = resolveAirportCitySelection(item)
    selectedStructuredValueRef.current = isFlightField ? item : structured ? item : ''
    if (isFlightField) hasUserEditedRef.current = true
    onChange(item)
    if (structured) onSelectLocation?.(structured)
    setOpen(false)
  }
  useEffect(() => { const onOpen=(e:Event)=>setOpen((e as CustomEvent<string>).detail===fieldId); const outside=(e:PointerEvent)=>{if(!rootRef.current?.contains(e.target as Node))setOpen(false)}; const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)}; window.addEventListener('trexifly:location-open',onOpen); document.addEventListener('pointerdown',outside); document.addEventListener('keydown',esc); return ()=>{window.removeEventListener('trexifly:location-open',onOpen);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc)} },[fieldId])
  const local = useMemo(() => {
    const curated:Record<string,string[]> = {
      ae:['Dubai, United Arab Emirates','Abu Dhabi, United Arab Emirates','Sharjah, United Arab Emirates','Dubai Mall, Downtown Dubai, United Arab Emirates','Burj Khalifa, Downtown Dubai, United Arab Emirates','Atlantis The Palm, Palm Jumeirah, Dubai, United Arab Emirates'],
      pk:['Lahore, Pakistan','Islamabad, Pakistan','Karachi, Pakistan','Peshawar, Pakistan','Quetta, Pakistan','Multan, Pakistan','Skardu, Pakistan','Pearl Continental Lahore, Lahore, Pakistan','Serena Hotel Islamabad, Islamabad, Pakistan','Marriott Karachi, Karachi, Pakistan'],
      sa:['Jeddah, Saudi Arabia','Madinah, Saudi Arabia','Makkah, Saudi Arabia','Riyadh, Saudi Arabia','Makkah Clock Royal Tower, Makkah, Saudi Arabia','Pullman Zamzam Makkah, Makkah, Saudi Arabia','Anwar Al Madinah Mövenpick, Madinah, Saudi Arabia'],
      gb:['London, United Kingdom','Manchester, United Kingdom','Heathrow Airport, London, United Kingdom','Central London, United Kingdom'],
      tr:['Istanbul, Türkiye','Antalya, Türkiye','Ankara, Türkiye','Sabiha Gökçen Airport, Istanbul, Türkiye','Taksim Square, Istanbul, Türkiye']
    }
    const countryNames:Record<string,RegExp>={ae:/United Arab Emirates/i,pk:/Pakistan/i,sa:/Saudi Arabia/i,gb:/United Kingdom/i,tr:/Türkiye|Turkey/i}
    const source=countryCode?[...options.filter(item=>countryNames[countryCode]?.test(item)),...(curated[countryCode]??[])]:options
    return [...new Set(source)].filter(item=>item.toLowerCase().includes(value.trim().toLowerCase())).slice(0,18)
  }, [options, value, countryCode])
  useEffect(() => {
    const term=value.trim()
    if (isFlightField && !hasUserEditedRef.current && term === initialFlightValueRef.current.trim()) { setRemote([]); setLoading(false); return }
    if(term.length<2){setRemote([]);setLoading(false);return}
    const selectedCode = term.match(/\(([A-Z]{3})\)/)?.[1]
    const isSelectedDirectorySuggestion = Boolean(onSelectLocation && airportLookup && airportDirectoryReady && selectedCode && getIataLocationSuggestions(selectedCode).includes(term))
    if(selectedStructuredValueRef.current === term || isSelectedDirectorySuggestion || (airportLookup && airportDirectoryReady && hasExactIataLocationMatch(term))){setRemote([]);setLoading(false);return}
    const controller=new AbortController()
    const timer=window.setTimeout(async()=>{
      setLoading(true)
      const formatPhoton=(items:Array<{properties?:Record<string,string>}>)=>items.map(item=>{
        const a=item.properties??{}
        const name=a.name??a.street??a.locality??a.city
        const city=a.city??a.district??a.county??a.state
        return [name,city,a.country].filter((v,i,arr)=>v&&arr.indexOf(v)===i).join(', ')
      }).filter(Boolean)
      const formatNominatim=(items:Array<{name?:string;display_name?:string;address?:Record<string,string>}>)=>items.map(item=>{
        const a=item.address??{}
        return [item.name??a.amenity??a.tourism??a.road??a.suburb,a.city??a.town??a.village??a.city_district??a.county??a.state,a.country].filter((v,i,arr)=>v&&arr.indexOf(v)===i).join(', ') || item.display_name || ''
      }).filter(Boolean)
      try{
        const primary=await fetch('https://photon.komoot.io/api/?q='+encodeURIComponent(term)+'&limit=12&lang=en',{signal:controller.signal})
        if(!primary.ok)throw new Error('Primary geocoder unavailable')
        const data=await primary.json() as {features?:Array<{properties?:Record<string,string>}>}
        let results=formatPhoton(data.features??[])
        if(!results.length)throw new Error('No primary geocoding results')
        setRemote(results)
      }catch(error){
        if(controller.signal.aborted)return
        try{
          const fallback=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=10&q='+encodeURIComponent(term),{signal:controller.signal})
          if(!fallback.ok)throw new Error('Fallback geocoder unavailable')
          const data=await fallback.json() as Array<{name?:string;display_name?:string;address?:Record<string,string>}>
          setRemote(formatNominatim(data))
        }catch(fallbackError){if(!controller.signal.aborted)setRemote([])}
      }finally{if(!controller.signal.aborted)setLoading(false)}
    },300)
    return ()=>{window.clearTimeout(timer);controller.abort()}
  },[value, airportLookup, airportDirectoryReady, onSelectLocation, isFlightField])
  const suggestions = [...new Set([...iataSuggestions, ...(exactIataMatch ? [] : local), ...(exactIataMatch ? [] : remote)])].slice(0,20)
  return <div data-search-field={title} ref={rootRef} className={cell + ' relative min-w-0' + (fieldId === 'flight-from' || fieldId === 'flight-to' ? ' sm:min-w-[160px] sm:flex-[1.1] lg:min-w-[135px] lg:flex-[1_1_145px]' : '')}><label className="block"><span className={label}>{title}</span><div className="flex min-w-0 items-center gap-1"><input className={field + ' min-w-0 flex-1'} role="combobox" aria-expanded={open} aria-autocomplete="list" aria-controls={fieldId+'-options'} value={value} placeholder={placeholder} autoComplete="off" onFocus={() => { if (airportLookup) onDirectoryRequest?.(); window.dispatchEvent(new CustomEvent('trexifly:location-open',{detail:fieldId})) }} onChange={e => {selectedStructuredValueRef.current='';if(isFlightField)hasUserEditedRef.current=true;onChange(e.target.value);window.dispatchEvent(new CustomEvent('trexifly:location-open',{detail:fieldId}))}} onKeyDown={e => {if(e.key==='Enter'&&suggestions[0]&&open){e.preventDefault();selectSuggestion(suggestions[0])}}} /></div></label>
    {open && (suggestions.length > 0 || loading || value.trim().length >= 2) && <div role="listbox" id={fieldId+'-options'} className="trexifly-location-suggestions absolute left-0 top-full z-[999] mt-1 max-h-64 min-w-[290px] w-max max-w-[min(90vw,480px)] overflow-y-auto rounded-xl border border-[var(--primary-green)]/20 bg-white p-1.5 text-[#0f172a] shadow-[0_14px_35px_rgba(30,20,10,.18)]">
      {suggestions.map((item) => { const structured = onSelectLocation ? resolveAirportCitySelection(item) : null; return <button type="button" role="option" aria-selected={item === value} key={item} onMouseDown={e => e.preventDefault()} onClick={() => selectSuggestion(item)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-slate-800 hover:bg-[var(--bg-mint)]"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[var(--bg-mint)] text-[var(--primary-green)]"><Icon name="mapPin" className="size-4"/></span><span className="min-w-0 flex-1 whitespace-normal break-words leading-5">{item}</span>{structured && <span className="shrink-0 rounded-md bg-[var(--bg-mint)] px-2 py-1 text-[10px] font-bold text-[var(--primary-green)]">{structured.kind}</span>}</button>})}
      {loading && <p className="px-3 py-2 text-xs text-slate-500">Searching worldwide locations…</p>}{!loading && suggestions.length === 0 && value.trim().length >= 2 && <p className="px-3 py-3 text-xs text-slate-500">No geocoding match yet. You can still use the entered location.</p>}
      <p className="border-t border-slate-100 px-3 py-2 text-[10px] leading-4 text-slate-500">Worldwide address suggestions &middot; OpenStreetMap contributors &middot; <a href="https://operations.osmfoundation.org/policies/nominatim/" target="_blank" rel="noreferrer" className="underline">Usage policy</a></p>
    </div>}
  </div>
}
function Check({ children }: { children: ReactNode }) { return <label className="inline-flex items-center gap-2 text-xs text-slate-700">{children}</label> }

export function SearchWidget({ initial, compact = false, hideCategoryTabs = false }: { initial?: Partial<SearchQuery>; compact?: boolean; hideCategoryTabs?: boolean }) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [searching, setSearching] = useState(false)
  const [flightLocations, setFlightLocations] = useState<string[]>(() => [...PLACES.filter((p) => p.code).map((p) => `${p.city} (${p.code}) - ${p.airport ? p.airport + ', ' : ''}${p.country}`), 'Hunza, Pakistan', 'Swat, Pakistan'])
  const [airportDirectoryRecords, setAirportDirectoryRecords] = useState<AirportRecord[]>([])
  const [cityDirectoryRecords, setCityDirectoryRecords] = useState<CityRecord[]>([])
  const airportDirectoryPromiseRef = useRef<Promise<boolean> | null>(null)
  const cityDirectoryPromiseRef = useRef<Promise<void> | null>(null)
  const loadAirportCityDirectories = () => {
    if (!airportDirectoryPromiseRef.current) {
      airportDirectoryPromiseRef.current = fetch('/data/airport-directory-all.json')
        .then(response => { if (!response.ok) throw new Error('Airport directory unavailable'); return response.json() as Promise<{ airports: AirportRecord[] }> })
        .then(data => {
          if (!Array.isArray(data.airports)) throw new Error('Airport directory data is invalid')
          setAirportDirectory(data.airports)
          setAirportDirectoryRecords(data.airports)
          setFlightLocations([...data.airports.map(airport => airport.city + ' (' + airport.code + ') - ' + airport.name + ', ' + getAirportDisplayRegion(airport) + (airport.flightable ? '' : ' ? no scheduled service')), 'Hunza, Pakistan', 'Swat, Pakistan'])
          return true
        })
        .catch(() => {
          airportDirectoryPromiseRef.current = null
          return false
        })
    }
    void airportDirectoryPromiseRef.current.then(loaded => {
      if (!loaded || cityDirectoryPromiseRef.current) return
      cityDirectoryPromiseRef.current = fetch('/data/city-directory.json')
        .then(response => { if (!response.ok) throw new Error('City directory unavailable'); return response.json() as Promise<{ cities: CityRecord[] }> })
        .then(cityData => {
          if (!Array.isArray(cityData.cities)) throw new Error('City directory data is invalid')
          setCityDirectory(cityData.cities)
          setCityDirectoryRecords(cityData.cities)
        })
        .catch(() => { cityDirectoryPromiseRef.current = null })
    })
  }
  const [flightValidationError, setFlightValidationError] = useState('')
  const [dateValidationError, setDateValidationError] = useState('')
  const multiCityUrlMode = params.get('trip')?.toLowerCase() === 'multi-city' || params.get('tripType')?.toLowerCase() === 'multi-city'
  const urlMultiCityLegs = readMultiCityLegs(params)
  const fromUrl = params.get('tab')
  const validTab = TABS.some(t => t.id === fromUrl) ? fromUrl as Tab : undefined
  const [tab, setTab] = useState<Tab>(params.get('type') === 'transfers' || params.get('service') === 'airport-transfer' ? 'transfers' : initial?.type === 'hotels' ? 'hotels' : initial?.type === 'flights' ? 'flights' : initial?.type === 'cars' ? 'cars' : initial?.type === 'tours' ? 'tours' : validTab ?? 'hotels')
  useEffect(() => { if (validTab) setTab(validTab) }, [validTab])
  const locationOptions = useMemo(() => tab === 'flights' ? [] : getLocationOptions(), [tab])
  type NonFlightSearchState = {
    destination: string
    selectedStayLocation: AirportCitySelection | null
    roomCount: number
    pickup: string
    dropoff: string
    pickupTime: string
    dropTime: string
    transferType: string
    passengers: string
    activityDate: string
    carDifferent: boolean
    workTrip: boolean
    entireHome: boolean
    driverAgeValue: string
    luggage: string
  }
  const createNonFlightSearchState = (): NonFlightSearchState => ({
    destination: initial?.to ?? 'Dubai',
    selectedStayLocation: null,
    roomCount: initial?.rooms ?? 1,
    pickup: initial?.from ?? 'Dubai International Airport',
    dropoff: initial?.to ?? 'Dubai International Airport',
    pickupTime: params.get('pickupTime') ?? '10:00',
    dropTime: params.get('dropTime') ?? '10:00',
    transferType: 'One-way',
    passengers: String(Math.min(6, Math.max(1, Number(params.get('passengers') ?? 2) || 2))) + ' passengers',
    activityDate: initial?.out ?? params.get('out') ?? '',
    carDifferent: Boolean(initial?.from && initial?.to && initial.from !== initial.to),
    workTrip: false,
    entireHome: false,
    driverAgeValue: params.get('driverAge') ?? '35',
    luggage: '2 bags',
  })
  const [nonFlightState, setNonFlightState] = useState<NonFlightSearchState | null>(() => tab === 'flights' ? null : createNonFlightSearchState())
  useEffect(() => {
    if (tab !== 'flights') setNonFlightState(current => current ?? createNonFlightSearchState())
  }, [tab])
  const updateNonFlightState = <K extends keyof NonFlightSearchState,>(key: K, update: SetStateAction<NonFlightSearchState[K]>) => {
    setNonFlightState(current => {
      const state = current ?? createNonFlightSearchState()
      const nextValue = typeof update === 'function'
        ? (update as (previous: NonFlightSearchState[K]) => NonFlightSearchState[K])(state[key])
        : update
      return { ...state, [key]: nextValue }
    })
  }
  const destination = nonFlightState?.destination ?? (initial?.to ?? 'Dubai')
  const setDestination = (value: SetStateAction<string>) => updateNonFlightState('destination', value)
  const selectedStayLocation = nonFlightState?.selectedStayLocation ?? null
  const setSelectedStayLocation = (value: SetStateAction<AirportCitySelection | null>) => updateNonFlightState('selectedStayLocation', value)
  const roomCount = nonFlightState?.roomCount ?? (initial?.rooms ?? 1)
  const setRoomCount = (value: SetStateAction<number>) => updateNonFlightState('roomCount', value)
  const pickup = nonFlightState?.pickup ?? (initial?.from ?? 'Dubai International Airport')
  const setPickup = (value: SetStateAction<string>) => updateNonFlightState('pickup', value)
  const dropoff = nonFlightState?.dropoff ?? (initial?.to ?? 'Dubai International Airport')
  const setDropoff = (value: SetStateAction<string>) => updateNonFlightState('dropoff', value)
  const pickupTime = nonFlightState?.pickupTime ?? (params.get('pickupTime') ?? '10:00')
  const setPickupTime = (value: SetStateAction<string>) => updateNonFlightState('pickupTime', value)
  const dropTime = nonFlightState?.dropTime ?? (params.get('dropTime') ?? '10:00')
  const setDropTime = (value: SetStateAction<string>) => updateNonFlightState('dropTime', value)
  const transferType = nonFlightState?.transferType ?? 'One-way'
  const setTransferType = (value: SetStateAction<string>) => updateNonFlightState('transferType', value)
  const passengers = nonFlightState?.passengers ?? (String(Math.min(6, Math.max(1, Number(params.get('passengers') ?? 2) || 2))) + ' passengers')
  const setPassengers = (value: SetStateAction<string>) => updateNonFlightState('passengers', value)
  const activityDate = nonFlightState?.activityDate ?? (initial?.out ?? params.get('out') ?? '')
  const setActivityDate = (value: SetStateAction<string>) => updateNonFlightState('activityDate', value)
  const carDifferent = nonFlightState?.carDifferent ?? Boolean(initial?.from && initial?.to && initial.from !== initial.to)
  const setCarDifferent = (value: SetStateAction<boolean>) => updateNonFlightState('carDifferent', value)
  const workTrip = nonFlightState?.workTrip ?? false
  const setWorkTrip = (value: SetStateAction<boolean>) => updateNonFlightState('workTrip', value)
  const entireHome = nonFlightState?.entireHome ?? false
  const setEntireHome = (value: SetStateAction<boolean>) => updateNonFlightState('entireHome', value)
  const driverAgeValue = nonFlightState?.driverAgeValue ?? (params.get('driverAge') ?? '35')
  const setDriverAgeValue = (value: SetStateAction<string>) => updateNonFlightState('driverAgeValue', value)
  const luggage = nonFlightState?.luggage ?? '2 bags'
  const setLuggage = (value: SetStateAction<string>) => updateNonFlightState('luggage', value)
  const [from, setFrom] = useState(initial?.from ?? 'Lahore (LHE)')
  const [to, setTo] = useState(initial?.to ?? 'Dubai (DXB)')
  const tabRef = useRef<Tab>(tab)
  tabRef.current = tab
  const [highlight, setHighlight] = useState(false)
  const highlightTimer = useRef<number | undefined>(undefined)
  useEffect(() => {
    const onDestination = (event: Event) => {
      const detail = (event as CustomEvent<{ destination?: string; flight?: string }>).detail
      if (!detail?.destination) return
      setDestination(detail.destination)
      setTo(detail.flight ?? detail.destination)
      const current = tabRef.current
      if (current === 'transfers') setDropoff(detail.destination)
      if (current === 'cars') setPickup(detail.destination)
      setHighlight(true)
      window.clearTimeout(highlightTimer.current)
      highlightTimer.current = window.setTimeout(() => setHighlight(false), 2600)
    }
    window.addEventListener('trexifly:select-destination', onDestination)
    return () => {
      window.removeEventListener('trexifly:select-destination', onDestination)
      window.clearTimeout(highlightTimer.current)
    }
  }, [])
  const [depart, setDepart] = useState(initial?.out ?? isoIn(21))
  const [back, setBack] = useState(initial?.back ?? isoIn(28))
  const [trip, setTrip] = useState<string>(() => multiCityUrlMode ? 'Multi-city' : initial?.back && initial.back === initial.out ? 'One-way' : 'Round-trip')
  const [multiLegs, setMultiLegs] = useState<MultiCityLegInput[]>(() => urlMultiCityLegs.length >= 2 ? urlMultiCityLegs : [{ from: 'Lahore (LHE)', to: 'Jeddah (JED)', date: isoIn(21) }, { from: 'Madinah (MED)', to: 'Lahore (LHE)', date: isoIn(28) }])
  const [adults, setAdults] = useState(initial?.adults ?? 2)
  const [children, setChildren] = useState(initial?.children ?? 0)
  const [infants, setInfants] = useState(() => Math.min(9, Math.max(0, Number(typeof window === 'undefined' ? 0 : new URLSearchParams(window.location.search).get('infants') ?? 0) || 0)))
  const [childAges, setChildAges] = useState<number[]>(() => Array.from({ length: initial?.children ?? 0 }, (_, index) => Math.min(12, Math.max(2, initial?.childAges?.[index] ?? 2))))
  const [guestOpen, setGuestOpen] = useState(false)
  const guestSelectorRef = useRef<HTMLDivElement>(null)
  useEffect(() => { setGuestOpen(false) }, [tab])
  useEffect(() => {
    if (!guestOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!guestSelectorRef.current?.contains(event.target as Node)) setGuestOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setGuestOpen(false) }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => { document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onKeyDown) }
  }, [guestOpen])
  const [cabinClass, setCabinClass] = useState(() => {
    const cabin = params.get('cabin') ?? initial?.pax ?? 'Economy'
    return /business/i.test(cabin) ? 'Business' : /first/i.test(cabin) ? 'First Class' : /premium|comfort/i.test(cabin) ? 'Premium Economy' : 'Economy'
  })
  const sameTransferLocations = pickup.trim().replace(/\s+/g, ' ').toLocaleLowerCase() === dropoff.trim().replace(/\s+/g, ' ').toLocaleLowerCase() && pickup.trim().length > 0

  const copy = useMemo(() => ({
    hotels: ['Find your next stay', 'Search deals on hotels, homes, and much more...'],
    flights: ['Search hundreds of flight sites at once.', 'Compare routes, schedules and booking options in one place.'],
    cars: ['Car rentals for any kind of trip', 'Great cars at great prices from the biggest rental companies'],
    tours: ['Attractions, activities, and experiences', 'Discover new activities and experiences to match your interests and travel style'],
    transfers: ['Compare airport transfer options', 'Choose a route and continue to a partner to confirm available vehicles, terms and final pricing'],
  } as Record<Tab, string[]>)[tab], [tab])

  const guestSelector = (showRooms: boolean, showCabin: boolean) => (
    <div ref={guestSelectorRef} data-search-field="Travellers" className={cell + ' trexifly-guest-selector relative z-[60] min-w-[205px] flex-[1.15] lg:min-w-[230px] lg:w-[230px] lg:flex-[0_0_230px]'}>
      <span className={label}>Travellers{showRooms ? ' & rooms' : ''}</span>
      <button type="button" aria-expanded={guestOpen} aria-label="Choose passengers, child ages, rooms and cabin class" onClick={() => setGuestOpen(open => !open)} className="trexifly-guest-toggle relative h-14 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 pr-8 text-left text-sm font-semibold text-slate-800 hover:border-[var(--primary-green)]">
        <span className="block min-w-0 whitespace-nowrap text-[13px] leading-5 text-gray-900 dark:text-white">{adults} {adults === 1 ? 'Adult' : 'Adults'}{children > 0 ? ' \u00b7 ' + children + (children === 1 ? ' Child' : ' Children') : ''}{showCabin && infants > 0 ? ' \u00b7 ' + infants + (infants === 1 ? ' Infant' : ' Infants') : ''}{showRooms ? ' \u00b7 ' + roomCount + (roomCount === 1 ? ' Room' : ' Rooms') : ''}{showCabin ? ' \u00b7 ' + cabinClass : ''}</span>
        <Icon name="chevronDown" className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-500 dark:text-slate-300" />
      </button>
      {guestOpen && <div className="trexifly-guest-menu absolute left-0 top-full z-[100] mt-2 w-[min(90vw,360px)] rounded-2xl border border-[var(--primary-green)]/20 bg-white p-4 text-[var(--text-dark)] shadow-[0_18px_45px_rgba(15,23,42,.2)] [html[data-theme=dark]_&]:!border-[#24382F] [html[data-theme=dark]_&]:!bg-[#142520] [html[data-theme=dark]_&]:!text-[#E8F0EC]">
        <div className="flex items-center justify-between border-b border-slate-100 py-3">
          <div><p className="text-sm font-bold text-slate-800 [html[data-theme=dark]_&]:!text-[#E8F0EC]">Adults</p><p className="text-xs text-slate-500 [html[data-theme=dark]_&]:!text-[#A9BDB4]">Ages 18 or above</p></div>
          <div className="flex items-center gap-3"><button type="button" aria-label="Remove adult" disabled={adults <= 1} onClick={() => setAdults(value => Math.max(1, value - 1))} className="grid size-8 place-items-center rounded-full border border-gray-300 bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-100 disabled:text-slate-500 [html[data-theme=dark]_&]:!border-[#52645D] [html[data-theme=dark]_&]:!bg-[#24382F] [html[data-theme=dark]_&]:!text-[#E8F0EC] dark:text-white dark:hover:bg-[#30483E] dark:disabled:border-[#52645D] [html[data-theme=dark]_&]:disabled:!bg-[#24382F] [html[data-theme=dark]_&]:disabled:!text-[#A9BDB4]"><Icon name="minus" className="size-4" /></button><span className="w-4 text-center text-sm font-semibold text-gray-900 [html[data-theme=dark]_&]:!text-[#E8F0EC]">{adults}</span><button type="button" aria-label="Add adult" disabled={adults >= (showCabin ? 9 : 5)} onClick={() => setAdults(value => Math.min(showCabin ? 9 : 5, value + 1))} className="grid size-8 place-items-center rounded-full border border-gray-300 bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-100 disabled:text-slate-500 [html[data-theme=dark]_&]:!border-[#52645D] [html[data-theme=dark]_&]:!bg-[#24382F] [html[data-theme=dark]_&]:!text-[#E8F0EC] dark:text-white dark:hover:bg-[#30483E] dark:disabled:border-[#52645D] [html[data-theme=dark]_&]:disabled:!bg-[#24382F] [html[data-theme=dark]_&]:disabled:!text-[#A9BDB4]">+</button></div>
        </div>
        <div className="flex items-center justify-between border-b border-slate-100 py-3">
          <div><p className="text-sm font-bold text-slate-800 [html[data-theme=dark]_&]:!text-[#E8F0EC]">Children</p><p className="text-xs text-slate-500 [html[data-theme=dark]_&]:!text-[#A9BDB4]">Ages 2 to 12</p></div>
          <div className="flex items-center gap-3"><button type="button" aria-label="Remove child" disabled={children <= 0} onClick={() => { const count=Math.max(0,children-1); setChildren(count); setChildAges(ages=>ages.slice(0,count)) }} className="grid size-8 place-items-center rounded-full border border-gray-300 bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-100 disabled:text-slate-500 [html[data-theme=dark]_&]:!border-[#52645D] [html[data-theme=dark]_&]:!bg-[#24382F] [html[data-theme=dark]_&]:!text-[#E8F0EC] dark:text-white dark:hover:bg-[#30483E] dark:disabled:border-[#52645D] [html[data-theme=dark]_&]:disabled:!bg-[#24382F] [html[data-theme=dark]_&]:disabled:!text-[#A9BDB4]"><Icon name="minus" className="size-4" /></button><span className="w-4 text-center text-sm font-semibold text-gray-900 [html[data-theme=dark]_&]:!text-[#E8F0EC]">{children}</span><button type="button" aria-label="Add child" disabled={children >= (showCabin ? 9 : 5)} onClick={() => { setChildren(count=>Math.min(showCabin ? 9 : 5,count+1)); setChildAges(ages=>ages.length<(showCabin ? 9 : 5)?[...ages,2]:ages) }} className="grid size-8 place-items-center rounded-full border border-gray-300 bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-100 disabled:text-slate-500 [html[data-theme=dark]_&]:!border-[#52645D] [html[data-theme=dark]_&]:!bg-[#24382F] [html[data-theme=dark]_&]:!text-[#E8F0EC] dark:text-white dark:hover:bg-[#30483E] dark:disabled:border-[#52645D] [html[data-theme=dark]_&]:disabled:!bg-[#24382F] [html[data-theme=dark]_&]:disabled:!text-[#A9BDB4]">+</button></div>
        </div>
        {children > 0 && <div className="space-y-2 border-b border-slate-100 py-3">{Array.from({length:children},(_,index)=><label key={index} className="flex items-center justify-between gap-3 text-sm"><span className="font-medium text-slate-700">Child {index+1} age</span><select aria-label={'Child '+(index+1)+' age'} value={String(childAges[index]??2)} onChange={event=>setChildAges(ages=>Array.from({length:children},(_,i)=>i===index?Number(event.target.value):(ages[i]??2)))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white">{Array.from({length:11},(_,i)=>i+2).map(age=><option key={age} value={age}>{age} years</option>)}</select></label>)}</div>}
        {showCabin && <div className="flex items-center justify-between border-b border-slate-100 py-3"><div><p className="text-sm font-bold text-slate-800 [html[data-theme=dark]_&]:!text-[#E8F0EC]">Infants</p><p className="text-xs text-slate-500 [html[data-theme=dark]_&]:!text-[#A9BDB4]">Under 2 years</p></div><div className="flex items-center gap-3"><button type="button" aria-label="Remove infant" disabled={infants<=0} onClick={() => setInfants(value=>Math.max(0,value-1))} className="grid size-8 place-items-center rounded-full border border-gray-300 bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-100 disabled:text-slate-500 [html[data-theme=dark]_&]:!border-[#52645D] [html[data-theme=dark]_&]:!bg-[#24382F] [html[data-theme=dark]_&]:!text-[#E8F0EC] dark:text-white dark:hover:bg-[#30483E] dark:disabled:border-[#52645D] [html[data-theme=dark]_&]:disabled:!bg-[#24382F] [html[data-theme=dark]_&]:disabled:!text-[#A9BDB4]"><Icon name="minus" className="size-4" /></button><span className="w-4 text-center text-sm font-semibold text-gray-900 [html[data-theme=dark]_&]:!text-[#E8F0EC]">{infants}</span><button type="button" aria-label="Add infant" disabled={infants>=9} onClick={() => setInfants(value=>Math.min(9,value+1))} className="grid size-8 place-items-center rounded-full border border-gray-300 bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-100 disabled:text-slate-500 [html[data-theme=dark]_&]:!border-[#52645D] [html[data-theme=dark]_&]:!bg-[#24382F] [html[data-theme=dark]_&]:!text-[#E8F0EC] dark:text-white dark:hover:bg-[#30483E] dark:disabled:border-[#52645D] [html[data-theme=dark]_&]:disabled:!bg-[#24382F] [html[data-theme=dark]_&]:disabled:!text-[#A9BDB4]">+</button></div></div>}
        {showRooms && <div className="flex items-center justify-between border-b border-slate-100 py-3"><p className="text-sm font-bold text-slate-800 [html[data-theme=dark]_&]:!text-[#E8F0EC]">Rooms</p><div className="flex items-center gap-3"><button type="button" aria-label="Remove room" disabled={roomCount<=1} onClick={()=>setRoomCount(value=>Math.max(1,value-1))} className="grid size-8 place-items-center rounded-full border border-gray-300 bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-100 disabled:text-slate-500 [html[data-theme=dark]_&]:!border-[#52645D] [html[data-theme=dark]_&]:!bg-[#24382F] [html[data-theme=dark]_&]:!text-[#E8F0EC] dark:text-white dark:hover:bg-[#30483E] dark:disabled:border-[#52645D] [html[data-theme=dark]_&]:disabled:!bg-[#24382F] [html[data-theme=dark]_&]:disabled:!text-[#A9BDB4]"><Icon name="minus" className="size-4" /></button><span className="w-4 text-center text-sm font-semibold text-gray-900 [html[data-theme=dark]_&]:!text-[#E8F0EC]">{roomCount}</span><button type="button" aria-label="Add room" disabled={roomCount>=6} onClick={()=>setRoomCount(value=>Math.min(6,value+1))} className="grid size-8 place-items-center rounded-full border border-gray-300 bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-100 disabled:text-slate-500 [html[data-theme=dark]_&]:!border-[#52645D] [html[data-theme=dark]_&]:!bg-[#24382F] [html[data-theme=dark]_&]:!text-[#E8F0EC] dark:text-white dark:hover:bg-[#30483E] dark:disabled:border-[#52645D] [html[data-theme=dark]_&]:disabled:!bg-[#24382F] [html[data-theme=dark]_&]:disabled:!text-[#A9BDB4]">+</button></div></div>}
        {showCabin && <label className="block py-3"><span className="mb-1 block text-sm font-bold text-slate-800">Cabin class</span><select aria-label="Cabin class" value={cabinClass} onChange={event=>setCabinClass(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"><option className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white">Economy</option><option className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white">Business</option><option className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white">First Class</option></select></label>}
        <button type="button" onClick={()=>setGuestOpen(false)} className="mt-2 w-full rounded-lg bg-[var(--primary-green)] px-4 py-2.5 text-sm font-bold text-white">Done</button>
      </div>}
    </div>
  )

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (tab === 'flights' && (!isValidFlightAirport(from) || !isValidFlightAirport(to))) {
      setFlightValidationError('Please enter or select recognised airport locations with valid IATA codes for both From and To.')
      return
    }
    setFlightValidationError('')
    if (tab === 'transfers' && sameTransferLocations) {
      setDateValidationError('Pick-up and destination must be different locations. Please choose another destination.')
      return
    }
    if (tab === 'cars') {
      const today = todayIsoDate()
      if (!isRealIsoDate(depart) || depart < today) {
        setDateValidationError('Car pick-up date cannot be in the past. Choose today or a future date.')
        return
      }
      if (!isRealIsoDate(back) || back < depart) {
        setDateValidationError('Car drop-off date must be the pick-up date or later.')
        return
      }
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(pickupTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(dropTime)) {
        setDateValidationError('Enter valid pick-up and drop-off times.')
        return
      }
      if (back === depart && dropTime <= pickupTime) {
        setDateValidationError('For same-day rentals, drop-off time must be later than pick-up time.')
        return
      }
    }
    if (tab === 'flights' || tab === 'hotels') {
      const today = todayIsoDate()
      if (!isRealIsoDate(depart) || depart < today) {
        setDateValidationError(tab === 'hotels' ? 'Check-in date cannot be in the past. Choose today or a future date.' : 'Departure date cannot be in the past. Choose today or a future date.')
        return
      }
      if ((tab === 'hotels' || trip === 'Round-trip') && (!isRealIsoDate(back) || back <= depart)) {
        setDateValidationError(tab === 'hotels' ? 'Check-out date must be after the check-in date.' : 'Return date must be after the departure date.')
        return
      }
    }
    if (tab === 'flights' && trip === 'Multi-city') {
      if (multiLegs.length < 2 || multiLegs.length > 4 || multiLegs.some(leg => !flightIataCode(leg.from) || !flightIataCode(leg.to) || flightIataCode(leg.from) === flightIataCode(leg.to) || !isRealIsoDate(leg.date) || leg.date < todayIsoDate())) {
        setFlightValidationError('Add 2–4 valid flight legs with airport codes and future departure dates.')
        return
      }
    }
    setDateValidationError('')
    setSearching(true)
    try {
      const type = tab === 'hotels' ? 'hotels' : tab === 'flights' ? 'flights' : tab === 'tours' ? 'tours' : tab === 'cars' ? 'cars' : 'transfers'
      const query = new URLSearchParams({ type })
      if (tab === 'flights') {
        query.set('marker', '806576')
        const multiCitySegments = trip === 'Multi-city' ? multiLegs.map(leg => ({ origin: flightIataCode(leg.from), destination: flightIataCode(leg.to), date: leg.date })) : []
        query.set('from', trip === 'Multi-city' ? multiCitySegments[0].origin : from); query.set('to', trip === 'Multi-city' ? multiCitySegments[0].destination : to); query.set('out', trip === 'Multi-city' ? multiCitySegments[0].date : depart); query.set('back', trip === 'Multi-city' ? multiCitySegments[multiCitySegments.length - 1].date : trip === 'Round-trip' ? back : depart)
        query.set('adults', String(adults)); query.set('children', String(children)); query.set('infants', String(infants))
        query.set('childAges', childAges.slice(0, children).join(',')); query.set('cabin', cabinClass)
        query.set('pax', cabinClass); query.set('tripType', trip === 'One-way' ? 'one-way' : trip === 'Multi-city' ? 'multi-city' : 'round-trip')
        if (trip === 'Multi-city') query.set('trip', 'multi-city')
        const cabin = /business/i.test(cabinClass) ? 'business' : /first/i.test(cabinClass) ? 'first' : /premium economy|comfort/i.test(cabinClass) ? 'comfort' : 'economy'
        if (trip === 'Multi-city') {
          const serializedLegs = JSON.stringify(multiCitySegments)
          query.set('legs', serializedLegs)
          query.set('flightSegments', serializedLegs)
        } else {
          const originCode = flightIataCode(from)
          const destinationCode = flightIataCode(to)
          if (originCode && destinationCode) query.set('flightSearch', buildWhiteLabelSearchCode({ origin: originCode, destination: destinationCode, departDate: depart, returnDate: trip === 'One-way' ? undefined : back, adults, children, infants, cabin }))
        }
      } else if (tab === 'hotels') {
        query.set('to', destination); query.set('out', depart); query.set('back', back); if (selectedStayLocation) { query.set('destinationType', selectedStayLocation.kind.toLowerCase()); query.set('destinationCode', selectedStayLocation.code); query.set('destinationCity', selectedStayLocation.city); query.set('destinationCountry', selectedStayLocation.country); query.set('destinationCountryCode', selectedStayLocation.countryCode); if (selectedStayLocation.latitude !== null) query.set('destinationLat', String(selectedStayLocation.latitude)); if (selectedStayLocation.longitude !== null) query.set('destinationLon', String(selectedStayLocation.longitude)); } query.set('adults', String(adults)); query.set('children', String(children)); query.set('rooms', String(roomCount)); query.set('childAges', childAges.slice(0, children).join(',')); query.set('pax', adults + (adults === 1 ? ' adult' : ' adults') + ' / ' + children + (children === 1 ? ' child' : ' children') + ' / ' + roomCount + (roomCount === 1 ? ' room' : ' rooms'))
      } else if (tab === 'cars') {
        query.set('from', pickup); query.set('to', carDifferent ? dropoff : pickup); query.set('out', depart); query.set('back', back); query.set('vehicle', 'Standard'); query.set('pickupTime', pickupTime); query.set('dropTime', dropTime); query.set('driverAge', driverAgeValue)
      } else if (tab === 'tours') {
        query.set('to', destination); query.set('out', activityDate || depart); query.set('back', activityDate || back); query.set('duration', '5-7 days'); query.set('pkg', 'Private')
      } else {
        query.set('from', pickup); query.set('to', dropoff); query.set('out', depart); query.set('back', transferType === 'Return' ? (back || (() => { const next = new Date((depart || isoIn(0)) + 'T00:00:00Z'); next.setUTCDate(next.getUTCDate() + 1); return next.toISOString().slice(0, 10) })()) : depart); query.set('pax', passengers); query.set('passengers', passengers.replace(/\D/g, '') || '2'); query.set('luggage', luggage.replace(/\D/g, '') || '2'); query.set('service', 'airport-transfer'); query.set('pickupTime', pickupTime); query.set('dropTime', dropTime)
      }

      if (tab === 'flights') {
        await navigate(`/results?${query.toString()}`, { preventScrollReset: true })
        return
      }
      await navigate(`/results?${query.toString()}`, { preventScrollReset: true })
    } catch (error) {
      console.error('Trexifly search navigation failed:', error)
    } finally {
      setSearching(false)
    }
  }

  const tabNav = <div role="tablist" aria-label="Travel search type" className="flex flex-wrap gap-2">
    {TABS.map(item => <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => { setGuestOpen(false); setTab(item.id); if (!compact) { const next = new URLSearchParams(params); next.set('tab', item.id); setParams(next, { replace: true }) } }} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${compact ? (tab === item.id ? 'border-[var(--primary-green)] bg-[var(--primary-green)] text-white shadow-sm' : 'border-[var(--primary-green)]/20 bg-white text-slate-700 hover:border-[var(--primary-green)] hover:bg-[var(--bg-mint)]') : (tab === item.id ? 'border-[var(--primary-green)] bg-[var(--primary-green)] text-white shadow-[0_8px_20px_rgba(15,23,42,.12)]' : 'border-[var(--primary-green)]/20 bg-white text-slate-800 shadow-[0_5px_16px_rgba(15,23,42,.08)] hover:border-[var(--primary-green)] hover:bg-[var(--bg-mint)]')}`}><Icon name={item.icon} className={`size-4 ${compact ? (tab === item.id ? 'text-[var(--primary-green)]' : 'text-[var(--primary-green)]') : (tab === item.id ? 'text-white' : 'text-[var(--primary-green)]')}`} />{item.label}</button>)}
    <button type="button" onClick={() => navigate('/umrah')} className="inline-flex items-center gap-2 rounded-full border border-[var(--primary-green)]/20 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-[var(--primary-green)] hover:bg-[var(--bg-mint)]"><Icon name="compass" className="size-4 text-[var(--primary-green)]"/>Umrah & Hajj</button>
    <button type="button" onClick={() => navigate('/pakistan-tours')} className="inline-flex items-center gap-2 rounded-full border border-[var(--primary-green)]/20 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-[var(--primary-green)] hover:bg-[var(--bg-mint)]"><Icon name="mapPin" className="size-4 text-[var(--primary-green)]"/>Northern Areas Tours</button>
  </div>

  return <section id="search-widget" className={compact ? 'w-full [overflow-anchor:none] scroll-mt-24' : 'w-full [overflow-anchor:none] scroll-mt-24'}>
    {!compact && <div className="mb-5 text-[#111111]"><h1 className="max-w-3xl text-3xl font-extrabold uppercase leading-tight tracking-tight text-[#111111] sm:text-4xl lg:text-[2.8rem]">{tab === 'flights' ? <>Search <span className="text-[var(--primary-green)] underline decoration-[var(--primary-green)]/40 decoration-2 underline-offset-4">hundreds of flight sites</span> at once.</> : tab === 'hotels' ? <>Find your <span className="text-[var(--primary-green)]">next stay</span></> : tab === 'cars' ? <>Car rentals for <span className="text-[var(--primary-green)]">any kind of trip</span></> : tab === 'tours' ? <>Attractions, activities, and <span className="text-[var(--primary-green)]">experiences</span></> : <>Book your <span className="text-[var(--primary-green)]">airport transfer</span></>}</h1><p className="mt-2 max-w-2xl text-sm font-medium text-slate-700 sm:text-base">{copy[1]}</p></div>}

    {!hideCategoryTabs && <div className="mb-3">{tabNav}</div>}
    <form onSubmit={submit} className={'min-h-0 [overflow-anchor:none] trexifly-search-card rounded-2xl border border-[var(--primary-green)]/15 bg-white p-2 shadow-[0_18px_48px_rgba(15,23,42,.10)]' + (highlight ? ' search-flash' : '')}>
      {flightValidationError && tab === 'flights' && <p role="alert" className="m-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">{flightValidationError}</p>}
      {dateValidationError && (tab === 'flights' || tab === 'hotels' || tab === 'cars' || tab === 'transfers') && <p role="alert" className="m-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">{dateValidationError}</p>}
      {tab === 'hotels' && <div className="trexifly-search-row trexifly-stays-row flex flex-col sm:flex-row sm:flex-wrap sm:items-stretch lg:flex-nowrap lg:items-center">
        <LocationField fieldId="hotel-destination" title="Destination" value={destination} onChange={value => { setDestination(value); setSelectedStayLocation(null) }} placeholder="Search worldwide cities and destinations" options={locationOptions} airportLookup onDirectoryRequest={loadAirportCityDirectories} airportDirectoryReady={airportDirectoryRecords.length > 100} airportRecords={airportDirectoryRecords} cityRecords={cityDirectoryRecords} onSelectLocation={setSelectedStayLocation} />
        <TextField title="Check-in" value={depart} onChange={setDepart} placeholder="Check-in" type="date" min={todayIsoDate()} />
        <TextField title="Check-out" value={back} onChange={setBack} placeholder="Check-out" type="date" min={nextIsoDate(depart)} />
        {guestSelector(true, false)}
        <button type="submit" data-search-submit="true" className="m-1 h-14 rounded-xl bg-[#059669] px-6 text-sm font-bold text-white shadow-sm shadow-emerald-900/10 hover:bg-[#047857]">Search</button>
      </div>}
      {tab === 'hotels' && <div aria-label="Stay preferences" className="mt-2 flex flex-wrap items-center justify-start gap-x-6 gap-y-2 px-3 py-2"><Check><input type="checkbox" checked={entireHome} onChange={e => setEntireHome(e.target.checked)} className="size-4 accent-[var(--primary-green)]"/>I'm looking for an entire home or apartment</Check><Check><input type="checkbox" checked={workTrip} onChange={e => setWorkTrip(e.target.checked)} className="size-4 accent-[var(--primary-green)]"/>I'm traveling for work</Check></div>}

      {tab === 'flights' && <div className="trexifly-search-row trexifly-flights-row flex flex-col sm:flex-row sm:flex-wrap sm:items-stretch lg:flex-nowrap lg:items-center">
        <SelectField title="Trip type" value={trip} onChange={value => { setTrip(value); setFlightValidationError('') }} options={['Round-trip','One-way','Multi-city']} />
        {trip !== 'Multi-city' ? <>
          <LocationField fieldId="flight-from" title="From" value={from} onChange={setFrom} placeholder="City or airport worldwide" options={flightLocations} airportLookup onDirectoryRequest={loadAirportCityDirectories} airportDirectoryReady={flightLocations.length > 100} />
          <LocationField fieldId="flight-to" title="To" value={to} onChange={setTo} placeholder="Search worldwide city or airport" options={flightLocations.filter(a => a !== from)} airportLookup onDirectoryRequest={loadAirportCityDirectories} airportDirectoryReady={flightLocations.length > 100} />
          <FlightDatePicker value={depart} onChange={setDepart} returnValue={back} onReturnChange={setBack} origin={from} destination={to} tripType={trip} onTripTypeChange={setTrip} />
        </> : <div className="min-w-0 w-full flex-[1_1_100%] px-2 py-2 lg:col-span-full"><div className="mb-2 flex items-center justify-between"><span className="text-[11px] font-semibold text-slate-500">Multi-city flight legs (2–4)</span><button type="button" disabled={multiLegs.length >= 4} onClick={() => setMultiLegs(current => [...current, { from: current[current.length - 1]?.to ?? 'Lahore (LHE)', to: 'Jeddah (JED)', date: isoIn(35) }])} className="rounded-lg border border-[var(--primary-green)]/30 px-2.5 py-1.5 text-xs font-bold text-[var(--primary-green)] disabled:opacity-40">+ Add leg</button></div><div className="space-y-2">{multiLegs.map((leg,index) => <div key={index} className="trexifly-multicity-leg grid min-w-0 grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(145px,160px)_76px] sm:items-end"><LocationField fieldId={'multi-from-'+index} title={'Leg '+(index+1)+' · From'} value={leg.from} onChange={value => setMultiLegs(current => current.map((item,i)=>i===index?{...item,from:value}:item))} placeholder="Origin airport" options={flightLocations} airportLookup onDirectoryRequest={loadAirportCityDirectories} airportDirectoryReady={flightLocations.length > 100}/><LocationField fieldId={'multi-to-'+index} title="To" value={leg.to} onChange={value => setMultiLegs(current => current.map((item,i)=>i===index?{...item,to:value}:item))} placeholder="Destination airport" options={flightLocations} airportLookup onDirectoryRequest={loadAirportCityDirectories} airportDirectoryReady={flightLocations.length > 100}/><TextField title="Departure" value={leg.date} onChange={value => setMultiLegs(current => current.map((item,i)=>i===index?{...item,date:value}:item))} placeholder="Date" type="date" min={todayIsoDate()}/><button type="button" disabled={multiLegs.length <= 2} onClick={() => setMultiLegs(current => current.filter((_,i)=>i!==index))} className="mb-1 rounded-lg px-2 py-2 text-xs font-semibold text-slate-600 disabled:opacity-30">Remove</button></div>)}</div><div className="mt-3 flex min-w-0 flex-col gap-2 border-t border-slate-200 pt-3 sm:flex-row sm:items-end"><div className="min-w-0 flex-1">{guestSelector(false, true)}</div><button type="submit" data-search-submit="true" data-search-field="Search" className="m-1 h-14 rounded-xl bg-[#059669] px-6 text-sm font-bold text-white shadow-sm shadow-emerald-900/10 hover:bg-[#047857] sm:flex-[0_0_140px]">Search</button></div></div>}
        {trip !== 'Multi-city' && guestSelector(false, true)}
        {trip !== 'Multi-city' && <button type="submit" data-search-submit="true" data-search-field="Search" className="m-1 h-14 rounded-xl bg-[#059669] px-6 text-sm font-bold text-white shadow-sm shadow-emerald-900/10 hover:bg-[#047857] lg:flex-[0_0_104px] lg:px-3 lg:whitespace-nowrap">Search</button>}
      </div>}
      {tab === 'cars' && <><div className="trexifly-search-row trexifly-cars-row flex flex-col sm:flex-row sm:flex-wrap sm:items-stretch">
        <LocationField fieldId="car-pickup" title="Pick-up location" value={pickup} onChange={setPickup} placeholder="Airport, city, or station worldwide" options={locationOptions} airportLookup onDirectoryRequest={loadAirportCityDirectories} airportDirectoryReady={flightLocations.length > 100} />
        {carDifferent && <div className="min-w-[220px] flex-1"><LocationField fieldId="car-dropoff" title="Drop-off location" value={dropoff} onChange={setDropoff} placeholder="Choose worldwide drop-off location" options={locationOptions} airportLookup onDirectoryRequest={loadAirportCityDirectories} airportDirectoryReady={flightLocations.length > 100} /></div>}

        <TextField title="Pick-up date" value={depart} onChange={setDepart} placeholder="Pick-up date" type="date" min={todayIsoDate()} />
        <TextField title="Time" value={pickupTime} onChange={setPickupTime} placeholder="10:00 AM" type="time" />
        <TextField title="Drop-off date" value={back} onChange={setBack} placeholder="Drop-off date" type="date" min={depart} />
        <TextField title="Time" value={dropTime} onChange={setDropTime} placeholder="10:00 AM" type="time" />
        <button type="submit" data-search-submit="true" className="m-1 rounded-xl bg-[var(--primary-green)] px-6 py-3 text-sm font-bold text-white shadow-sm shadow-[var(--primary-green)]/10 hover:bg-[var(--primary-green-dark)]">Search</button>
      </div><div className="trexifly-car-options flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 px-3 pt-3"><label className="flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={carDifferent} onChange={e => setCarDifferent(e.target.checked)} className="size-4 accent-[var(--primary-green)]" />Drop car off at different location</label><div className="w-44"><SelectField title="Driver age" value={driverAgeValue} onChange={setDriverAgeValue} options={['18','21','25','30','35','40','50','60','65','70']} /></div></div></>}
      {tab === 'tours' && <div className="trexifly-search-row trexifly-tours-row flex flex-col sm:flex-row sm:flex-wrap sm:items-stretch">
        <LocationField fieldId="tour-destination" title="Destination" value={destination} onChange={setDestination} placeholder="Search any city worldwide" options={locationOptions} />
        <TextField title="Dates" value={activityDate} onChange={setActivityDate} placeholder="Select dates" type="date" />
        <button type="submit" data-search-submit="true" className="m-1 rounded-xl bg-[var(--primary-green)] px-6 py-3 text-sm font-bold text-white shadow-sm shadow-[var(--primary-green)]/10 hover:bg-[var(--primary-green-dark)]">Search</button>
      </div>}
      {tab === 'transfers' && <><div className="flex gap-5 px-3 pb-3 pt-1"><label className="flex items-center gap-2 text-sm text-slate-700"><input type="radio" name="transfer-type" checked={transferType === 'One-way'} onChange={() => setTransferType('One-way')} className="accent-[var(--primary-green)]" />One-way</label><label className="flex items-center gap-2 text-sm text-slate-700"><input type="radio" name="transfer-type" checked={transferType === 'Return'} onChange={() => { setTransferType('Return'); if (!back) { const next = new Date((depart || isoIn(0)) + 'T00:00:00Z'); next.setUTCDate(next.getUTCDate() + 1); setBack(next.toISOString().slice(0, 10)) } }} className="accent-[var(--primary-green)]" />Return</label></div><div className={'trexifly-search-row trexifly-transfer-fields ' + (transferType === 'Return' ? 'trexifly-transfer-return' : 'trexifly-transfer-oneway') + ' flex flex-col sm:flex-row sm:flex-wrap sm:items-stretch'}>
        <LocationField fieldId="transfer-pickup" title="Pick-up location" value={pickup} onChange={value => { setPickup(value); setDateValidationError('') }} placeholder="Airport, city or address worldwide" options={locationOptions} airportLookup onDirectoryRequest={loadAirportCityDirectories} airportDirectoryReady={flightLocations.length > 100} />
        <LocationField fieldId="transfer-destination" title="Destination" value={dropoff} onChange={value => { setDropoff(value); setDateValidationError('') }} placeholder="Hotels, landmarks or addresses in pickup country" options={locationOptions} airportLookup onDirectoryRequest={loadAirportCityDirectories} airportDirectoryReady={flightLocations.length > 100} />
        <TextField title="Pick-up date" value={depart} onChange={setDepart} placeholder="Date" type="date" />
        <TransferTimeField value={pickupTime} onChange={setPickupTime} />
        {transferType === 'Return' && <><TextField title="Drop-off date" value={back || (() => { const next = new Date((depart || isoIn(0)) + 'T00:00:00Z'); next.setUTCDate(next.getUTCDate() + 1); return next.toISOString().slice(0, 10) })()} onChange={setBack} placeholder="Date" type="date" min={depart || undefined} /><TransferTimeField title="Drop-off time" value={dropTime} onChange={setDropTime} /></>}
        <SelectField title="Passengers" value={passengers} onChange={setPassengers} options={['1 passenger','2 passengers','3 passengers','4 passengers','5 passengers','6 passengers']} />
        <SelectField title="Luggage" value={luggage} onChange={setLuggage} options={['0 bags','1 bag','2 bags','3 bags','4 bags','5 bags','6 bags','7 bags','8 bags']} />
        <button type="submit" data-search-submit="true" className="m-1 rounded-xl bg-[var(--primary-green)] px-6 py-3 text-sm font-bold text-white shadow-sm shadow-[var(--primary-green)]/10 hover:bg-[var(--primary-green-dark)]">Search</button>
      </div>{sameTransferLocations && <p role="status" className="mx-3 mb-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-900">Pick-up and destination are the same. Please select a different destination to continue.</p>}</>}
    </form>
    {searching && <div role="status" aria-live="polite" className="fixed inset-0 z-[200] grid place-items-center bg-[var(--primary-green)]/95 p-6 text-center text-white backdrop-blur-md"><div className="w-full max-w-sm"><div className="mx-auto grid size-44 place-items-center rounded-[2rem] border border-white/70 bg-white/20 shadow-[0_25px_80px_rgba(90,25,0,.35)] animate-pulse"><img src="/trexifly-logo.png" alt="Trexifly" className="w-36 rounded-xl bg-white p-2 shadow-xl"/></div><h2 className="mt-8 text-xl font-extrabold">Trexifly is scanning partner routes &amp; rates...</h2><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/30"><div className="h-full w-2/3 animate-pulse rounded-full bg-white"/></div><p className="mt-3 text-xs text-white/85">Preparing your comparison</p></div></div>}
    {!compact && tab === 'flights' && trip !== 'Multi-city' && <div className="mt-6 grid grid-cols-3 gap-3"><img onError={imgFallback} className="h-24 w-full rounded-xl object-cover sm:h-32" src="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=700&q=85" alt="Dubai skyline"/><img onError={imgFallback} className="h-24 w-full rounded-xl object-cover sm:h-32" src="https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=700&q=85" alt="London city"/><img onError={imgFallback} className="h-24 w-full rounded-xl object-cover sm:h-32" src="https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=700&q=85" alt="Istanbul skyline"/></div>}
    {!compact && tab === 'tours' && <div className="mt-6"><h2 className="mb-3 text-sm font-bold text-[#171A20]">Top destinations</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{[['Dubai','photo-1512453979798-5ea266f8880c'],['London','photo-1513635269975-59663e0ac1ad'],['Istanbul','photo-1524231757912-21f4fe3a7200'],['Hunza Valley','photo-1544735716-392fe2489ffa'],['Skardu','photo-1589553416260-f586c8f1514f']].map(([name,img])=><div key={name} className="relative h-28 overflow-hidden rounded-xl sm:h-32"><img src={`https://images.unsplash.com/${img}?auto=format&fit=crop&w=700&q=85`} alt={name} onError={imgFallback} className="size-full object-cover"/><span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-6 text-sm font-bold text-white">{name}</span></div>)}</div></div>}
    {!compact && tab === 'transfers' && <div className="mt-6 grid gap-3 sm:grid-cols-3">{[['Partner booking','Complete your route and travel details on the provider website.'],['Availability and price','The provider confirms current options and the final fare.'],['Vehicle details','Review vehicle class, luggage limits and booking terms before payment.']].map(([title,desc])=><div key={title} className="rounded-xl border border-white/20 bg-white/10 p-4 text-white"><p className="font-semibold">{title}</p><p className="mt-1 text-xs text-white/75">{desc}</p></div>)}</div>}
  </section>
}
