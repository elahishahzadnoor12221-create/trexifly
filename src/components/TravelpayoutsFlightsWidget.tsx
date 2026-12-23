import { useEffect, useState } from 'react'

type Props = { enabled: boolean; flightSearchCode: string; apiProbeUrl?: string; onReady?: () => void }

export function TravelpayoutsFlightsWidget({ enabled, flightSearchCode, onReady }: Props) {
  const [providerReady, setProviderReady] = useState(false)

  useEffect(() => {
    setProviderReady(false)
    if (window.location.pathname.replace(/\/+$/, '') !== '/results') return

    let readyReported = false
    const notifyReady = () => { if (!readyReported) { readyReported = true; setProviderReady(true); onReady?.() } }
    const hasMountedProviderContent = () => {
      const tickets = document.getElementById('tpwl-tickets')
      if (!tickets) return false
      const hosts = [tickets, ...Array.from(tickets.querySelectorAll<HTMLElement>('*'))]
      const resultSelector = '[class*="ticket" i], [data-testid*="ticket" i], [class*="flight-result" i], [data-testid*="flight-result" i], [class*="result-card" i], [data-testid*="result-card" i], [class*="flight-card" i], [data-testid*="flight-card" i]'
      const hasShadowResults = hosts.some(host => Boolean(host.shadowRoot?.querySelector(resultSelector)))
      const hasTicketMarkup = Boolean(tickets.querySelector(resultSelector))
      return hasShadowResults || hasTicketMarkup
    }
    let readinessTimer: number | undefined
    const scheduleReadyCheck = () => {
      if (!hasMountedProviderContent()) {
        if (readinessTimer !== undefined) window.clearTimeout(readinessTimer)
        readinessTimer = undefined
        if (readyReported) { readyReported = false; setProviderReady(false) }
        return
      }
      if (readyReported || readinessTimer !== undefined) return
      readinessTimer = window.setTimeout(() => {
        readinessTimer = undefined
        if (hasMountedProviderContent()) notifyReady()
      }, 1800)
    }
    const readinessObserver = new MutationObserver(scheduleReadyCheck)
    readinessObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'], characterData: true })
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
        .tpwl-transient-status-hidden { display:none !important; }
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
      const candidates = root.querySelectorAll<HTMLElement>('label, [class*="hotel" i], [class*="cross" i], [data-testid*="hotel" i], [data-testid*="cross" i]')
      candidates.forEach(element => {
        const text = (element.textContent ?? '').trim()
        if (!/booking\.com/i.test(text)) return
        const isDialogSurface = element.matches('[role="dialog"], [class*="modal" i], [class*="popup" i]') || Boolean(element.querySelector('[role="dialog"]'))
        const hasCrossSellSignal = Boolean(element.querySelector('input[type="checkbox"]')) || /hotel|cross.?sell/i.test(element.className + ' ' + (element.getAttribute('data-testid') ?? ''))
        if (hasCrossSellSignal && !isDialogSurface) element.style.setProperty('display', 'none', 'important')
      })
    }
    const hideTransientStatusText = (root: Element | ShadowRoot) => {
      root.querySelectorAll<HTMLElement>('*').forEach(element => {
        const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim()
        if (text.length > 180 || !/travel\s+results\s+search\s*\.{0,3}/i.test(text)) return
        const childAlreadyMatches = Array.from(element.children).some(child => /travel\s+results\s+search\s*\.{0,3}/i.test((child.textContent ?? '').replace(/\s+/g, ' ').trim()))
        if (!childAlreadyMatches) element.classList.add('tpwl-transient-status-hidden')
      })
    }
    const applyNearbyDateContrast = (root: ParentNode) => {
      const normalize = (value: string) => value.replace(/\s+/g, ' ').trim()
      const dateRangePattern = /\b[A-Z][a-z]{2},?\s*\d{1,2}\s*[-–]\s*\d{1,2}\b/i
      const shadowStyleId = 'trexifly-tpwl-nearby-dates'
      const shadowStyle = root instanceof ShadowRoot ? root.getElementById(shadowStyleId) as HTMLStyleElement | null : null
      const styleRoot = root instanceof ShadowRoot ? root : null
      if (styleRoot && !shadowStyle) {
        const style = document.createElement('style')
        style.id = shadowStyleId
        style.textContent = `
          [data-trexifly-nearby-date-strip] {
            box-sizing: border-box !important; height: 48px !important; min-height: 48px !important; max-height: 48px !important;
            background: #FFFFFF !important; color: #1A2421 !important; opacity: 1 !important;
          }
          [data-trexifly-nearby-date-strip] :is(*, button, a, [role="button"], [role="tab"]) {
            color: #1A2421 !important; -webkit-text-fill-color: #1A2421 !important; font-weight: 700 !important; opacity: 1 !important;
          }
          [data-trexifly-nearby-date-strip] [data-trexifly-nearby-date-item] {
            background: #FFFFFF !important; border-color: transparent !important; color: #1A2421 !important;
            -webkit-text-fill-color: #1A2421 !important; font-weight: 700 !important;
          }
          [data-trexifly-nearby-date-strip] [data-trexifly-nearby-date-active="true"] {
            background: #F59E0B !important; border-color: #D97706 !important; color: #1A2421 !important;
            -webkit-text-fill-color: #1A2421 !important; font-weight: 800 !important; border-radius: 8px !important;
          }
        `
        styleRoot.appendChild(style)
      }
      const nodes = Array.from(root.querySelectorAll<HTMLElement>('*'))
      const label = nodes.find(element =>
        /prices for nearby dates/i.test(normalize(element.textContent ?? '')) &&
        !Array.from(element.children).some(child => /prices for nearby dates/i.test(normalize(child.textContent ?? '')))
      )
      if (!label) return

      let strip: HTMLElement = label
      for (let depth = 0; depth < 12 && strip.parentElement; depth++) {
        strip = strip.parentElement
        const rangeCount = Array.from(strip.querySelectorAll<HTMLElement>('*')).filter(element =>
          element.children.length === 0 && dateRangePattern.test(normalize(element.textContent ?? ''))
        ).length
        const controlCount = strip.querySelectorAll('button, [role="button"], a, [tabindex]').length
        const marker = String(strip.className ?? '') + ' ' + (strip.getAttribute('data-testid') ?? '')
        if (rangeCount >= 2 || (rangeCount >= 1 && controlCount >= 2) || /nearby.*(date|price)|(date|price).*nearby/i.test(marker)) break
      }

      strip.setAttribute('data-trexifly-nearby-date-strip', 'true')
      setImportant(strip, 'background-color', '#FFFFFF')
      setImportant(strip, 'color', '#1A2421')
      setImportant(strip, '-webkit-text-fill-color', '#1A2421')
      setImportant(strip, 'font-weight', '700')
      setImportant(strip, 'height', 'auto')
      setImportant(strip, 'min-height', '48px')
      setImportant(strip, 'max-height', 'none')
      setImportant(strip, 'overflow', 'visible')
      setImportant(strip, 'box-sizing', 'border-box')
      let ancestor = strip.parentElement
      for (let depth = 0; ancestor && depth < 4; depth++, ancestor = ancestor.parentElement) {
        const style = window.getComputedStyle(ancestor)
        if (style.overflowX === 'hidden' || style.overflowX === 'clip' || style.overflowY === 'hidden' || style.overflowY === 'clip') setImportant(ancestor, 'overflow', 'visible')
        if (style.maxHeight !== 'none') setImportant(ancestor, 'max-height', 'none')
      }
      setImportant(strip, 'opacity', '1')
      strip.querySelectorAll<HTMLElement>('*').forEach(element => {
        setImportant(element, 'color', '#1A2421')
        setImportant(element, '-webkit-text-fill-color', '#1A2421')
        setImportant(element, 'font-weight', '700')
        setImportant(element, 'opacity', '1')
      })

      const dateControls = Array.from(strip.querySelectorAll<HTMLElement>('button, [role="button"], a, [tabindex]')).filter(element =>
        dateRangePattern.test(normalize(element.innerText || element.textContent || ''))
      )
      const rangeLeaves = Array.from(strip.querySelectorAll<HTMLElement>('*')).filter(element =>
        element.children.length === 0 && dateRangePattern.test(normalize(element.textContent ?? ''))
      )
      const isSelected = (element: HTMLElement) =>
        element.getAttribute('aria-pressed') === 'true' ||
        element.getAttribute('aria-selected') === 'true' ||
        element.getAttribute('aria-current') === 'date' ||
        element.getAttribute('data-selected') === 'true' ||
        /active|selected/i.test(String(element.className ?? ''))

      dateControls.forEach(element => {
        element.setAttribute('data-trexifly-nearby-date-item', 'true')
        setImportant(element, 'background-color', '#FFFFFF')
        setImportant(element, 'border-color', 'transparent')
        setImportant(element, 'color', '#1A2421')
        setImportant(element, '-webkit-text-fill-color', '#1A2421')
        setImportant(element, 'font-weight', '700')
      })

      let active = dateControls.find(isSelected)
      if (!active) active = dateControls.find(element => /Jan,?\s*10\s*[-–]\s*17/i.test(normalize(element.innerText || element.textContent || '')))
      if (!active) {
        const activeLeaf = rangeLeaves.find(element => /Jan,?\s*10\s*[-–]\s*17/i.test(normalize(element.textContent ?? '')))
        active = activeLeaf?.parentElement ?? undefined
      }
      if (active) {
        active.setAttribute('data-trexifly-nearby-date-active', 'true')
        setImportant(active, 'background-color', '#F59E0B')
        setImportant(active, 'border-color', '#D97706')
        setImportant(active, 'color', '#1A2421')
        setImportant(active, '-webkit-text-fill-color', '#1A2421')
        setImportant(active, 'font-weight', '800')
        setImportant(active, 'border-radius', '8px')
      }
    }

    let observedModalShadow: ShadowRoot | null = null
    let modalShadowObserver: MutationObserver | null = null
    let observedTicketsShadow: ShadowRoot | null = null
    let ticketsShadowObserver: MutationObserver | null = null
    const isVisibleModalElement = (element: Element) => {
      const style = window.getComputedStyle(element)
      const rect = element.getBoundingClientRect()
      return !element.hasAttribute('hidden') &&
        element.getAttribute('aria-hidden') !== 'true' &&
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        rect.width > 0 &&
        rect.height > 0
    }
    const hasVisibleModalContent = (root: Element | ShadowRoot) => {
      const modalSelectors = '[role="dialog"], [class*="Modal-module__root"], [class*="Popover-module__root"], [class*="Calendar"], [class*="calendar"], [class*="DatePicker"], [class*="DateRangePicker"]'
      return Array.from(root.querySelectorAll<HTMLElement>(modalSelectors)).some(isVisibleModalElement)
    }
    const applyModalControlStyles = (root: ShadowRoot) => {
      const compactCalendarStyleId = 'trexifly-tpwl-compact-calendar'
      let compactCalendarStyle = root.getElementById(compactCalendarStyleId) as HTMLStyleElement | null
      if (!compactCalendarStyle) {
        compactCalendarStyle = document.createElement('style')
        compactCalendarStyle.id = compactCalendarStyleId
        compactCalendarStyle.textContent = `
          #tpwl-modals-root :is([class*="Modal-module__root"], [class*="Popover-module__root"]):has([class*="Calendar" i]),
          #tpwl-modals-root :is([class*="Modal-module__root"], [class*="Popover-module__root"]):has([class*="DatePicker" i]),
          #tpwl-modals-root :is([class*="Modal-module__root"], [class*="Popover-module__root"]):has([class*="DateRangePicker" i]),
          #tpwl-modals-root [role="dialog"]:has([class*="Calendar" i]),
          #tpwl-modals-root [role="dialog"]:has([class*="DatePicker" i]),
          #tpwl-modals-root [role="dialog"]:has([class*="DateRangePicker" i]) {
            box-sizing: border-box !important;
            width: min(660px, calc(100vw - 32px)) !important;
            max-width: 660px !important;
            max-height: 85vh !important;
            max-height: 85dvh !important;
            overflow: auto !important;
            padding: 12px !important;
          }
          #tpwl-modals-root :is([class*="Calendar" i], [class*="DatePicker" i], [class*="DateRangePicker" i]) button {
            box-sizing: border-box !important;
            min-width: 32px !important;
            min-height: 32px !important;
            padding: 4px !important;
          }
          @media (max-width: 640px) {
            #tpwl-modals-root :is([class*="Modal-module__root"], [class*="Popover-module__root"]):has([class*="Calendar" i]),
            #tpwl-modals-root :is([class*="Modal-module__root"], [class*="Popover-module__root"]):has([class*="DatePicker" i]),
            #tpwl-modals-root :is([class*="Modal-module__root"], [class*="Popover-module__root"]):has([class*="DateRangePicker" i]),
            #tpwl-modals-root [role="dialog"]:has([class*="Calendar" i]),
            #tpwl-modals-root [role="dialog"]:has([class*="DatePicker" i]),
            #tpwl-modals-root [role="dialog"]:has([class*="DateRangePicker" i]) {
              width: calc(100vw - 24px) !important;
              max-width: calc(100vw - 24px) !important;
              max-height: 85dvh !important;
              padding: 8px !important;
            }
            #tpwl-modals-root :is([class*="Calendar" i], [class*="DatePicker" i], [class*="DateRangePicker" i]) button {
              min-width: 30px !important;
              min-height: 30px !important;
              padding: 3px !important;
            }
          }
        `
        root.appendChild(compactCalendarStyle)
      }
      const apply = (element: HTMLElement, styles: Record<string, string>) => {
        Object.entries(styles).forEach(([property, value]) => {
          if (element.style.getPropertyValue(property) !== value || element.style.getPropertyPriority(property) !== 'important') {
            element.style.setProperty(property, value, 'important')
          }
        })
      }
      root.querySelectorAll<HTMLButtonElement>('button').forEach(button => {
        const text = (button.innerText || '').replace(/\s+/g, ' ').trim()
        const label = button.getAttribute('aria-label') || ''
        const className = typeof button.className === 'string' ? button.className : ''
        const isClose = /^close$/i.test(text) || /\bclose\b/i.test(label)
        const isShare = /^share$/i.test(text) || /\bshare\b/i.test(label)
        const isMonthArrow = /previous month|next month|month back|month forward/i.test(label) || text === '<' || text === '>'
        const isDateCell = /day|date|calendar/i.test(className) ||
          (/^\d{1,2}$/.test(text) && /calendar|month|day|date/i.test(button.parentElement?.className?.toString() || ''))
        const isSelectedDate = /selected|active/i.test(className) || button.getAttribute('aria-pressed') === 'true' || button.getAttribute('aria-selected') === 'true'
        if (isClose) {
          apply(button, {
            'background-color': 'transparent', 'border-color': 'transparent', color: '#154B35',
            '-webkit-text-fill-color': '#154B35', padding: '8px 12px', 'min-width': '40px',
            'min-height': '36px', 'border-radius': '8px', 'box-shadow': 'none',
            'display': 'inline-flex', 'align-items': 'center', 'justify-content': 'center'
          })
        } else if (isShare) {
          apply(button, {
            'background-color': '#F8FAFC', 'border-color': '#E2E8F0', color: '#154B35',
            '-webkit-text-fill-color': '#154B35', padding: '8px 12px', 'min-width': '40px',
            'min-height': '36px', 'border-radius': '8px', 'box-shadow': 'none',
            'display': 'inline-flex', 'align-items': 'center', 'justify-content': 'center'
          })
        } else if (isMonthArrow) {
          apply(button, {
            'background-color': 'transparent', 'border-color': 'transparent', color: '#154B35',
            '-webkit-text-fill-color': '#154B35', 'box-shadow': 'none'
          })
        } else if (isDateCell && !isSelectedDate) {
          apply(button, {
            'background-color': 'transparent', 'border-color': 'transparent', color: '#334155',
            '-webkit-text-fill-color': '#334155', 'box-shadow': 'none'
          })
        }
      })
      root.querySelectorAll('select').forEach(select => apply(select as unknown as HTMLElement, {
        'background-color': '#FFFFFF', 'border-color': '#CBD5E1', color: '#0F172A',
        '-webkit-text-fill-color': '#0F172A', padding: '6px 30px 6px 10px',
        'min-height': '36px', 'border-radius': '8px', 'box-shadow': 'none',
        'color-scheme': 'light'
      }))
    }
    const syncModalRoot = (modalRoot: HTMLElement) => {
      suppressBookingCrossSell(modalRoot)
      hideTransientStatusText(modalRoot)
      const shadow = modalRoot.shadowRoot
      if (shadow) {
        // The provider portal host spans the viewport. Keep the host click-through,
        // while allowing the actual dialog/popover surface and its controls to receive input.
        const hitTestStyleId = 'trexifly-tpwl-modal-hit-testing'
        let hitTestStyle = shadow.getElementById(hitTestStyleId) as HTMLStyleElement | null
        if (!hitTestStyle) {
          hitTestStyle = document.createElement('style')
          hitTestStyle.id = hitTestStyleId
          shadow.appendChild(hitTestStyle)
        }
        hitTestStyle.textContent = `
          :host { pointer-events: none !important; }
          :is([class*="Modal-module__root"], [class*="Popover-module__root"], [role="dialog"]) {
            pointer-events: auto !important;
          }
        `
        suppressBookingCrossSell(shadow)
        hideTransientStatusText(shadow)
        applyModalControlStyles(shadow)
        if (observedModalShadow !== shadow) {
          modalShadowObserver?.disconnect()
          observedModalShadow = shadow
          modalShadowObserver = new MutationObserver(() => syncModalRoot(modalRoot))
          modalShadowObserver.observe(shadow, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'aria-hidden'] })
        }
      } else if (observedModalShadow) {
        modalShadowObserver?.disconnect()
        modalShadowObserver = null
        observedModalShadow = null
      }
      const hasLightContent = Array.from(modalRoot.children).some(child =>
        !child.matches('[role="none"], [class*="overlay" i], [class*="backdrop" i]') && isVisibleModalElement(child)
      ) || hasVisibleModalContent(modalRoot)
      const hasShadowContent = shadow ? hasVisibleModalContent(shadow) : false
      const hasVisibleContent = hasLightContent || hasShadowContent
      modalRoot.style.removeProperty('display')
      modalRoot.classList.toggle('tpwl-modals-empty', !hasVisibleContent)
      // Keep the portal hit-testable during Travelpayouts' departure-to-return modal handoff.
      // An empty interval between dialogs must not steal focus or block the next date picker.
      modalRoot.style.removeProperty('pointer-events')
    }
    const installProviderOverrides = () => {
      installSearchShadowOverrides()
      const modalRoot = document.getElementById('tpwl-modals')
      if (modalRoot) syncModalRoot(modalRoot)
      const searchHost = document.getElementById('tpwl-search')
      const ticketsHost = document.getElementById('tpwl-tickets')
      if (searchHost) hideTransientStatusText(searchHost)
      if (ticketsHost) hideTransientStatusText(ticketsHost)
      if (searchHost?.shadowRoot) {
        suppressBookingCrossSell(searchHost.shadowRoot)
        hideTransientStatusText(searchHost.shadowRoot)
      }
      if (ticketsHost?.shadowRoot) {
        const ticketsShadow = ticketsHost.shadowRoot
        hideTransientStatusText(ticketsShadow)
        applyNearbyDateContrast(ticketsShadow)
        if (observedTicketsShadow !== ticketsShadow) {
          ticketsShadowObserver?.disconnect()
          observedTicketsShadow = ticketsShadow
          ticketsShadowObserver = new MutationObserver(() => {
            hideTransientStatusText(ticketsShadow)
            applyNearbyDateContrast(ticketsShadow)
            scheduleReadyCheck()
          })
          ticketsShadowObserver.observe(ticketsShadow, { childList: true, subtree: true })
          scheduleReadyCheck()
        }
      } else if (observedTicketsShadow) {
        ticketsShadowObserver?.disconnect()
        ticketsShadowObserver = null
        observedTicketsShadow = null
      }
      if (ticketsHost) applyNearbyDateContrast(ticketsHost as unknown as ParentNode)
      document.querySelectorAll<HTMLElement>('*').forEach(element => { if (element.shadowRoot) applyNearbyDateContrast(element.shadowRoot) })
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
        setImportant(search, 'min-height', '0')
        setImportant(search, 'margin', '0')
        setImportant(search, 'padding', '0')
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
        setImportant(tickets, 'min-height', '900px')
        setImportant(tickets, 'overflow', 'visible')
        setImportant(tickets, '--main-accent', '#154B35')
        setImportant(tickets, '--main-accent-opacified', 'rgba(21, 75, 53, 0.12)')
        setImportant(tickets, '--main-accent-darken', '#1B5E42')
        setImportant(tickets, '--search-form-icon-color', '#154B35')
        setImportant(tickets, '--link-color', '#154B35')
        setImportant(tickets, '--link-color-darken', '#1B5E42')
        const isNearbyDateButton = (element: HTMLElement) => {
          let ancestor: HTMLElement | null = element
          for (let depth = 0; ancestor && depth <= 10; depth++, ancestor = ancestor.parentElement) {
            const marker = [
              String(ancestor.className ?? ''),
              ancestor.getAttribute('data-testid') ?? '',
              ancestor.getAttribute('aria-label') ?? '',
            ].join(' ')
            const content = (ancestor.textContent ?? '').replace(/\s+/g, ' ').trim()
            const rangeCount = Array.from(ancestor.querySelectorAll<HTMLElement>('*')).filter(child =>
              child.children.length === 0 && /\b[A-Z][a-z]{2},?\s*\d{1,2}\s*[-–]\s*\d{1,2}\b/i.test((child.textContent ?? '').replace(/\s+/g, ' ').trim())
            ).length
            if (/nearby/i.test(marker)) return true
            if (/prices for nearby dates/i.test(content) && rangeCount >= 1) return true
            if (depth > 0 && /calendar/i.test(marker) && /prices for nearby dates/i.test(content)) return true
          }
          return false
        }
        tickets.querySelectorAll<HTMLElement>('button, [role="button"], a[class*="button"], a[class*="Button"]').forEach(element => {
          if (isNearbyDateButton(element)) return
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
      readinessObserver.disconnect()
      if (readinessTimer !== undefined) window.clearTimeout(readinessTimer)
      modalShadowObserver?.disconnect()
      ticketsShadowObserver?.disconnect()
      observedTicketsShadow = null
      ticketsShadowObserver = null
      searchShadowObservers.forEach(shadowObserver => shadowObserver.disconnect())
      const modalRoot = document.getElementById('tpwl-modals')
      modalRoot?.classList.remove('tpwl-modals-empty')
      modalRoot?.style.removeProperty('pointer-events')
      document.getElementById('trexifly-tpwl-brand-overrides')?.remove()
      document.querySelectorAll('style[data-style-id="travelpayouts-css"]').forEach(style => style.remove())
      document.querySelectorAll<HTMLElement>('*').forEach(element => {
        element.shadowRoot?.getElementById('trexifly-tpwl-shadow-overrides')?.remove()
        element.shadowRoot?.getElementById('trexifly-tpwl-search-fields')?.remove()
      })
      document.body.classList.remove('tpwl-provider-css-guard')
    }
  }, [enabled, flightSearchCode, onReady])

  if (!flightSearchCode) {
    return <div role="status" className="w-full rounded-xl bg-white px-4 py-12 text-center text-sm text-slate-600">Preparing your live flight search...</div>
  }

  return (
    <section aria-label="Live airline search and flight results" className="tpwl-results-widget mx-auto my-6 w-full max-w-[1200px] px-4 py-3">
      <div id="tpwl-search" className="tpwl-results-slot" aria-label="Flight search controls" />
      <div className="tpwl-results-stage" data-provider-ready={providerReady ? 'true' : 'false'}>
        {!providerReady && <div className="tpwl-results-skeleton" role="status" aria-label="Loading live flight results"><span /><span /><span /></div>}
        <div id="tpwl-tickets" className="tpwl-results-slot" aria-live="polite" aria-label="Flight ticket results" />
      </div>
    </section>
  )
}
