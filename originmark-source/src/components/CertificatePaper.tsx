import type { RegistryRecord } from '../lib/types';
import { useLang } from '../lib/LangContext';
import {
  absoluteCertificateUrl,
  createRightsNotice,
  formatBytes,
  formatDate,
  formatHashFull,
  shortFingerprint,
} from '../lib/format';
import { QrCode } from './QrCode';
import { getSettings } from '../lib/store';

function Stamp({ status }: { status: RegistryRecord['status'] }) {
  const label = status === 'Verified' ? 'VERIFIED' : status === 'Pending' ? 'PENDING' : 'REVOKED';
  return (
    <div className="seal-stamp h-[86px] w-[86px] text-[0.58rem] sm:h-[104px] sm:w-[104px] sm:text-[0.65rem]">
      <div>
        <div className="text-[0.9em] font-semibold">{label}</div>
        <div className="mt-1 text-[0.62em] tracking-[0.2em] opacity-80">ORIGINMARK</div>
        <div className="mt-1 text-[0.55em] tracking-[0.16em] opacity-70">SHA-256</div>
      </div>
    </div>
  );
}

function Corner({ pos }: { pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  const base = 'cert-corner';
  const map = {
    tl: 'left-[6px] top-[6px] border-l border-t sm:left-[10px] sm:top-[10px]',
    tr: 'right-[6px] top-[6px] border-r border-t sm:right-[10px] sm:top-[10px]',
    bl: 'left-[6px] bottom-[6px] border-l border-b sm:left-[10px] sm:bottom-[10px]',
    br: 'right-[6px] bottom-[6px] border-r border-b sm:right-[10px] sm:bottom-[10px]',
  };
  return <span className={`${base} ${map[pos]}`} aria-hidden />;
}

function Row({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <tr>
      <th>{label}</th>
      <td className={mono ? 'mono text-[0.78rem] break-all' : ''}>{value || '—'}</td>
    </tr>
  );
}

export function CertificatePaper({ record }: { record: RegistryRecord }) {
  const { t } = useLang();
  const settings = getSettings();
  const fingerprint = shortFingerprint(record);
  const verifyUrl = absoluteCertificateUrl(fingerprint);

  return (
    <article className="cert-paper">
      <Corner pos="tl" />
      <Corner pos="tr" />
      <Corner pos="bl" />
      <Corner pos="br" />

      <div
        className="watermark"
        style={{ right: '-4%', bottom: '-12%' }}
        aria-hidden
      >
        {new Date(record.issuedAt).getUTCFullYear()}
      </div>

      {/* 顶部机构条 */}
      <div className="flex flex-col gap-2 border-b border-[var(--line)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rotate-45 bg-[var(--gold)]" />
          <span className="text-[0.66rem] uppercase tracking-[0.28em] text-[var(--ink-muted)]">
            {settings.orgName} · {t('brand.tag')}
          </span>
        </div>
        <span className="mono text-[0.66rem] tracking-[0.12em] text-[var(--ink-faint)]">{record.registryType}</span>
      </div>

      {/* 标题 */}
      <div className="mt-6 flex flex-col gap-5 sm:mt-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="eyebrow">{t('cert.title')}</div>
          <h1 className="fs-display mt-2 font-display text-[var(--ink)]">{record.title}</h1>
          <p className="mt-3 max-w-[56ch] text-[0.86rem] leading-relaxed text-[var(--ink-muted)]">{t('cert.lead')}</p>
        </div>
        <div className="shrink-0 self-start">
          <Stamp status={record.status} />
        </div>
      </div>

      {/* 摘要三格 */}
      <div className="mt-6 grid grid-cols-1 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-3">
        {[
          { label: t('cert.regNo'), value: record.id, mono: true },
          { label: t('cert.status'), value: t(`status.${record.status}`) },
          { label: t('cert.issued'), value: formatDate(record.issuedAt) },
        ].map((cell) => (
          <div key={cell.label} className="bg-[rgba(255,253,247,0.9)] px-4 py-3">
            <div className="text-[0.6rem] uppercase tracking-[0.22em] text-[var(--ink-faint)]">{cell.label}</div>
            <div className={`mt-1 text-[0.92rem] text-[var(--ink)] ${cell.mono ? 'mono tracking-[0.06em] break-all' : ''}`}>
              {cell.value}
            </div>
          </div>
        ))}
      </div>

      {/* 主体：作品 + 档案 */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <div className="min-w-0">
          <figure className="relative border border-[var(--line-strong)] bg-[var(--paper-deep)] p-2">
            <img
              src={record.image}
              alt={record.title}
              className="block h-auto w-full object-cover"
              style={{ maxHeight: 380, objectFit: 'cover' }}
              loading="lazy"
            />
            <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 pb-1">
              <span className="mono text-[0.66rem] tracking-[0.08em] text-[var(--ink-muted)]">
                {record.imageWidth ? `${record.imageWidth} × ${record.imageHeight} px` : 'Digital capture'} ·{' '}
                {formatBytes(record.fileSize)}
              </span>
              <span className="flex gap-1.5">
                <span className="chip">{record.hashAlgorithm}</span>
                <span className={`chip ${record.chainStatus === 'Intact' ? 'chip-ok' : 'chip-warn'}`}>
                  {t(`chain.${record.chainStatus}`)}
                </span>
              </span>
            </figcaption>
          </figure>

          <div className="mt-4">
            <div className="eyebrow">{t('cert.artwork')}</div>
            <p className="mt-2 text-[0.84rem] leading-relaxed text-[var(--ink-soft)]">{record.description}</p>
          </div>
        </div>

        <aside className="min-w-0 border border-[var(--line)] bg-[rgba(255,253,247,0.72)] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="eyebrow">{t('cert.record')}</div>
            <span className={`chip ${record.status === 'Verified' ? 'chip-ok' : record.status === 'Revoked' ? 'chip-warn' : ''}`}>
              {t(`status.${record.status}`)}
            </span>
          </div>
          <h2 className="mt-2 font-display text-[1.35rem] leading-tight text-[var(--ink)]">{record.title}</h2>

          <table className="spec-table mt-3">
            <tbody>
              <Row label={t('cert.regNo')} value={record.id} mono />
              <Row label={t('cert.creator')} value={record.author} />
              <Row label={t('cert.holder')} value={record.copyrightHolder} />
              <Row label={t('cert.notice')} value={createRightsNotice(record)} />
              <Row label={t('cert.license')} value={record.license} />
              <Row label={t('cert.scope')} value={record.scope} />
              <Row label={t('cert.jurisdiction')} value={record.jurisdiction} />
              <Row label={t('cert.source')} value={record.sourceFileName || 'Embedded capture'} />
              <Row label={t('cert.registered')} value={formatDate(record.registeredAt, { time: true })} mono />
              <Row label={t('cert.signature')} value={record.signature} mono />
            </tbody>
          </table>
        </aside>
      </div>

      {/* 指纹面板 */}
      <div className="mt-6 border-y border-[var(--line-strong)] bg-[rgba(46,107,94,0.045)] px-4 py-5 text-center">
        <div className="eyebrow">{t('cert.fingerprint')}</div>
        <div className="fp-block mt-2 text-[clamp(0.82rem,2.4vw,1.12rem)] font-medium">{fingerprint}</div>
        <div className="mono mt-2 break-all text-[0.66rem] leading-relaxed text-[var(--ink-muted)]">
          {record.hashAlgorithm} · {formatHashFull(record.hash)}
        </div>
      </div>

      {/* 验证区 */}
      <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="text-[0.6rem] uppercase tracking-[0.22em] text-[var(--ink-faint)]">{t('cert.verifyAt')}</div>
          <a href={verifyUrl} className="mono link-underline mt-1 block break-all text-[0.7rem] leading-relaxed">
            {verifyUrl}
          </a>
          <div className="mt-3 text-[0.84rem] text-[var(--ink-soft)]">{settings.orgName}</div>
          <div className="text-[0.72rem] text-[var(--ink-muted)]">
            {t('cert.issued')}: {formatDate(record.issuedAt)} · {t('cert.expires')}: {t('cert.perpetual')}
          </div>
          <div className="text-[0.72rem] text-[var(--ink-muted)]">
            {t('cert.support')}:{' '}
            <a href={`mailto:${settings.supportEmail}`} className="link-underline">
              {settings.supportEmail}
            </a>
          </div>
        </div>
        <div className="shrink-0 self-start border border-[var(--line)] bg-[#fffdf7] p-2">
          <QrCode value={verifyUrl} size={96} />
          <div className="mt-1 text-center text-[0.55rem] uppercase tracking-[0.16em] text-[var(--ink-faint)]">QR</div>
        </div>
      </div>

      <div className="mt-6 border-t border-[var(--line)] pt-3 text-[0.66rem] leading-relaxed text-[var(--ink-faint)]">
        {t('cert.printNote')}
      </div>
    </article>
  );
}
