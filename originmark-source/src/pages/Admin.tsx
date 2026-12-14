import { useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useLang } from '../lib/LangContext';
import { navigate } from '../lib/router';
import {
  DEFAULT_PASSWORD,
  authenticate,
  createUser,
  deleteRecord,
  getRecords,
  getSession,
  getSettings,
  getUsers,
  removeUser,
  saveSettings,
  setSession,
  setUserRole,
  type RegistrySettings,
} from '../lib/store';
import { formatDate, shortFingerprint } from '../lib/format';
import type { AdminUser, RegistryRecord, Session } from '../lib/types';

type Tab = 'records' | 'users' | 'settings';

export function AdminPage() {
  const { t } = useLang();
  const [session, setSessionState] = useState<Session | null>(() => getSession());
  const [tab, setTab] = useState<Tab>('records');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(false);

  const login = (e: React.FormEvent) => {
    e.preventDefault();
    const next = authenticate(account, password);
    if (!next) {
      setLoginError(true);
      return;
    }
    setLoginError(false);
    setPassword('');
    setSessionState(next);
  };

  const logout = () => {
    setSession(null);
    setSessionState(null);
    setTab('records');
  };

  if (!session) {
    return (
      <div className="mx-auto w-full max-w-[560px] px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(2.5rem,7vw,5rem)]">
        <div className="paper-card p-[clamp(1.4rem,4vw,2.2rem)]">
          <span className="flex h-11 w-11 items-center justify-center border border-[var(--line-strong)] text-[var(--verdigris-deep)]">
            <ShieldCheck size={19} strokeWidth={1.5} />
          </span>
          <h1 className="mt-4 font-display text-[1.8rem] text-[var(--ink)]">{t('admin.title')}</h1>
          <p className="mt-1.5 text-[0.84rem] text-[var(--ink-muted)]">{t('admin.needLogin')}</p>

          <form onSubmit={login} className="mt-5 space-y-3">
            <div>
              <label className="field-label" htmlFor="ad-user">{t('admin.user')}</label>
              <input
                id="ad-user"
                value={account}
                onChange={(e) => {
                  setAccount(e.target.value);
                  setLoginError(false);
                }}
                className="field"
                autoComplete="username"
                spellCheck={false}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="ad-pass">{t('admin.password')}</label>
              <input
                id="ad-pass"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setLoginError(false);
                }}
                className="field"
                autoComplete="current-password"
              />
            </div>
            {loginError && (
              <div className="border border-[rgba(155,59,46,0.35)] bg-[rgba(155,59,46,0.06)] px-3 py-2 text-[0.78rem] text-[var(--seal-red)]">
                {t('admin.badLogin')}
              </div>
            )}
            <button type="submit" className="btn btn-primary w-full">
              {t('admin.login')}
            </button>
          </form>

          <p className="mt-4 border-t border-dashed border-[var(--line)] pt-3 text-[0.72rem] leading-relaxed text-[var(--ink-faint)]">
            {t('admin.demoNote')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(1.8rem,4vw,3rem)]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="eyebrow">{t('footer.col.workspace')}</div>
          <h1 className="fs-heading mt-2 font-display text-[var(--ink)]">{t('admin.title')}</h1>
          <p className="mt-2 text-[0.82rem] text-[var(--ink-muted)]">
            {t('admin.signedInAs')}: <strong className="font-medium text-[var(--ink)]">{session.name}</strong> ·{' '}
            {t(`admin.role.${session.role}`)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono chip">{formatDate(session.at, { time: true })}</span>
          <button type="button" onClick={logout} className="btn btn-ghost">
            <LogOut size={14} /> {t('admin.logout')}
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-1 border-b border-[var(--line)]">
        {(
          [
            { key: 'records' as Tab, label: t('admin.tab.records'), icon: LayoutDashboard, adminOnly: false },
            { key: 'users' as Tab, label: t('admin.tab.users'), icon: Users, adminOnly: true },
            { key: 'settings' as Tab, label: t('admin.tab.settings'), icon: Settings, adminOnly: false },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const disabled = item.adminOnly && session.role !== 'admin';
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              disabled={disabled}
              onClick={() => setTab(item.key)}
              className={`-mb-px flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-[0.84rem] transition-colors ${
                active
                  ? 'border-[var(--verdigris)] text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
              } ${disabled ? 'cursor-not-allowed opacity-40' : ''}`}
            >
              <Icon size={14} /> {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {tab === 'records' && <RecordsTab session={session} />}
        {tab === 'users' && session.role === 'admin' && <UsersTab session={session} />}
        {tab === 'settings' && <SettingsTab />}
      </div>
    </div>
  );
}

/* ---------------- records ---------------- */
function RecordsTab({ session }: { session: Session }) {
  const { t } = useLang();
  const [records, setRecords] = useState<RegistryRecord[]>(() => getRecords());
  const [notice, setNotice] = useState('');

  const remove = (id: string) => {
    if (!window.confirm(t('admin.confirmDelete'))) return;
    deleteRecord(id);
    setRecords(getRecords());
    setNotice(t('admin.deleted'));
    window.setTimeout(() => setNotice(''), 2200);
  };

  return (
    <section className="paper-card p-[clamp(1rem,2.6vw,1.6rem)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-[1.3rem] text-[var(--ink)]">{t('admin.tab.records')}</h2>
          <p className="mt-1 text-[0.8rem] text-[var(--ink-muted)]">{t('admin.recordsLead')}</p>
        </div>
        <span className="chip chip-ok">
          {records.length} {t('explore.count')}
        </span>
      </div>

      {notice && (
        <div className="mt-3 border border-[rgba(155,59,46,0.32)] bg-[rgba(155,59,46,0.06)] px-3 py-2 text-[0.78rem] text-[var(--seal-red)]">
          {notice}
        </div>
      )}

      {records.length === 0 ? (
        <p className="mt-6 text-center text-[0.85rem] text-[var(--ink-faint)]">{t('admin.recordsEmpty')}</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="spec-table min-w-[640px]">
            <thead>
              <tr>
                <th className="text-left">{t('cert.regNo')}</th>
                <th className="text-left">{t('register.f.title')}</th>
                <th className="text-left">{t('cert.holder')}</th>
                <th className="text-left">{t('editor.status')}</th>
                <th className="text-right">{t('admin.tab.records')}</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="mono whitespace-nowrap text-[0.72rem]">{r.id}</td>
                  <td className="max-w-[240px] truncate">{r.title}</td>
                  <td className="max-w-[180px] truncate">{r.copyrightHolder}</td>
                  <td>
                    <span className={`chip ${r.status === 'Verified' ? 'chip-ok' : 'chip-warn'}`}>{t(`status.${r.status}`)}</span>
                  </td>
                  <td>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/registry/${r.id}`)}
                        className="btn btn-ghost px-2 py-1"
                        title={t('common.view')}
                      >
                        <ExternalLink size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/certificate?fingerprint=${encodeURIComponent(shortFingerprint(r))}`)}
                        className="btn btn-ghost px-2 py-1"
                        title={t('common.certificate')}
                      >
                        <ShieldCheck size={13} />
                      </button>
                      {session.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => remove(r.id)}
                          className="btn btn-ghost px-2 py-1 text-[var(--seal-red)]"
                          title={t('common.delete')}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 border-t border-dashed border-[var(--line)] pt-3 text-[0.72rem] text-[var(--ink-faint)]">
        {t('admin.recordsHint')}
      </p>
    </section>
  );
}

/* ---------------- users ---------------- */
function UsersTab({ session }: { session: Session }) {
  const { t } = useLang();
  const [users, setUsers] = useState<AdminUser[]>(() => getUsers());
  const [form, setForm] = useState({ name: '', account: '', password: '', role: 'editor' as AdminUser['role'] });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 2200);
  };

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.account.trim() || form.password.trim().length < 6) {
      setError(t('admin.passwordHint'));
      return;
    }
    const created = createUser(form);
    if (!created) {
      setError(t('admin.userExists'));
      return;
    }
    setUsers(getUsers());
    setForm({ name: '', account: '', password: '', role: 'editor' });
    setError('');
    flash(t('admin.userCreated'));
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
      <section className="paper-card p-[clamp(1rem,2.6vw,1.6rem)]">
        <h2 className="font-display text-[1.3rem] text-[var(--ink)]">{t('admin.tab.users')}</h2>
        <p className="mt-1 text-[0.8rem] text-[var(--ink-muted)]">{t('admin.usersLead')}</p>

        {notice && (
          <div className="mt-3 border border-[rgba(46,107,94,0.32)] bg-[rgba(46,107,94,0.07)] px-3 py-2 text-[0.78rem] text-[var(--verdigris-deep)]">
            <Check size={13} className="mr-1 inline" /> {notice}
          </div>
        )}

        <div className="mt-4 space-y-2">
          {users.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 border border-[var(--line)] px-3 py-2.5">
              <div className="min-w-0">
                <div className="truncate text-[0.86rem] text-[var(--ink)]">{u.name}</div>
                <div className="mono truncate text-[0.66rem] text-[var(--ink-faint)]">
                  {u.email} · {formatDate(u.createdAt)}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <select
                  value={u.role}
                  onChange={(e) => {
                    setUserRole(u.id, e.target.value as AdminUser['role']);
                    setUsers(getUsers());
                    if (u.id === session.userId) {
                      const next = { ...session, role: e.target.value as AdminUser['role'] };
                      setSession(next);
                    }
                  }}
                  className="field !py-1 text-[0.74rem]"
                  aria-label={t('admin.role')}
                >
                  <option value="admin">{t('admin.role.admin')}</option>
                  <option value="editor">{t('admin.role.editor')}</option>
                </select>
                <button
                  type="button"
                  disabled={u.id === session.userId}
                  onClick={() => {
                    if (u.id === session.userId) {
                      setError(t('admin.selfDelete'));
                      return;
                    }
                    removeUser(u.id);
                    setUsers(getUsers());
                    flash(t('admin.userDeleted'));
                  }}
                  className="btn btn-ghost px-2 py-1 text-[var(--seal-red)] disabled:opacity-40"
                  title={t('common.delete')}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
          {users.length === 0 && <p className="py-4 text-center text-[0.82rem] text-[var(--ink-faint)]">{t('admin.usersEmpty')}</p>}
        </div>

        <p className="mt-4 border-t border-dashed border-[var(--line)] pt-3 text-[0.72rem] text-[var(--ink-faint)]">
          {t('admin.roleHint')}
        </p>
      </section>

      <section className="paper-card h-fit p-[clamp(1rem,2.6vw,1.6rem)]">
        <h3 className="flex items-center gap-1.5 font-display text-[1.14rem] text-[var(--ink)]">
          <UserPlus size={15} /> {t('admin.addUser')}
        </h3>
        <form onSubmit={add} className="mt-3 space-y-3">
          <div>
            <label className="field-label" htmlFor="nu-name">{t('admin.name')}</label>
            <input id="nu-name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="nu-acc">{t('admin.account')}</label>
            <input id="nu-acc" value={form.account} onChange={(e) => setForm((p) => ({ ...p, account: e.target.value }))} className="field" spellCheck={false} />
          </div>
          <div>
            <label className="field-label" htmlFor="nu-pass">{t('admin.newPassword')}</label>
            <input id="nu-pass" type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="nu-role">{t('admin.role')}</label>
            <select id="nu-role" value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value as AdminUser['role'] }))} className="field">
              <option value="editor">{t('admin.role.editor')}</option>
              <option value="admin">{t('admin.role.admin')}</option>
            </select>
          </div>
          {error && (
            <div className="border border-[rgba(155,59,46,0.35)] bg-[rgba(155,59,46,0.06)] px-3 py-2 text-[0.76rem] text-[var(--seal-red)]">
              {error}
            </div>
          )}
          <button type="submit" className="btn btn-primary w-full">
            <KeyRound size={14} /> {t('admin.addUser')}
          </button>
          <p className="text-[0.7rem] leading-relaxed text-[var(--ink-faint)]">{t('admin.passwordHint')}</p>
        </form>
      </section>
    </div>
  );
}

/* ---------------- settings ---------------- */
function SettingsTab() {
  const { t } = useLang();
  const [form, setForm] = useState<RegistrySettings>(() => getSettings());
  const [saved, setSaved] = useState(false);

  const update = (key: keyof RegistrySettings, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(form);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  };

  return (
    <section className="paper-card max-w-[720px] p-[clamp(1rem,2.6vw,1.6rem)]">
      <h2 className="font-display text-[1.3rem] text-[var(--ink)]">{t('admin.tab.settings')}</h2>
      <p className="mt-1 text-[0.8rem] text-[var(--ink-muted)]">{t('admin.settingsLead')}</p>

      <form onSubmit={submit} className="mt-4 space-y-4">
        <div>
          <label className="field-label" htmlFor="st-org">{t('admin.org')}</label>
          <input id="st-org" value={form.orgName} onChange={(e) => update('orgName', e.target.value)} className="field" />
        </div>
        <div>
          <label className="field-label" htmlFor="st-mail">{t('admin.support')}</label>
          <input id="st-mail" value={form.supportEmail} onChange={(e) => update('supportEmail', e.target.value)} className="field" spellCheck={false} />
        </div>
        <div>
          <label className="field-label" htmlFor="st-addr">{t('admin.address')}</label>
          <input id="st-addr" value={form.address} onChange={(e) => update('address', e.target.value)} className="field" />
        </div>
        <div>
          <label className="field-label" htmlFor="st-jur">{t('register.f.jurisdiction')}</label>
          <input id="st-jur" value={form.jurisdiction} onChange={(e) => update('jurisdiction', e.target.value)} className="field" />
        </div>

        {saved && (
          <div className="border border-[rgba(46,107,94,0.32)] bg-[rgba(46,107,94,0.07)] px-3 py-2 text-[0.78rem] text-[var(--verdigris-deep)]">
            <Check size={13} className="mr-1 inline" /> {t('admin.settingsSaved')}
          </div>
        )}

        <button type="submit" className="btn btn-primary">
          <Save size={14} /> {t('admin.saveSettings')}
        </button>
      </form>
    </section>
  );
}

export function __adminDefaults() {
  return { DEFAULT_PASSWORD };
}

export function useAdminStats(records: RegistryRecord[]) {
  return useMemo(() => ({ total: records.length }), [records]);
}
