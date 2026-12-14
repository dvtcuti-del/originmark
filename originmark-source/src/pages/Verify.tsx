import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, UploadCloud } from 'lucide-react';
import { useLang } from '../lib/LangContext';
import { navigate } from '../lib/router';
import { getRecords } from '../lib/store';
import { hashFile, type FileDigest } from '../lib/hash';
import { formatBytes, formatHashFull, shortFingerprint } from '../lib/format';

export function VerifyPage() {
  const { t } = useLang();
  const records = useMemo(() => getRecords(), []);
  const [digest, setDigest] = useState<FileDigest | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const match = useMemo(() => {
    if (!digest) return null;
    return records.find((r) => r.hash.toUpperCase() === digest.hash.toUpperCase()) || null;
  }, [digest, records]);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setBusy(true);
    try {
      const d = await hashFile(file);
      setDigest(d);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[900px] px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(1.8rem,4.5vw,3.2rem)]">
      <div className="eyebrow">{t('verify.title')}</div>
      <h1 className="fs-display mt-2 font-display text-[var(--ink)]">{t('verify.title')}</h1>
      <p className="mt-2 max-w-[58ch] text-[0.9rem] text-[var(--ink-muted)]">{t('verify.lead')}</p>

      <label
        htmlFor="verify-input"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`mt-6 flex cursor-pointer flex-col items-center justify-center gap-3 border border-dashed px-4 py-10 text-center transition-colors ${
          dragging ? 'border-[var(--verdigris)] bg-[rgba(46,107,94,0.06)]' : 'border-[var(--line-strong)] bg-[rgba(252,250,244,0.6)]'
        }`}
      >
        <UploadCloud size={26} className="text-[var(--verdigris-deep)]" strokeWidth={1.5} />
        <span className="text-[0.9rem] text-[var(--ink-soft)]">{busy ? t('common.loading') : t('verify.drop')}</span>
        <span className="text-[0.72rem] text-[var(--ink-faint)]">{t('register.dropHint')}</span>
        <input
          id="verify-input"
          type="file"
          accept="image/*,.pdf,.tif,.tiff,.psd"
          className="sr-only"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </label>

      {digest && (
        <div className="mt-6 space-y-4">
          <div className="border border-[var(--line)] bg-[rgba(252,250,244,0.8)] p-4">
            <div className="eyebrow">{t('verify.ofFingerprint')}</div>
            <div className="fp-block mt-2 break-all text-[0.72rem] leading-relaxed">{formatHashFull(digest.hash)}</div>
            <div className="mt-2 text-[0.72rem] text-[var(--ink-faint)]">
              {digest.name} · {formatBytes(digest.size)}
            </div>
          </div>

          {match ? (
            <div className="border border-[rgba(46,107,94,0.35)] bg-[rgba(46,107,94,0.07)] p-5">
              <div className="flex items-center gap-2 text-[var(--verdigris-deep)]">
                <CheckCircle2 size={18} />
                <span className="text-[0.95rem] font-medium">{t('verify.match')}</span>
              </div>
              <p className="mt-2 text-[0.84rem] text-[var(--ink-soft)]">{t('verify.matchLead')}</p>
              <button
                type="button"
                onClick={() => navigate(`/registry/${match.id}`)}
                className="paper-card paper-card-hover mt-4 flex w-full items-center gap-3 p-3 text-left"
              >
                <img src={match.thumbnail} alt={match.title} className="h-16 w-16 shrink-0 object-cover" />
                <span className="min-w-0">
                  <span className="mono block text-[0.62rem] text-[var(--ink-faint)]">{match.id}</span>
                  <span className="block truncate font-display text-[1.1rem] text-[var(--ink)]">{match.title}</span>
                  <span className="block text-[0.72rem] text-[var(--ink-muted)]">{match.copyrightHolder}</span>
                </span>
              </button>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/certificate?fingerprint=${encodeURIComponent(shortFingerprint(match))}`)}
                  className="btn btn-primary"
                >
                  {t('common.certificate')}
                </button>
              </div>
            </div>
          ) : (
            <div className="border border-[rgba(155,59,46,0.3)] bg-[rgba(155,59,46,0.05)] p-5">
              <div className="flex items-center gap-2 text-[var(--seal-red)]">
                <AlertCircle size={18} />
                <span className="text-[0.95rem] font-medium">{t('verify.noMatch')}</span>
              </div>
              <p className="mt-2 text-[0.84rem] text-[var(--ink-soft)]">{t('verify.noMatchLead')}</p>
              <button type="button" onClick={() => navigate('/register')} className="btn btn-primary mt-4">
                {t('cta.register')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
