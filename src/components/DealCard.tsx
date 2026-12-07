import { PROVIDERS, type Badge, type Deal } from '../lib/data'
import { cx } from '../lib/cx'
import { usePrefs } from '../lib/prefs'
import { Icon } from './Icons'
import { ProviderMark, Stars } from './ui'

function BadgePill({ label }: { label: Badge }) {
  const tone =
    label === 'Cheapest'
      ? 'bg-[var(--bg-mint)] text-[var(--primary-green)]'
      : label === 'Fastest'
        ? 'bg-[var(--bg-mint)] text-[var(--primary-green)]'
        : 'bg-[var(--bg-mint)] text-[var(--primary-green)]'
  return (
    <span className={cx('rounded-pill px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide', tone)}>
      {label}
    </span>
  )
}

export function DealCard({ deal }: { deal: Deal }) {
  const { money } = usePrefs()
  const provider = PROVIDERS[deal.providerId]
  const cheapest = deal.badges.includes('Cheapest')

  return (
    <article
      className={cx(
        'trexifly-deal-card group relative overflow-hidden rounded-2xl border border-[var(--border-light)] bg-white p-4 text-[var(--text-dark)] shadow-sm transition hover:shadow-lg sm:p-5',
        cheapest ? 'ring-1 ring-[var(--primary-green)]/20' : '',
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-start gap-3 sm:w-[52%]">
          <ProviderMark providerId={deal.providerId} />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-[var(--primary-green-dark)]">{provider.name}</span>
              {deal.badges.map((badge) => (
                <BadgePill key={badge} label={badge} />
              ))}
            </div>

            <p className="mt-1 truncate text-[13px] text-[var(--text-dark)]">{deal.title}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)]">
              <Icon name="clock" className="size-3" />
              {deal.subtitle}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded-pill bg-[var(--bg-mint)] px-2 py-0.5 font-semibold text-[var(--primary-green)]">
                {deal.score.toFixed(1)}
              </span>
              <span className="text-[var(--text-muted)]">{deal.reviews.toLocaleString()} reviews</span>
              <Stars count={deal.stars} className="text-[var(--primary-green)]" />
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {deal.perks.map((perk) => (
                <span
                  key={perk}
                  className="flex items-center gap-1 rounded-pill border border-[var(--border-light)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]"
                >
                  <Icon name="check" className="size-2.5 text-[var(--primary-green)]" strokeWidth={2.6} />
                  {perk}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-[var(--border-light)] pt-3 sm:w-[48%] sm:justify-end sm:border-0 sm:pt-0">
          <div className="text-right sm:mr-1">
            <p className="text-[10px] text-[var(--text-muted)] line-through">{money(deal.wasPrice)}</p>
            <p className="font-display text-xl font-semibold leading-tight text-[var(--text-dark)]">{money(deal.price)}</p>
            <p className="text-[10px] text-[var(--text-muted)]">{deal.priceUnit}</p>
          </div>

          {/* Affiliate redirect target — swap via buildAffiliateUrl in src/lib/affiliates.ts */}
          {deal.affiliateUrl ? <a
            href={deal.affiliateUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            data-affiliate-provider={deal.providerId}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-gold)] px-4 py-2.5 text-[13px] font-semibold text-[var(--primary-green-dark)] transition hover:bg-[var(--accent-gold-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--primary-green)] active:translate-y-px"
          >
            View Deal
            <Icon name="arrowUpRight" className="size-3.5" strokeWidth={2.2} />
          </a> : <span className="text-xs font-semibold text-[var(--text-muted)]">No verified partner link currently available.</span>}
        </div>
      </div>
    </article>
  )
}
