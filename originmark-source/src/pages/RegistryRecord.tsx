import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Copy, Download, FileText, Printer } from 'lucide-react';
import { useLang } from '../lib/LangContext';
import { navigate, useRoute } from '../lib/router';
import { getRecord, getRecords, getSettings } from '../lib/store';
import {
  absoluteCertificateUrl,
  absoluteRecordUrl,
  createRightsNotice,
  formatBytes,
  formatDate,
  formatHashFull,
  shortFingerprint,
} from '../lib/format';
import { QrCode } from '../components/QrCode';

export function RegistryRecordPage() {
  const { t } = useLang();
  const route = useRoute();
  const id = useMemo(() => decodeURIComponent(route.path.split('/')[2] || ''), [route.path]);
  const record = useMemo(() => getRecord(id), [id]);
  const others = useMemo(() => getRecords().filter((r) => r.id !== id).slice(0, 3), [id]);
  const settings = getSettings();
  const [copied, setCopied] = useState('');

  if (!record) {
    return (
      <div className="mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] py-16">
        <div className="eyebrow">{t('rec.eyebrow')}</div>
        <h1 className="fs-display mt-2 font-display">{t('cert.notFound')}</h1>
        <p className="mt-3 text-[0.9rem] text-[var(--ink-muted)]">
          <span className="mono break-all">{id || '—'}</span>
        </p>
        <button type="button" onClick={() => navigate('/explore')} className="btn btn-ghost mt-6">
          <ArrowLeft size={15} /> {t('footer.explore')}
        </button>
      </div>
    );
  }

  const certUrl = absoluteCertificateUrl(shortFingerprint(record));
  const recUrl = absoluteRecordUrl(record.id);

  const copy = async (value: string, tag: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(tag);
      window.setTimeout(() => setCopied(''), 2000);
    } catch {
      setCopied('');
    }
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(1.6rem,4vw,2.8rem)]">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => navigate('/explore')} className="btn btn-ghost">
          <ArrowLeft size={15} /> {t('footer.explore')}
        </button>
        <button type="button" onClick={() => navigate(`/certificate?fingerprint=${encodeURIComponent(shortFingerprint(record))}`)} className="btn btn-primary">
          <Printer size={15} /> {t('common.certificate')}
        </button>
      </div>

      <div className="grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[1.35fr_1fr]">
        <div className="min-w-0">
          <div className="eyebrow">{t('rec.eyebrow')}</div>
          <h1 className="fs-display mt-2 font-display text-[var(--ink)]">{record.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="mono text-[0.72rem] tracking-[0.1em] text-[var(--ink-muted)]">{record.id}</span>
            <span className={`chip ${record.status === 'Verified' ? 'chip-ok' : record.status === 'Revoked' ? 'chip-warn' : ''}`}>
              {t(`status.${record.status}`)}
            </span>
            <span className={`chip ${record.chainStatus === 'Intact' ? 'chip-ok' : 'chip-warn'}`}>
              {t(`chain.${record.chainStatus}`)}
            </span>
          </div>

          <figure className="mt-5 border border-[var(--line)] bg-[var(--paper-deep)] p-2">
            <img src={record.image} alt={record.title} className="block w-full object-cover" style={{ maxHeight: 520 }} />
            <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 pb-1 text-[0.7rem] text-[var(--ink-muted)]">
              <span className="mono">
                {record.imageWidth ? `${record.imageWidth} × ${record.imageHeight} px` : 'Digital capture'} ·{' '}
                {formatBytes(record.fileSize)}
              </span>
              <span className="mono">{record.sourceFileName}</span>
            </figcaption>
          </figure>

          <p className="mt-4 text-[0.9rem] leading-relaxed text-[var(--ink-soft)]">{record.description}</p>

          <section className="mt-7">
            <div className="eyebrow flex items-center gap-2">
              <CheckCircle2 size={13} className="text-[var(--verdigris)]" /> {t('cert.integrity')}
            </div>
            <div className="mt-3 border border-[rgba(46,107,94,0.3)] bg-[rgba(46,107,94,0.06)] p-4">
              <p className="text-[0.84rem] text-[var(--verdigris-deep)]">{t('rec.integrityOk')}</p>
              <div className="fp-block mt-2 break-all text-[0.72rem] leading-relaxed">{formatHashFull(record.hash)}</div>
            </div>
          </section>

          <section className="mt-7">
            <div className="eyebrow">{t('cert.timeline')}</div>
            <div className="mt-4 space-y-5">
              {record.events.map((ev) => (
                <div key={ev.at + ev.label} className="timeline-item">
                  <div className="mono text-[0.66rem] tracking-[0.08em] text-[var(--ink-faint)]">
                    {formatDate(ev.at, { time: true })}
                  </div>
                  <div className="mt-1 text-[0.88rem] text-[var(--ink-soft)]">{ev.label}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-5">
          <div className="paper-card p-4">
            <div className="eyebrow">{t('rec.metadata')}</div>
            <table className="spec-table mt-2">
              <tbody>
                <tr>
                  <th>{t('cert.regNo')}</th>
                  <td className="mono break-all">{record.id}</td>
                </tr>
                <tr>
                  <th>{t('cert.creator')}</th>
                  <td>{record.author}</td>
                </tr>
                <tr>
                  <th>{t('cert.holder')}</th>
                  <td>{record.copyrightHolder}</td>
                </tr>
                <tr>
                  <th>{t('cert.notice')}</th>
                  <td>{createRightsNotice(record)}</td>
                </tr>
                <tr>
                  <th>{t('cert.license')}</th>
                  <td>{record.license}</td>
                </tr>
                <tr>
                  <th>{t('cert.scope')}</th>
                  <td>{record.scope}</td>
                </tr>
                <tr>
                  <th>{t('cert.jurisdiction')}</th>
                  <td>{record.jurisdiction}</td>
                </tr>
                <tr>
                  <th>{t('cert.registered')}</th>
                  <td className="mono">{formatDate(record.registeredAt, { time: true })}</td>
                </tr>
                <tr>
                  <th>{t('cert.expires')}</th>
                  <td>{t('cert.perpetual')}</td>
                </tr>
                <tr>
                  <th>{t('cert.version')}</th>
                  <td className="mono">{record.version}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="paper-card p-4">
            <div className="eyebrow">{t('cert.statement')}</div>
            <a href={recUrl} className="mono link-underline mt-2 block break-all text-[0.7rem] leading-relaxed">
              {recUrl}
            </a>
            <div className="mt-4 flex items-center gap-3">
              <div className="border border-[var(--line)] bg-[#fffdf7] p-1.5">
                <QrCode value={certUrl} size={82} />
              </div>
              <div className="min-w-0">
                <div className="text-[0.68rem] text-[var(--ink-faint)]">{t('cert.verifyAt')}</div>
                <a href={certUrl} className="mono link-underline block break-all text-[0.66rem] leading-relaxed">
                  {certUrl}
                </a>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => copy(certUrl, 'cert')} className="btn btn-ghost">
                <Copy size={14} /> {copied === 'cert' ? t('common.copied') : t('cert.certificate')}
              </button>
              <button type="button" onClick={downloadJson} className="btn btn-ghost">
                <Download size={14} /> JSON
              </button>
            </div>
          </div>

          <div className="paper-card p-4">
            <div className="eyebrow">{t('cert.issuer')}</div>
            <div className="mt-2 text-[0.86rem] text-[var(--ink)]">{settings.orgName}</div>
            <div className="text-[0.74rem] leading-relaxed text-[var(--ink-muted)]">{settings.address}</div>
            <a href={`mailto:${settings.supportEmail}`} className="link-underline mt-1 inline-block text-[0.74rem]">
              {settings.supportEmail}
            </a>
            <div className="mono mt-3 text-[0.66rem] text-[var(--ink-faint)]">{record.signature}</div>
          </div>
        </aside>
      </div>

      {others.length > 0 && (
        <section className="mt-12 border-t border-[var(--line)] pt-8">
          <div className="eyebrow">{t('home.section.recent')}</div>
          <div className="mt-4 grid-auto">
            {others.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => navigate(`/registry/${r.id}`)}
                className="paper-card paper-card-hover flex items-center gap-3 p-3 text-left"
              >
                <img src={r.thumbnail} alt={r.title} className="h-14 w-14 shrink-0 object-cover" loading="lazy" />
                <span className="min-w-0">
                  <span className="block truncate font-display text-[1rem] text-[var(--ink)]">{r.title}</span>
                  <span className="mono block text-[0.62rem] text-[var(--ink-faint)]">{r.id}</span>
                </span>
                <FileText size={15} className="ml-auto shrink-0 text-[var(--ink-faint)]" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
