import { klookCatalog, isPromoActive, type KlookProduct } from '../data/klookCatalog'

type KlookCategory = keyof typeof klookCatalog

const sectionCopy: Record<KlookCategory, { eyebrow: string; title: string; intro: string }> = {
  stays: { eyebrow: 'Featured Klook stay', title: 'More places to stay', intro: 'Explore a featured Klook property alongside the live hotel options above.' },
  transfers: { eyebrow: 'Klook transport passes & transfers', title: 'More ways to get around', intro: 'Browse rail passes, airport connections and city transport products from Klook.' },
  tours: { eyebrow: 'Klook attractions & experiences', title: 'Explore experiences', intro: 'Compare selected attractions, admission tickets and guided experiences.' },
}

function KlookProductCard({ product }: { product: KlookProduct }) {
  const promoActive = product.promo ? isPromoActive(product.promo.validUntil) : false
  return (
    <article className="flex h-full flex-col rounded-xl border border-[var(--border-light)] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--primary-green)] hover:shadow-md dark:border-[#355747] dark:bg-[#14251F]">
      <div className="relative aspect-[16/10] shrink-0 overflow-hidden rounded-t-xl bg-[var(--bg-mint)] dark:bg-[#1B3028]">
        <img src={product.image} alt={product.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        <span className="absolute left-2 top-2 rounded-full bg-[#14251F]/90 px-2.5 py-1 text-[10px] font-bold text-white">{product.country} · {product.city}</span>
        {promoActive && product.promo && <span className="absolute right-2 top-2 rounded-full bg-[#D4AF37] px-2.5 py-1 text-[10px] font-extrabold text-[#14251F]">{product.promo.discount}</span>}
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="text-sm font-extrabold leading-5 text-slate-900 dark:text-white">{product.title}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-semibold text-slate-500 dark:text-slate-300">
          <span>{product.instantConfirmation ? 'Instant confirmation' : 'Confirmation required'}</span>
          <span aria-hidden="true">·</span><span>Indicative price</span>
        </div>
        {promoActive && product.promo && <div className="mt-3 rounded-lg border border-[#D4AF37]/50 bg-amber-50 p-2.5 dark:bg-[#302B1B]">
          <p className="text-[11px] font-extrabold text-[#8A6410] dark:text-[#F2D889]">Code: {product.promo.code}</p>
          <p className="mt-0.5 text-[10px] leading-4 text-slate-600 dark:text-slate-300">{product.promo.note}</p>
        </div>}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
          <div><p className="text-[10px] text-slate-500 dark:text-slate-400">From</p><p className="text-xl font-black tracking-tight text-slate-900 dark:text-white">${product.price.toFixed(2)} <span className="text-[10px] font-semibold">USD</span></p></div>
          <a href={product.affiliateUrl} target="_blank" rel="noopener noreferrer nofollow sponsored" className="inline-flex min-h-10 items-center rounded-lg bg-[var(--primary-green)] px-3.5 py-2 text-[11px] font-extrabold text-white transition hover:bg-[var(--primary-green-dark)]">View deal <span aria-hidden="true" className="ml-1">↗</span></a>
        </div>
        <p className="mt-3 text-[9px] leading-4 text-slate-500 dark:text-slate-400">Indicative price in USD. Final availability, promo code eligibility, and booking are confirmed on Klook.</p>
      </div>
    </article>
  )
}

export function KlookCatalogSection({ category }: { category: KlookCategory }) {
  const products = klookCatalog[category]
  const copy = sectionCopy[category]
  return (
    <section data-klook-catalog-ready aria-label={copy.title} className="mt-7 rounded-2xl border border-[var(--border-light)] bg-white/80 p-4 text-slate-900 shadow-sm [html[data-theme=dark]_&]:!border-[#355747] [html[data-theme=dark]_&]:!bg-[#14251F] [html[data-theme=dark]_&]:!text-[#E8F0EC] sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[var(--primary-green)] [html[data-theme=dark]_&]:!text-[#F0D77A]">{copy.eyebrow}</p><h2 className="mt-1 text-lg font-extrabold text-slate-900 [html[data-theme=dark]_&]:!text-[#E8F0EC]">{copy.title}</h2><p className="mt-1 text-xs text-slate-600 [html[data-theme=dark]_&]:!text-[#C8D7D0]">{copy.intro}</p></div>
        <span className="rounded-full bg-[var(--bg-mint)] px-3 py-1.5 text-[10px] font-bold text-[var(--primary-green)] [html[data-theme=dark]_&]:!bg-[#24382F] [html[data-theme=dark]_&]:!text-[#F0D77A]">{products.length} selected products</span>
      </div>
      <div className="grid items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-3">{products.map(product => <KlookProductCard key={product.id} product={product}/>)}</div>
    </section>
  )
}
