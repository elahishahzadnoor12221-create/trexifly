import { useEffect } from 'react'

type Props = { enabled: boolean; flightSearchCode: string; apiProbeUrl?: string }

export function TravelpayoutsFlightsWidget({ enabled, flightSearchCode }: Props) {
  useEffect(() => {
    if (window.location.pathname !== '/results') return

    document.body.classList.add('tpwl-provider-css-guard')
    const setImportant = (element: HTMLElement, property: string, value: string) => {
      const probe = document.createElement('span').style
      probe.setProperty(property, value)
      const expected = property.startsWith('--') ? value : probe.getPropertyValue(property)
      if (element.style.getPropertyValue(property) !== expected || element.style.getPropertyPriority(property) !== 'important') {
        element.style.setProperty(property, value, 'important')
      }
    }
    const providerOverrideCss = `
      @layer trexifly-provider-important {
        body.tpwl-provider-css-guard #tpwl-modals:empty { display:none !important; pointer-events:none !important; }
        :host, :root, body.tpwl-provider-css-guard, body.tpwl-provider-css-guard #tpwl-search, body.tpwl-provider-css-guard #tpwl-tickets,
        body.tpwl-provider-css-guard [role="dialog"], body.tpwl-provider-css-guard [class*="modal"], body.tpwl-provider-css-guard [class*="Modal"], body.tpwl-provider-css-guard [class*="popover"], body.tpwl-provider-css-guard [class*="Popover"], body.tpwl-provider-css-guard [class*="popup"], body.tpwl-provider-css-guard [class*="Popup"] {
          --main-accent: #154B35 !important;
          --main-accent-opacified: rgba(21, 75, 53, .12) !important;
          --main-accent-darken: #1B5E42 !important;
          --link-color: #154B35 !important;
          --link-color-darken: #1B5E42 !important;
          --search-form-icon-color: #154B35 !important;
          --search-form-link-color: #154B35 !important;
          accent-color: #154B35 !important;
        }
        [role="dialog"] button, [role="dialog"] [role="button"],
        [role="dialog"] a[class*="button"], [role="dialog"] a[class*="Button"],
        [class*="modal"] button, [class*="Modal"] button,
        [class*="popover"] button, [class*="Popover"] button {
          background-color: #154B35 !important;
          border-color: #154B35 !important;
          color: #FFFFFF !important;
          -webkit-text-fill-color: #FFFFFF !important;
        }
        [role="dialog"] button:hover, [role="dialog"] [role="button"]:hover,
        [class*="modal"] button:hover, [class*="Modal"] button:hover {
          background-color: #1B5E42 !important;
          border-color: #1B5E42 !important;
        }
        [role="dialog"] input[type="radio"], [role="dialog"] input[type="checkbox"],
        [class*="modal"] input[type="radio"], [class*="Modal"] input[type="radio"] {
          accent-color: #154B35 !important;
        }
        [role="dialog"] svg, [class*="modal"] svg, [class*="Modal"] svg,
        [class*="popover"] svg, [class*="Popover"] svg {
          color: #154B35;
        }
        [role="dialog"] [class*="selected"], [role="dialog"] [class*="Selected"],
        [class*="modal"] [class*="selected"], [class*="Modal"] [class*="Selected"] {
          --main-accent: #154B35 !important;
          --link-color: #154B35 !important;
          border-color: #154B35 !important;
        }
      }
    `
    const searchShadowRoots = new WeakSet<ShadowRoot>()
    const searchShadowObservers: MutationObserver[] = []
    const searchShadowCss = `
      :host { color-scheme: light !important; }
      [class*="LocalizationList-module__root"],
      [class*="Popover-module__root"],
      [class*="LocalizationList-module__option"],
      [class*="LocalizationList-module__label"] {
        background-color:#FFFFFF !important;
        color:#0F172A !important;
        -webkit-text-fill-color:#0F172A !important;
        color-scheme:light !important;
      }
      [class*="LocalizationList-module__root"] *,
      [class*="Popover-module__root"] *,
      [class*="LocalizationList-module__option"] *,
      [class*="LocalizationList-module__label"] * {
        color:#0F172A !important;
        -webkit-text-fill-color:#0F172A !important;
      }
      [class*="Input-module__root"],
      [class*="Input-module__root"] *,
      [class*="DefaultSearch-module__mergedInputs"],
      [class*="DefaultSearch-module__mergedInputs"] *,
      input:not([type="checkbox"]):not([type="radio"]),
      input:not([type="checkbox"]):not([type="radio"]) + div,
      [class*="Passenger"], [class*="passenger"],
      [class*="Traveller"], [class*="traveller"],
      [class*="Traveler"], [class*="traveler"],
      [class*="Guest"], [class*="guest"] {
        background-color: #FFFFFF !important;
        color: #0C131D !important;
        -webkit-text-fill-color: #0C131D !important;
        color-scheme: light !important;
      }
      [class*="Input-module__root"] div,
      [class*="Input-module__root"] span,
      [class*="DefaultSearch-module__mergedInputs"] div,
      [class*="DefaultSearch-module__mergedInputs"] span,
      [class*="Passenger"] div, [class*="Passenger"] span,
      [class*="passenger"] div, [class*="passenger"] span,
      [class*="Traveller"] div, [class*="Traveller"] span,
      [class*="traveller"] div, [class*="traveller"] span,
      [class*="Traveler"] div, [class*="Traveler"] span,
      [class*="traveler"] div, [class*="traveler"] span,
      [class*="Guest"] div, [class*="Guest"] span,
      [class*="guest"] div, [class*="guest"] span {
        background-color: #FFFFFF !important;
        color: #0C131D !important;
        -webkit-text-fill-color: #0C131D !important;
      }
      button[class*="swap"], [class*="swap"] button,
      button[aria-label*="swap" i], button[title*="swap" i] {
        background-color: transparent !important;
        color: #154B35 !important;
        -webkit-text-fill-color: #154B35 !important;
      }
      button[class*="swap"] svg, [class*="swap"] button svg,
      button[aria-label*="swap" i] svg, button[title*="swap" i] svg {
        color: #154B35 !important;
        fill: #154B35 !important;
      }
    `
    const installSearchShadowOverrides = () => {
      const host = document.getElementById('tpwl-search')
      if (!host) return
      const candidates: Element[] = [host, ...Array.from(host.querySelectorAll('*'))]
      candidates.forEach(candidate => {
        const shadow = candidate.shadowRoot
        if (!shadow || searchShadowRoots.has(shadow)) return
        searchShadowRoots.add(shadow)
        const inject = () => {
          let shadowStyle = shadow.getElementById('trexifly-tpwl-search-fields')
          if (!shadowStyle) {
            shadowStyle = document.createElement('style')
            shadowStyle.id = 'trexifly-tpwl-search-fields'
            shadow.appendChild(shadowStyle)
          }
          if (shadowStyle.textContent !== searchShadowCss) shadowStyle.textContent = searchShadowCss
          shadow.querySelectorAll<HTMLElement>('button, [role="button"]').forEach(button => {
            if (!/search\s+flights/i.test(button.innerText || '')) return
            button.style.setProperty('background-color', '#196144', 'important')
            button.style.setProperty('border-color', '#B7D7C7', 'important')
            button.style.setProperty('border-style', 'solid', 'important')
            button.style.setProperty('border-width', '1px', 'important')
            button.style.setProperty('color', '#FFFFFF', 'important')
            button.style.setProperty('-webkit-text-fill-color', '#FFFFFF', 'important')
          })
        }
        inject()
        suppressBookingCrossSell(shadow)
        const shadowObserver = new MutationObserver(() => { inject(); suppressBookingCrossSell(shadow) })
        shadowObserver.observe(shadow, { childList: true, subtree: true })
        searchShadowObservers.push(shadowObserver)
      })
    }

    const suppressBookingCrossSell = (root: Element | ShadowRoot) => {
      root.querySelectorAll<HTMLElement>('*').forEach(element => {
        const text = element.textContent ?? ''
        if (!/booking\.com/i.test(text)) return
        const checkbox = element.querySelector('input[type="checkbox"]')
        if (checkbox || /hotel/i.test(text)) {
          const modal = element.closest<HTMLElement>('[role="dialog"], [class*="Modal"], [class*="modal"], [class*="Popup"], [class*="popup"]')
          ;(modal ?? element).style.setProperty('display', 'none', 'important')
        }
      })
    }
    const installProviderOverrides = () => {
      installSearchShadowOverrides()
      const modalRoot = document.getElementById('tpwl-modals')
      if (modalRoot) {
        suppressBookingCrossSell(modalRoot)
        const hasVisibleContent = Array.from(modalRoot.children).some(child => {
          const style = (child as HTMLElement).style
          return !child.hasAttribute('hidden') && style.getPropertyValue('display') !== 'none'
        })
        if (hasVisibleContent) {
          modalRoot.style.removeProperty('display')
          modalRoot.style.removeProperty('pointer-events')
        } else {
          setImportant(modalRoot, 'display', 'none')
          setImportant(modalRoot, 'pointer-events', 'none')
        }
      }
      const searchHost = document.getElementById('tpwl-search')
      if (searchHost?.shadowRoot) suppressBookingCrossSell(searchHost.shadowRoot)
      let style = document.getElementById('trexifly-tpwl-brand-overrides') as HTMLStyleElement | null
      if (!style) {
        style = document.createElement('style')
        style.id = 'trexifly-tpwl-brand-overrides'
        style.textContent = providerOverrideCss
        document.head.appendChild(style)
      }
      document.querySelectorAll<HTMLElement>('*').forEach(element => {
        const shadow = element.shadowRoot
        if (shadow && !shadow.getElementById('trexifly-tpwl-shadow-overrides')) {
          const shadowStyle = document.createElement('style')
          shadowStyle.id = 'trexifly-tpwl-shadow-overrides'
          shadowStyle.textContent = providerOverrideCss
          shadow.appendChild(shadowStyle)
        }
      })
    }
    installProviderOverrides()
    const applyBrandStyles = () => {
      installProviderOverrides()
      const search = document.getElementById('tpwl-search')
      const tickets = document.getElementById('tpwl-tickets')
      const setFieldSurface = (element: HTMLElement) => {
        setImportant(element, 'background-color', '#FFFFFF')
        setImportant(element, 'color', '#0C131D')
        setImportant(element, '-webkit-text-fill-color', '#0C131D')
        setImportant(element, 'border-color', '#CBD5E1')
      }
      if (search) {
        setImportant(search, 'width', '100%')
        setImportant(search, 'min-width', '0')
        setImportant(search, 'margin', '0 0 20px')
        setImportant(search, 'padding', '20px')
        setImportant(search, 'border', '1px solid #1B5E42')
        setImportant(search, 'border-radius', '16px')
        setImportant(search, 'background-color', '#154B35')
        setImportant(search, 'color', '#FFFFFF')
        setImportant(search, '--main-accent', '#154B35')
        setImportant(search, '--main-accent-opacified', 'rgba(21, 75, 53, 0.12)')
        setImportant(search, '--main-accent-darken', '#1B5E42')
        setImportant(search, '--search-form-icon-color', '#154B35')
        setImportant(search, '--search-form-link-color', '#FFFFFF')
        setImportant(search, '--link-color', '#154B35')
        setImportant(search, '--link-color-darken', '#1B5E42')
        search.querySelectorAll<HTMLElement>('*').forEach(element => {
          setImportant(element, 'color', '#FFFFFF')
          setImportant(element, '-webkit-text-fill-color', '#FFFFFF')
        })
        search.querySelectorAll<HTMLElement>('[class*="field"]:not(button):not([role="button"]), [class*="Field"]:not(button):not([role="button"]), [class*="input"]:not(input):not(button), [class*="Input"]:not(input):not(button), [class*="control"]:not(button):not([role="button"]), [class*="Control"]:not(button):not([role="button"]), [role="combobox"]').forEach(element => {
          setFieldSurface(element)
          element.querySelectorAll<HTMLElement>('span, p, small').forEach(child => {
            setImportant(child, 'color', '#0C131D')
            setImportant(child, '-webkit-text-fill-color', '#0C131D')
          })
        })
        search.querySelectorAll<HTMLElement>('input:not([type="checkbox"]):not([type="radio"]), select, textarea, [role="combobox"]').forEach(element => {
          setFieldSurface(element)
          const wrappers = [element.parentElement, element.parentElement?.parentElement].filter((node): node is HTMLElement => Boolean(node && node !== search))
          wrappers.forEach(wrapper => {
            setFieldSurface(wrapper)
            wrapper.querySelectorAll<HTMLElement>('span, p, small').forEach(child => {
              setImportant(child, 'color', '#0C131D')
              setImportant(child, '-webkit-text-fill-color', '#0C131D')
            })
          })
        })
        search.querySelectorAll<HTMLElement>('button, [role="button"], a[class*="button"], a[class*="Button"]').forEach(element => {
          const passengerTrigger = /passenger|traveller|traveler|adult|guest/i.test((element.innerText || '') + ' ' + (element.getAttribute('aria-label') || ''))
          if (passengerTrigger) {
            setFieldSurface(element)
            element.querySelectorAll<HTMLElement>('span, strong, small, svg').forEach(child => {
              setImportant(child, 'color', '#0C131D')
              setImportant(child, '-webkit-text-fill-color', '#0C131D')
            })
          } else {
            const isFlightSearchButton = /search\s+flights/i.test(element.innerText || '')
            setImportant(element, 'background-color', isFlightSearchButton ? '#196144' : '#154B35')
            setImportant(element, 'border-color', isFlightSearchButton ? '#B7D7C7' : '#154B35')
            if (isFlightSearchButton) {
              setImportant(element, 'border-style', 'solid')
              setImportant(element, 'border-width', '1px')
            }
            setImportant(element, 'color', '#FFFFFF')
            setImportant(element, '-webkit-text-fill-color', '#FFFFFF')
          }
        })
      }
      if (tickets) {
        setImportant(tickets, 'width', '100%')
        setImportant(tickets, 'min-width', '0')
        setImportant(tickets, 'min-height', '700px')
        setImportant(tickets, 'overflow', 'visible')
        setImportant(tickets, '--main-accent', '#154B35')
        setImportant(tickets, '--main-accent-opacified', 'rgba(21, 75, 53, 0.12)')
        setImportant(tickets, '--main-accent-darken', '#1B5E42')
        setImportant(tickets, '--search-form-icon-color', '#154B35')
        setImportant(tickets, '--link-color', '#154B35')
        setImportant(tickets, '--link-color-darken', '#1B5E42')
        tickets.querySelectorAll<HTMLElement>('button, [role="button"], a[class*="button"], a[class*="Button"]').forEach(element => {
          setImportant(element, 'background-color', '#154B35')
          setImportant(element, 'border-color', '#154B35')
          setImportant(element, 'color', '#FFFFFF')
          setImportant(element, '-webkit-text-fill-color', '#FFFFFF')
        })
      }
    }

    const observer = new MutationObserver(() => {
      observer.disconnect()
      applyBrandStyles()
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] })
    })
    applyBrandStyles()
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] })

    const widgetWindow = window as Window & { __trexiflyTpwl24990Requested?: boolean }
    if (enabled && flightSearchCode && !widgetWindow.__trexiflyTpwl24990Requested && !document.querySelector('script[data-trexifly-widget="24990"]')) {
      widgetWindow.__trexiflyTpwl24990Requested = true
      const script = document.createElement('script')
      script.type = 'module'
      script.src = 'https://tpwdg.com/wl_web/main.js?wl_id=24990'
      script.dataset.trexiflyWidget = '24990'
      script.addEventListener('load', () => {
        installProviderOverrides()
        applyBrandStyles()
      }, { once: true })
      document.head.appendChild(script)
    }

    return () => {
      observer.disconnect()
      searchShadowObservers.forEach(shadowObserver => shadowObserver.disconnect())
      document.getElementById('trexifly-tpwl-brand-overrides')?.remove()
      document.querySelectorAll('style[data-style-id="travelpayouts-css"]').forEach(style => style.remove())
      document.querySelectorAll<HTMLElement>('*').forEach(element => {
        element.shadowRoot?.getElementById('trexifly-tpwl-shadow-overrides')?.remove()
        element.shadowRoot?.getElementById('trexifly-tpwl-search-fields')?.remove()
      })
      document.body.classList.remove('tpwl-provider-css-guard')
    }
  }, [enabled, flightSearchCode])

  if (!flightSearchCode) {
    return <div role="status" className="w-full rounded-xl bg-white px-4 py-12 text-center text-sm text-slate-600">Preparing your live flight search...</div>
  }

  return (
    <section aria-label="Live airline search and flight results" className="tpwl-results-widget mx-auto my-6 w-full max-w-[1200px] px-4 py-3">
      <div id="tpwl-search" className="tpwl-results-slot" aria-label="Flight search controls" />
      <div id="tpwl-tickets" className="tpwl-results-slot" aria-live="polite" aria-label="Flight ticket results" />
    </section>
  )
}
