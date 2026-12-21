import { useEffect } from 'react'

type Props = { label?: string; active?: boolean; resultsBrandAssets?: boolean; reserveBrandImage?: boolean }

export function TrexiflySearchLoader({ label = 'Finding the best travel options', active = true, resultsBrandAssets = false, reserveBrandImage = false }: Props) {
  useEffect(() => {
    if (active) document.body.classList.add('trexifly-search-loading')
    else document.body.classList.remove('trexifly-search-loading')
    return () => document.body.classList.remove('trexifly-search-loading')
  }, [active])

  return (
    <div className={'trexifly-search-loader' + (active ? ' is-active' : '') + (resultsBrandAssets ? ' is-results-brand' : '')} role="status" aria-live="polite" aria-hidden={!active} aria-label={label}>
      <div className="trexifly-search-loader__content">
        <div className="trexifly-search-loader__mark">
          <div className="trexifly-search-loader__orbit" aria-hidden="true">
            <span className="trexifly-search-loader__plane">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 2.4a1.4 1.4 0 0 0-1.5-.3L2.7 9.4a1.5 1.5 0 0 0 .1 2.8l6.8 2.3 2.3 6.8a1.5 1.5 0 0 0 2.8.1l7.3-17.4a1.4 1.4 0 0 0-.4-1.6ZM12.2 18l-1.6-4.7 5.1-5.1-7.2 4.2-4.7-1.6 15.1-6.3L12.2 18Z"/></svg>
          </span>
        </div>
          {resultsBrandAssets ? <>
            <img src="/trexifly-loader-light.webp" alt="Trexifly" width={reserveBrandImage ? 184 : undefined} height={reserveBrandImage ? 58 : undefined} className="trexifly-search-loader__logo trexifly-search-loader__logo-light" />
            <img src="/trexifly-loader-dark.webp" alt="Trexifly" width={reserveBrandImage ? 184 : undefined} height={reserveBrandImage ? 58 : undefined} className="trexifly-search-loader__logo trexifly-search-loader__logo-dark" />
          </> : <img src="/trexifly-logo.png" alt="Trexifly" className="trexifly-search-loader__logo" />}
        </div>
        <p className="trexifly-search-loader__label">{label}</p>
        <span className="trexifly-search-loader__dots" aria-hidden="true"><i/><i/><i/></span>
      </div>
    </div>
  )
}
