import { useMemo, useState } from 'react';
import { ArrowLeft, Copy, Printer } from 'lucide-react';
import { useLang } from '../lib/LangContext';
import { navigate, useRoute } from '../lib/router';
import { getRecords } from '../lib/store';
import { absoluteCertificateUrl, recordMatchesQuery, shortFingerprint } from '../lib/format';
import { CertificatePaper } from '../components/CertificatePaper';
import { QrCode } from '../components/QrCode';

export function CertificatePage() {
  const { t } = useLang();
  const route = useRoute();
  const records = useMemo(() => getRecords(), []);
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState('');

  const requested = route.query.get('fingerprint') || route.query.get('fp') || '';
  const idFromPath = route.path.startsWith('/certificate/') ? route.path.split('/')[2] : '';
  const lookupValue = decodeURIComponent(requested || idFromPath || '');

  const record = useMemo(() => {
    if (!lookupValue) return null;
    return records.find((r) => recordMatchesQuery(r, lookupValue)) || null;
  }, [records, lookupValue]);

  const copy = async () => {
    if (!record) return;
    const url = absoluteCertificateUrl(shortFingerprint(record));
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 3) return;
    navigate(`/certificate?fingerprint=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(1.6rem,4vw,2.8rem)]">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate(record ? `/registry/${record.id}` : '/explore')} className="btn btn-ghost">
            <ArrowLeft size={15} /> {record ? t('cert.back') : t('cta.lookup')}
          </button>
          {record && (
            <button type="button" onClick={() => navigate(`/editor?id=${record.id}`)} className="btn btn-ghost">
              {t('cert.edit')}
            </button>
          )}
        </div>
        {record && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="btn btn-ghost">
              <Copy size={15} /> {copied ? t('common.copied') : t('common.copy')}
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-primary">
              <Printer size={15} /> {t('common.print')}
            </button>
          </div>
        )}
      </div>

      {!lookupValue && (
        <div className="no-print mb-6 border border-[var(--line)] bg-[rgba(252,250,244,0.8)] p-5">
          <div className="eyebrow">{t('home.lookup.label')}</div>
          <form onSubmit={submit} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('home.lookup.placeholder')}
              className="field flex-1"
              spellCheck={false}
            />
            <button type="submit" className="btn btn-accent shrink-0">
              {t('cta.lookup')}
            </button>
          </form>
          <p className="mt-2 text-[0.72rem] text-[var(--ink-faint)]">{t('home.lookup.hint')}</p>
        </div>
      )}

      {record ? (
        <CertificatePaper record={record} />
      ) : (
        <article className="cert-paper">
          <span className="cert-corner left-[10px] top-[10px] border-l border-t" />
          <span className="cert-corner right-[10px] top-[10px] border-r border-t" />
          <span className="cert-corner bottom-[10px] left-[10px] border-b border-l" />
          <span className="cert-corner bottom-[10px] right-[10px] border-b border-r" />

          <div className="border-b border-[var(--line)] pb-3">
            <span className="text-[0.62rem] uppercase tracking-[0.26em] text-[var(--ink-muted)]">
              {t('cert.title')} · OriginMark
            </span>
          </div>

          <div className="mt-7">
            <div className="eyebrow">{t('cert.requested')}</div>
            <h1 className="fs-display mt-2 font-display text-[var(--ink)]">{t('cert.notFound')}</h1>
            <p className="mt-3 max-w-[58ch] text-[0.88rem] text-[var(--ink-muted)]">
              {lookupValue ? `${t('cert.notFoundLead')} ` : ''}
              {lookupValue && <span className="mono break-all text-[var(--ink-soft)]">{lookupValue}</span>}
            </p>
          </div>

          <div className="mt-6 grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-3">
            <div className="bg-[rgba(255,253,247,0.9)] px-4 py-3">
              <div className="text-[0.58rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">{t('cert.requested')}</div>
              <div className="mono mt-1 break-all text-[0.74rem] text-[var(--ink-soft)]">{lookupValue || '—'}</div>
            </div>
            <div className="bg-[rgba(255,253,247,0.9)] px-4 py-3">
              <div className="text-[0.58rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">{t('cert.status')}</div>
              <div className="mt-1 text-[0.85rem] text-[var(--seal-red)]">{t('cert.unavailable')}</div>
            </div>
            <div className="bg-[rgba(255,253,247,0.9)] px-4 py-3">
              <div className="text-[0.58rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">{t('cert.nextStep')}</div>
              <button type="button" onClick={() => navigate('/register')} className="mt-1 text-left text-[0.85rem] link-underline">
                {t('cert.nextStepValue')}
              </button>
            </div>
          </div>

          <p className="mt-6 max-w-[64ch] text-[0.78rem] leading-relaxed text-[var(--ink-faint)]">{t('cert.notFoundNote')}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="border border-[var(--line)] bg-[#fffdf7] p-1.5">
              <QrCode value={absoluteCertificateUrl(lookupValue || '—')} size={72} />
            </div>
            <button type="button" onClick={() => navigate('/explore')} className="btn btn-ghost no-print">
              {t('footer.explore')}
            </button>
          </div>
        </article>
      )}
    </div>
  );
}
