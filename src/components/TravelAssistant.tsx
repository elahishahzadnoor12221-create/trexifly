import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'

type ChatMessage = { role: 'user' | 'assistant'; content: string; provider?: string }

const CONNECTION_FALLBACK = "Sorry, I'm having trouble connecting right now. Please try again or click WhatsApp for instant booking help."

export function TravelAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const welcomeLoaded = useRef(false)

  useEffect(() => {
    if (!open || welcomeLoaded.current) return
    welcomeLoaded.current = true
    let active = true
    fetch('/api/ai-chat', { method: 'GET', headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000) })
      .then(async (response) => {
        if (!response.ok) throw new Error('Welcome request failed')
        const data = await response.json() as { reply?: string }
        if (active && data.reply?.trim()) setMessages([{ role: 'assistant', content: data.reply.trim() }])
      })
      .catch(() => {
        if (active) setMessages([{ role: 'assistant', content: 'Welcome to Trexifly! How can I help plan your next journey?' }])
      })
    return () => { active = false }
  }, [open])

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = input.trim()
    if (!message || busy) return
    setInput('')
    setMessages((current) => [...current, { role: 'user', content: message }])
    setBusy(true)
    try {
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
        signal: AbortSignal.timeout(50000),
      })
      const responseText = await response.text()
      let data: { reply?: string; provider?: string } | null = null
      if (response.headers.get('content-type')?.toLowerCase().includes('application/json') && responseText.trim()) {
        try { data = JSON.parse(responseText) as { reply?: string; provider?: string } } catch { data = null }
      }
      const reply = response.ok ? data?.reply?.trim() : ''
      setMessages((current) => [...current, { role: 'assistant', content: reply || CONNECTION_FALLBACK, provider: reply ? data?.provider : undefined }])
    } catch {
      setMessages((current) => [...current, { role: 'assistant', content: CONNECTION_FALLBACK }])
    } finally {
      setBusy(false)
    }
  }

  return createPortal(
    <div className="pointer-events-none fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-[1000] flex flex-col items-end gap-3 [&>*]:pointer-events-auto">
      {open && <section aria-label="Trexifly AI travel assistant" className="flex h-[min(76vh,620px)] max-h-[calc(100vh-10rem)] w-[min(92vw,390px)] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[var(--primary-green)] bg-white shadow-[0_24px_80px_rgba(13,56,41,0.25)]">
        <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#134E3A] to-[#0D3829] px-4 py-4 text-white">
          <div><p className="text-xs font-bold uppercase tracking-[.14em] text-white">Trexifly AI</p><h2 className="text-base font-extrabold">Travel assistant</h2><p className="mt-0.5 text-[11px] text-white">Multilingual AI travel advisor</p></div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close travel assistant" className="rounded-full bg-white/15 px-3 py-2 text-sm font-bold hover:bg-white/25">×</button>
        </header>
        <div className="flex-1 space-y-3 overflow-y-auto bg-[#F4F8F6] p-3" aria-live="polite">
          {messages.map((item, index) => <div key={index} className={item.role === 'user' ? 'ml-8 rounded-2xl rounded-br-sm bg-[#134E3A] px-3 py-2.5 text-sm leading-6 text-white' : 'mr-5 rounded-2xl rounded-bl-sm border border-[#E2ECE8] bg-white px-3 py-2.5 text-sm leading-6 text-slate-700'}>{item.content}{item.provider && <span className="mt-1 block text-[10px] text-slate-400">{item.provider === 'gemini' ? 'Gemini AI' : item.provider === 'openrouter-free' ? 'Free model' : 'AI assistant'}</span>}</div>)}
          {busy && <p className="mr-8 rounded-2xl bg-white px-3 py-2.5 text-xs text-slate-500">Thinking…</p>}
        </div>
        <form onSubmit={sendMessage} className="flex items-end gap-2 border-t border-[#E2ECE8] bg-white p-3">
          <label className="sr-only" htmlFor="trexifly-ai-message">Ask a travel question</label>
          <textarea id="trexifly-ai-message" rows={2} maxLength={2000} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about your next trip…" className="max-h-28 min-h-11 flex-1 resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#134E3A]" />
          <button type="submit" disabled={busy || !input.trim()} className="rounded-xl bg-[#134E3A] px-4 py-3 text-sm font-bold text-white hover:bg-[#0D3829] disabled:cursor-not-allowed disabled:opacity-50">Send</button>
        </form>
      </section>}
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close AI travel assistant' : 'Open AI travel assistant'} className="flex items-center gap-2 rounded-full bg-[#D4AF37] px-5 py-3.5 text-sm font-extrabold text-[#0D3829] shadow-[0_12px_32px_rgba(19,78,58,.25)] transition hover:-translate-y-0.5 hover:bg-[#C59B27] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#134E3A]"><span aria-hidden="true">✦</span> AI Travel Assistant</button>
    </div>,
    document.body
  )
}
