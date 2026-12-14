import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useLang } from '../lib/LangContext';
import { navigate, useRoute } from '../lib/router';
import { getRecords } from '../lib/store';
import { formatDate, shortFingerprint } from '../lib/format';

const FILTERS = ['all', 'verified', 'pending', 'revoked'] as const;

export function ExplorePage() {
  const { t } = useLang();
  const route = useRoute();
  const records = useMemo(() => getRecords(), []);
  const [active, setActive] = useState<(typeof FILTERS)[number]>('all');
  const [q, setQ] = useState(route.query.get('q') || '');

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return records.filter((r) => {
      if (active === 'verified' && r.status !== 'Verified') return false;
      if (active === 'pending' && r.status !== 'Pending') return false;
      if (active === 'revoked' && r.status !== 'Revoked') return false;
      if (!needle) return true;
      return (
        r.title.toLowerCase().includes(needle) ||
        r.author.toLowerCase().includes(needle) ||
        r.copyrightHolder.toLowerCase().includes(needle) ||
        r.id.toLowerCase().includes(needle) ||
        r.hash.toLowerCase().includes(needle)
      );
    });
  }, [records, active, q]);

  const filterLabel: Record<string, string> = {
    all: t('explore.filter.all'),
    verified: t('explore.filter.verified'),
    pending: t('explore.filter.pending'),
    revoked: t('explore.filter.revoked'),
  };

  return (
    <div className="mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(1.8rem,4.5vw,3.2rem)]">
      <div className="eyebrow">{t('explore.title')}</div>
      <h1 className="fs-display mt-2 font-display text-[var(--ink)]">{t('explore.title')}</h1>
      <p className="mt-2 max-w-[60ch] text-[0.9rem] text-[var(--ink-muted)]">{t('explore.lead')}</p>

      <div className="mt-6 flex flex-col gap-3 border-y border-[var(--line)] py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setActive(f)}
              className={`border px-3 py-1.5 text-[0.76rem] transition-colors ${
                active === f
                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper-raised)]'
                  : 'border-[var(--line-strong)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
              }`}
            >
              {filterLabel[f]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-[320px]">
          <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('explore.searchPlaceholder')}
            className="field pl-8"
            spellCheck={false}
          />
        </div>
      </div>

      <div className="mt-3 text-[0.74rem] text-[var(--ink-faint)]">
        {filtered.length} {t('explore.count')}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 border border-dashed border-[var(--line-strong)] p-10 text-center text-[0.88rem] text-[var(--ink-muted)]">
          {t('explore.empty')}
        </div>
      ) : (
        <div className="mt-5 grid-auto">
          {filtered.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => navigate(`/registry/${r.id}`)}
              className="paper-card paper-card-hover group overflow-hidden text-left"
            >
              <div className="relative h-[180px] overflow-hidden bg-[var(--paper-deep)]">
                <img
                  src={r.thumbnail}
                  alt={r.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  loading="lazy"
                />
                <span
                  className={`absolute left-3 top-3 px-2 py-1 text-[0.56rem] uppercase tracking-[0.16em] ${
                    r.status === 'Verified'
                      ? 'bg-[rgba(46,107,94,0.92)] text-white'
                      : r.status === 'Pending'
                        ? 'bg-[rgba(176,141,87,0.92)] text-white'
                        : 'bg-[rgba(155,59,46,0.92)] text-white'
                  }`}
                >
                  {t(`status.${r.status}`)}
                </span>
              </div>
              <div className="p-4">
                <div className="mono text-[0.62rem] tracking-[0.1em] text-[var(--ink-faint)]">{r.id}</div>
                <h3 className="mt-1.5 font-display text-[1.16rem] leading-snug text-[var(--ink)]">{r.title}</h3>
                <div className="mt-1 text-[0.74rem] text-[var(--ink-muted)]">{r.copyrightHolder}</div>
                <div className="mt-3 flex items-center justify-between border-t border-dashed border-[var(--line)] pt-2">
                  <span className="mono text-[0.56rem] text-[var(--ink-faint)]">{shortFingerprint(r).slice(0, 13)}…</span>
                  <span className="text-[0.62rem] text-[var(--ink-faint)]">{formatDate(r.issuedAt)}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
