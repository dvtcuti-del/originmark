import { useEffect, useMemo, useState } from 'react';
import { Check, Download, ExternalLink, Fingerprint, Plus, Save, ShieldAlert } from 'lucide-react';
import { useLang } from '../lib/LangContext';
import { navigate } from '../lib/router';
import { getRecord, getRecords, getSession, updateRecord } from '../lib/store';
import { formatDate, formatHashFull, shortFingerprint } from '../lib/format';
import type { RecordEvent, RegistryRecord } from '../lib/types';

const LICENSES = ['All Rights Reserved', 'CC BY 4.0', 'CC BY-NC-ND 4.0', 'Commercial Exclusive', 'Editorial Use Only'];
const STATUSES: RegistryRecord['status'][] = ['Verified', 'Pending', 'Revoked'];
const CHAINS: RegistryRecord['chainStatus'][] = ['Intact', 'Review', 'Pending'];
const KINDS: RecordEvent['kind'][] = ['register', 'issue', 'verify', 'update', 'renew'];

interface FormState {
  title: string;
  author: string;
  copyrightHolder: string;
  creator: string;
  license: string;
  scope: string;
  jurisdiction: string;
  description: string;
  status: RegistryRecord['status'];
  chainStatus: RegistryRecord['chainStatus'];
  tags: string;
}

function toForm(record: RegistryRecord | null): FormState {
  return {
    title: record?.title ?? '',
    author: record?.author ?? '',
    copyrightHolder: record?.copyrightHolder ?? '',
    creator: record?.creator ?? '',
    license: record?.license ?? LICENSES[0],
    scope: record?.scope ?? '',
    jurisdiction: record?.jurisdiction ?? 'Việt Nam',
    description: record?.description ?? '',
    status: record?.status ?? 'Verified',
    chainStatus: record?.chainStatus ?? 'Intact',
    tags: (record?.tags ?? []).join(', '),
  };
}

export function EditorPage() {
  const { t } = useLang();
  const [session] = useState(() => getSession());
  const [records, setRecords] = useState<RegistryRecord[]>(() => getRecords());
  const [selectedId, setSelectedId] = useState<string>(() => getRecords()[0]?.id ?? '');
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState<FormState>(() => toForm(getRecords()[0] ?? null));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [eventForm, setEventForm] = useState({ kind: 'update' as RecordEvent['kind'], label: '', at: '' });

  const record = useMemo(() => records.find((r) => r.id === selectedId) ?? null, [records, selectedId]);

  useEffect(() => {
    setForm(toForm(record));
    setSaved(false);
    setError('');
  }, [record]);

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) => `${r.id} ${r.title} ${r.copyrightHolder}`.toLowerCase().includes(q));
  }, [records, filter]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const save = () => {
    if (!record) return;
    if (!form.title.trim()) {
      setError(t('register.needTitle'));
      return;
    }
    const patch: Partial<RegistryRecord> = {
      title: form.title.trim(),
      author: form.author.trim(),
      copyrightHolder: form.copyrightHolder.trim(),
      creator: form.creator.trim(),
      license: form.license,
      scope: form.scope.trim(),
      jurisdiction: form.jurisdiction.trim(),
      description: form.description.trim(),
      status: form.status,
      chainStatus: form.chainStatus,
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      events: [
        ...record.events,
        { at: new Date().toISOString(), kind: 'update', label: `${t('editor.saved')} · ${session?.name ?? ''}`.trim() },
      ],
    };
    const next = updateRecord(record.id, patch);
    if (next) {
      setRecords(getRecords());
      setSaved(true);
      setError('');
      window.setTimeout(() => setSaved(false), 2600);
    }
  };

  const addEvent = () => {
    if (!record) return;
    if (!eventForm.label.trim()) {
      setError(t('editor.eventNeedLabel'));
      return;
    }
    const at = eventForm.at ? new Date(eventForm.at).toISOString() : new Date().toISOString();
    const events = [...record.events, { at, kind: eventForm.kind, label: eventForm.label.trim() }].sort(
      (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
    );
    updateRecord(record.id, { events });
    setRecords(getRecords());
    setEventForm({ kind: 'update', label: '', at: '' });
    setSaved(true);
    setError('');
    window.setTimeout(() => setSaved(false), 2600);
  };

  const exportJson = () => {
    if (!record) return;
    const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.id}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!session) {
    return (
      <div className="mx-auto w-full max-w-[640px] px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(3rem,8vw,6rem)]">
        <div className="paper-card p-[clamp(1.4rem,4vw,2.2rem)] text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center border border-[var(--line-strong)] text-[var(--seal-red)]">
            <ShieldAlert size={20} strokeWidth={1.5} />
          </span>
          <h1 className="mt-5 font-display text-[1.7rem] text-[var(--ink)]">{t('editor.title')}</h1>
          <p className="mx-auto mt-2 max-w-[38ch] text-[0.88rem] leading-relaxed text-[var(--ink-muted)]">{t('editor.gate')}</p>
          <button type="button" onClick={() => navigate('/admin')} className="btn btn-primary mt-6">
            {t('editor.gateCta')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(1.8rem,4vw,3rem)]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="eyebrow">{t('footer.col.workspace')}</div>
          <h1 className="fs-heading mt-2 font-display text-[var(--ink)]">{t('editor.title')}</h1>
          <p className="mt-2 max-w-[60ch] text-[0.86rem] text-[var(--ink-muted)]">{t('editor.lead')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip chip-ok">
            {session.name} · {t(`admin.role.${session.role}`)}
          </span>
          {record && (
            <button type="button" onClick={() => navigate(`/certificate?fingerprint=${encodeURIComponent(shortFingerprint(record))}`)} className="btn btn-ghost">
              {t('editor.view')} <ExternalLink size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[300px_1fr]">
        {/* 左：列表 */}
        <aside className="paper-card h-fit p-3">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={t('editor.filter')}
            className="field w-full"
            aria-label={t('editor.list')}
          />
          <div className="mt-2 max-h-[420px] overflow-y-auto pr-1">
            {visible.length === 0 && <p className="px-1 py-6 text-center text-[0.8rem] text-[var(--ink-faint)]">{t('editor.empty')}</p>}
            {visible.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedId(r.id)}
                className={`mt-1 block w-full border px-2.5 py-2 text-left transition-colors ${
                  r.id === selectedId
                    ? 'border-[var(--verdigris)] bg-[rgba(46,107,94,0.07)]'
                    : 'border-transparent hover:border-[var(--line)]'
                }`}
              >
                <div className="mono text-[0.6rem] tracking-[0.08em] text-[var(--ink-faint)]">{r.id}</div>
                <div className="mt-0.5 truncate text-[0.82rem] text-[var(--ink)]">{r.title}</div>
                <div className="mt-0.5 truncate text-[0.68rem] text-[var(--ink-muted)]">{r.copyrightHolder}</div>
              </button>
            ))}
          </div>
        </aside>

        {/* 右：表单 */}
        {record ? (
          <div className="min-w-0 space-y-5">
            <section className="paper-card p-[clamp(1rem,2.6vw,1.6rem)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
                <div className="flex items-center gap-2">
                  <Fingerprint size={15} className="text-[var(--verdigris-deep)]" />
                  <span className="mono text-[0.68rem] text-[var(--ink-muted)]">{record.id}</span>
                  <span className={`chip ${record.status === 'Verified' ? 'chip-ok' : 'chip-warn'}`}>{t(`status.${record.status}`)}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={exportJson} className="btn btn-ghost">
                    {t('editor.exportJson')} <Download size={14} />
                  </button>
                  <button type="button" onClick={save} className="btn btn-primary">
                    <Save size={14} /> {t('common.save')}
                  </button>
                </div>
              </div>

              {saved && (
                <div className="mt-3 border border-[rgba(46,107,94,0.35)] bg-[rgba(46,107,94,0.07)] px-3 py-2 text-[0.78rem] text-[var(--verdigris-deep)]">
                  <Check size={13} className="mr-1 inline" /> {t('editor.saved')}
                </div>
              )}
              {error && (
                <div className="mt-3 border border-[rgba(155,59,46,0.35)] bg-[rgba(155,59,46,0.06)] px-3 py-2 text-[0.78rem] text-[var(--seal-red)]">
                  {error}
                </div>
              )}

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="ed-title">{t('register.f.title')}</label>
                  <input id="ed-title" value={form.title} onChange={(e) => update('title', e.target.value)} className="field" />
                </div>
                <div>
                  <label className="field-label" htmlFor="ed-author">{t('register.f.author')}</label>
                  <input id="ed-author" value={form.author} onChange={(e) => update('author', e.target.value)} className="field" />
                </div>
                <div>
                  <label className="field-label" htmlFor="ed-holder">{t('register.f.holder')}</label>
                  <input id="ed-holder" value={form.copyrightHolder} onChange={(e) => update('copyrightHolder', e.target.value)} className="field" />
                </div>
                <div>
                  <label className="field-label" htmlFor="ed-creator">{t('register.f.creator')}</label>
                  <input id="ed-creator" value={form.creator} onChange={(e) => update('creator', e.target.value)} className="field" />
                </div>
                <div>
                  <label className="field-label" htmlFor="ed-license">{t('register.f.license')}</label>
                  <select id="ed-license" value={form.license} onChange={(e) => update('license', e.target.value)} className="field">
                    {LICENSES.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="ed-status">{t('editor.status')}</label>
                  <select id="ed-status" value={form.status} onChange={(e) => update('status', e.target.value as FormState['status'])} className="field">
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{t(`status.${s}`)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="ed-chain">{t('editor.chain')}</label>
                  <select id="ed-chain" value={form.chainStatus} onChange={(e) => update('chainStatus', e.target.value as FormState['chainStatus'])} className="field">
                    {CHAINS.map((c) => (
                      <option key={c} value={c}>{t(`chain.${c}`)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="ed-jur">{t('register.f.jurisdiction')}</label>
                  <input id="ed-jur" value={form.jurisdiction} onChange={(e) => update('jurisdiction', e.target.value)} className="field" />
                </div>
                <div>
                  <label className="field-label" htmlFor="ed-tags">Tags</label>
                  <input id="ed-tags" value={form.tags} onChange={(e) => update('tags', e.target.value)} className="field" placeholder="nhiếp ảnh, phố cổ" />
                </div>
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="ed-scope">{t('register.f.scope')}</label>
                  <input id="ed-scope" value={form.scope} onChange={(e) => update('scope', e.target.value)} className="field" />
                </div>
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="ed-desc">{t('register.f.desc')}</label>
                  <textarea id="ed-desc" rows={3} value={form.description} onChange={(e) => update('description', e.target.value)} className="field" />
                </div>
              </div>

              <div className="mt-4 border-t border-dashed border-[var(--line)] pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[0.6rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">SHA-256</span>
                  <span className="text-[0.68rem] text-[var(--ink-faint)]">{t('editor.fingerprintLocked')}</span>
                </div>
                <div className="fp-block mt-2 break-all text-[0.68rem] leading-relaxed">{formatHashFull(record.hash)}</div>
                <p className="mt-2 text-[0.7rem] text-[var(--ink-faint)]">{t('editor.saveHint')}</p>
              </div>
            </section>

            <section className="paper-card p-[clamp(1rem,2.6vw,1.6rem)]">
              <h2 className="font-display text-[1.2rem] text-[var(--ink)]">{t('editor.timeline')}</h2>
              <div className="mt-3">
                {record.events.map((ev, i) => (
                  <div key={`${ev.at}-${i}`} className="timeline-item pb-4">
                    <div className="text-[0.74rem] text-[var(--ink)]">{ev.label}</div>
                    <div className="mono mt-0.5 text-[0.64rem] text-[var(--ink-faint)]">
                      {formatDate(ev.at, { time: true })} · {ev.kind}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-2 grid gap-3 border-t border-[var(--line)] pt-4 sm:grid-cols-[1fr_1fr_auto]">
                <div>
                  <label className="field-label" htmlFor="ev-kind">{t('editor.eventKind')}</label>
                  <select id="ev-kind" value={eventForm.kind} onChange={(e) => setEventForm((p) => ({ ...p, kind: e.target.value as RecordEvent['kind'] }))} className="field">
                    {KINDS.map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="ev-at">{t('editor.eventAt')}</label>
                  <input id="ev-at" type="datetime-local" value={eventForm.at} onChange={(e) => setEventForm((p) => ({ ...p, at: e.target.value }))} className="field" />
                </div>
                <div className="sm:col-span-3">
                  <label className="field-label" htmlFor="ev-label">{t('editor.eventLabel')}</label>
                  <div className="flex gap-2">
                    <input id="ev-label" value={eventForm.label} onChange={(e) => setEventForm((p) => ({ ...p, label: e.target.value }))} className="field flex-1" />
                    <button type="button" onClick={addEvent} className="btn btn-accent shrink-0">
                      <Plus size={14} /> {t('editor.eventSave')}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        ) : (
          <div className="paper-card flex min-h-[240px] items-center justify-center p-6 text-[0.88rem] text-[var(--ink-faint)]">
            {t('editor.empty')}
          </div>
        )}
      </div>
    </div>
  );
}

export function findRecordSafe(id: string) {
  return getRecord(id);
}
