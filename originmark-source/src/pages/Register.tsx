import { useCallback, useMemo, useState } from 'react';
import { CheckCircle2, FileImage, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { useLang } from '../lib/LangContext';
import { navigate, useRoute } from '../lib/router';
import { addRecords, nextRegistrationNumber } from '../lib/store';
import { hashFile, toStoredImage } from '../lib/hash';
import { formatBytes, shortFingerprint, signatureFor, groupHash } from '../lib/format';
import type { RegistryRecord } from '../lib/types';

interface Staged {
  key: string;
  file: File;
  hash: string;
  fingerprintShort: string;
  size: number;
  width?: number;
  height?: number;
  thumb: string;
  status: 'hashing' | 'ready';
  title: string;
}

const LICENSES = ['All Rights Reserved', 'CC BY 4.0', 'CC BY-NC-ND 4.0', 'Commercial Exclusive', 'Editorial Use Only'];
const PACKAGES = ['Personal', 'Standard', 'Organisation'];

function titleFromName(name: string): string {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function RegisterPage() {
  const { t } = useLang();
  const route = useRoute();
  const initialPackage = route.query.get('package') || 'Standard';

  const [staged, setStaged] = useState<Staged[]>([]);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    author: '',
    holder: '',
    creator: '',
    license: LICENSES[0],
    scope: 'Ảnh số, xuất bản trực tuyến, in ấn và trưng bày thương mại',
    jurisdiction: 'Việt Nam',
    description: '',
    package: PACKAGES.includes(initialPackage) ? initialPackage : 'Standard',
    unlisted: false,
  });

  const update = (key: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || !files.length) return;
      setError('');
      const list = Array.from(files).slice(0, 30);
      const placeholders: Staged[] = list.map((file, i) => ({
        key: `${Date.now()}-${i}-${file.name}`,
        file,
        hash: '',
        fingerprintShort: '',
        size: file.size,
        thumb: '',
        status: 'hashing',
        title: titleFromName(file.name),
      }));
      setStaged((prev) => [...prev, ...placeholders]);

      for (let i = 0; i < list.length; i += 1) {
        const file = list[i];
        const key = placeholders[i].key;
        try {
          const digest = await hashFile(file);
          const thumb = await toStoredImage(file);
          setStaged((prev) =>
            prev.map((item) =>
              item.key === key
                ? {
                    ...item,
                    hash: digest.hash,
                    fingerprintShort: digest.fingerprintShort,
                    size: digest.size,
                    width: digest.width,
                    height: digest.height,
                    thumb,
                    status: 'ready',
                  }
                : item
            )
          );
        } catch {
          setStaged((prev) => prev.filter((item) => item.key !== key));
          setError(t('register.needFile'));
        }
      }
    },
    [t]
  );

  const readyCount = staged.filter((s) => s.status === 'ready').length;

  const canSubmit = useMemo(() => {
    if (!readyCount) return false;
    if (!form.author.trim()) return false;
    return staged.filter((s) => s.status === 'ready').every((s) => s.title.trim().length > 0);
  }, [readyCount, form.author, staged]);

  const submit = async () => {
    if (!canSubmit) {
      setError(!readyCount ? t('register.needFile') : t('register.needTitle'));
      return;
    }
    setSubmitting(true);
    setError('');

    try {
      const now = new Date();
      const issuedAt = now.toISOString();
      const issued: RegistryRecord[] = [];
      let seqBase = nextRegistrationNumber();

      const ready = staged.filter((s) => s.status === 'ready');
      ready.forEach((item, index) => {
        const id = index === 0 ? seqBase : bump(seqBase, index);
        const fingerprintShort = item.fingerprintShort || groupHash(item.hash).split('-').slice(0, 8).join('-');
        issued.push({
          id,
          registryType: 'Certificate of Authorship',
          status: 'Verified',
          chainStatus: 'Intact',
          title: item.title.trim(),
          subtitle: 'Hồ sơ chứng thực bản quyền hình ảnh',
          author: form.author.trim(),
          copyrightHolder: (form.holder.trim() || form.author).trim(),
          creator: form.creator.trim() || form.author.trim(),
          representative: 'OriginMark Registry',
          license: form.license,
          scope: form.scope,
          jurisdiction: form.jurisdiction,
          registeredAt: issuedAt,
          issuedAt,
          expiresAt: 'Perpetual',
          version: '1.0',
          image: item.thumb,
          thumbnail: item.thumb,
          fingerprintShort,
          hashAlgorithm: 'SHA-256',
          hash: item.hash,
          signature: signatureFor(item.hash, issuedAt),
          description: form.description.trim() || 'Tác phẩm được ghi nhận trong sổ đăng ký OriginMark bằng dấu vân tay SHA-256 của tệp gốc.',
          notes: [
            'Hồ sơ được tạo từ dấu vân tay SHA-256 của tệp gốc.',
            'Dấu vân tay dùng để đối chiếu tính toàn vẹn của tệp.',
          ],
          sourceFileName: item.file.name,
          fileSize: item.size,
          imageWidth: item.width,
          imageHeight: item.height,
          uploadedAt: issuedAt,
          package: form.package,
          tags: [],
          events: [
            { at: issuedAt, kind: 'register', label: 'Tải tệp và băm SHA-256' },
            { at: issuedAt, kind: 'issue', label: `Cấp hồ sơ ${id}` },
          ],
        });
      });

      addRecords(issued);
      setSubmitting(false);
      if (issued.length === 1) {
        navigate(`/certificate?fingerprint=${encodeURIComponent(shortFingerprint(issued[0]))}`);
      } else {
        navigate('/explore');
      }
    } catch (err) {
      setSubmitting(false);
      setError(err instanceof Error && err.message === 'QUOTA_EXCEEDED' ? t('register.quota') : t('register.quota'));
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(1.8rem,4.5vw,3.2rem)]">
      <div className="eyebrow">{t('register.eyebrow')}</div>
      <h1 className="fs-display mt-2 font-display text-[var(--ink)]">{t('register.title')}</h1>
      <p className="mt-2 max-w-[62ch] text-[0.9rem] text-[var(--ink-muted)]">{t('register.lead')}</p>

      <div className="mt-6 grid gap-[clamp(1.4rem,3.5vw,2.5rem)] lg:grid-cols-[1fr_1fr]">
        {/* 上传 */}
        <div className="min-w-0">
          <label
            htmlFor="register-input"
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void onFiles(e.dataTransfer.files);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center gap-2.5 border border-dashed px-4 py-9 text-center transition-colors ${
              dragging
                ? 'border-[var(--verdigris)] bg-[rgba(46,107,94,0.07)]'
                : 'border-[var(--line-strong)] bg-[rgba(252,250,244,0.6)]'
            }`}
          >
            <UploadCloud size={26} className="text-[var(--verdigris-deep)]" strokeWidth={1.5} />
            <span className="text-[0.9rem] text-[var(--ink-soft)]">{t('register.drop')}</span>
            <span className="text-[0.72rem] text-[var(--ink-faint)]">{t('register.dropHint')}</span>
            <input
              id="register-input"
              type="file"
              multiple
              accept="image/*"
              className="sr-only"
              onChange={(e) => void onFiles(e.target.files)}
            />
          </label>

          <p className="mt-2 text-[0.72rem] text-[var(--ink-faint)]">{t('register.batch')}</p>

          {staged.length > 0 && (
            <div className="mt-4 space-y-2">
              {staged.map((item, idx) => (
                <div key={item.key} className="flex items-start gap-3 border border-[var(--line)] bg-[rgba(252,250,244,0.75)] p-2.5">
                  <div className="h-14 w-14 shrink-0 overflow-hidden border border-[var(--line)] bg-[var(--paper-deep)]">
                    {item.thumb ? (
                      <img src={item.thumb} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-[var(--ink-faint)]">
                        <FileImage size={18} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <input
                      value={item.title}
                      onChange={(e) =>
                        setStaged((prev) =>
                          prev.map((s) => (s.key === item.key ? { ...s, title: e.target.value } : s))
                        )
                      }
                      className="field py-1 text-[0.82rem]"
                      aria-label={`${t('register.f.title')} ${idx + 1}`}
                    />
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.64rem] text-[var(--ink-faint)]">
                      <span className="truncate max-w-[12rem]">{item.file.name}</span>
                      <span>{formatBytes(item.size)}</span>
                      {item.status === 'hashing' ? (
                        <span className="inline-flex items-center gap-1 text-[var(--gold-deep)]">
                          <Loader2 size={11} className="animate-spin" /> {t('register.progress')}
                        </span>
                      ) : (
                        <span className="mono inline-flex items-center gap-1 text-[var(--verdigris-deep)]">
                          <CheckCircle2 size={11} /> {item.fingerprintShort.slice(0, 13)}…
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStaged((prev) => prev.filter((s) => s.key !== item.key))}
                    className="mt-1 shrink-0 text-[var(--ink-faint)] transition-colors hover:text-[var(--seal-red)]"
                    aria-label={t('common.delete')}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 表单 */}
        <div className="min-w-0">
          <div className="paper-card p-4 sm:p-5">
            <div className="eyebrow">{t('register.form.title')}</div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="f-author">
                  {t('register.f.author')}
                </label>
                <input
                  id="f-author"
                  value={form.author}
                  onChange={(e) => update('author', e.target.value)}
                  className="field"
                  placeholder="Nguyễn Minh Anh"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="f-holder">
                  {t('register.f.holder')}
                </label>
                <input
                  id="f-holder"
                  value={form.holder}
                  onChange={(e) => update('holder', e.target.value)}
                  className="field"
                  placeholder={form.author || 'OriginMark Studio'}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="f-creator">
                  {t('register.f.creator')}
                </label>
                <input id="f-creator" value={form.creator} onChange={(e) => update('creator', e.target.value)} className="field" />
              </div>
              <div>
                <label className="field-label" htmlFor="f-juri">
                  {t('register.f.jurisdiction')}
                </label>
                <input id="f-juri" value={form.jurisdiction} onChange={(e) => update('jurisdiction', e.target.value)} className="field" />
              </div>
              <div>
                <label className="field-label" htmlFor="f-license">
                  {t('register.f.license')}
                </label>
                <select id="f-license" value={form.license} onChange={(e) => update('license', e.target.value)} className="field">
                  {LICENSES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="f-package">
                  {t('register.f.package')}
                </label>
                <select id="f-package" value={form.package} onChange={(e) => update('package', e.target.value)} className="field">
                  {PACKAGES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="f-scope">
                  {t('register.f.scope')}
                </label>
                <input id="f-scope" value={form.scope} onChange={(e) => update('scope', e.target.value)} className="field" />
              </div>
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="f-desc">
                  {t('register.f.desc')}
                </label>
                <textarea
                  id="f-desc"
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  className="field"
                  rows={3}
                />
              </div>
            </div>

            {error && (
              <div className="mt-3 border border-[rgba(155,59,46,0.35)] bg-[rgba(155,59,46,0.06)] px-3 py-2 text-[0.78rem] text-[var(--seal-red)]">
                {error}
              </div>
            )}

            <button type="button" onClick={() => void submit()} disabled={submitting} className="btn btn-primary mt-4 w-full disabled:opacity-60">
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" /> {t('register.working')}
                </>
              ) : (
                <>
                  {t('register.submit')} {readyCount > 1 ? `· ${readyCount}` : ''}
                </>
              )}
            </button>

            <p className="mt-3 text-[0.7rem] leading-relaxed text-[var(--ink-faint)]">{t('tech.s1.d')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function bump(id: string, offset: number): string {
  const parts = id.split('-');
  const num = Number(parts[parts.length - 1]);
  parts[parts.length - 1] = String(num + offset).padStart(4, '0');
  return parts.join('-');
}
