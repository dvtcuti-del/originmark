import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { navigate, useRoute } from '../lib/router';
import { useLang } from '../lib/LangContext';
import type { Lang } from '../lib/i18n';

function Mark() {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden className="shrink-0">
      <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
      <circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.35" />
      <path d="M20 7.5 L31 20 L20 32.5 L9 20 Z" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.8" />
      <circle cx="20" cy="20" r="3.1" fill="currentColor" opacity="0.9" />
      <path d="M14.6 26.2 h10.8" stroke="currentColor" strokeWidth="0.9" opacity="0.5" />
      <path d="M14.6 13.8 h10.8" stroke="currentColor" strokeWidth="0.9" opacity="0.5" />
    </svg>
  );
}

const NAV = [
  { path: '/explore', key: 'nav.explore' },
  { path: '/certificate', key: 'nav.verify' },
  { path: '/technology', key: 'nav.technology' },
  { path: '/manifesto', key: 'nav.manifesto' },
];

export function SiteHeader() {
  const { t, lang, setLang } = useLang();
  const route = useRoute();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [route.raw]);

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const nextLang: Lang = lang === 'vi' ? 'en' : 'vi';

  return (
    <header
      className={`no-print sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled ? 'border-[var(--line)] bg-[rgba(246,242,233,0.92)] backdrop-blur-md' : 'border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1180px] items-center justify-between gap-3 px-[clamp(1.05rem,4.5vw,3rem)] py-3">
        <button type="button" onClick={() => go('/')} className="flex items-center gap-2.5 text-left" aria-label={t('brand.name')}>
          <span className="text-[var(--verdigris-deep)]">
            <Mark />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[1.28rem] tracking-[0.16em] text-[var(--ink)]">ORIGINMARK</span>
            <span className="mt-1 text-[0.6rem] uppercase tracking-[0.24em] text-[var(--ink-muted)]">{t('brand.tag')}</span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = route.path === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => go(item.path)}
                className={`border-b px-3 py-2 text-[0.82rem] tracking-[0.03em] transition-colors ${
                  active
                    ? 'border-[var(--verdigris)] text-[var(--ink)]'
                    : 'border-transparent text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {t(item.key)}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(nextLang)}
            className="mono hidden rounded-sm border border-[var(--line-strong)] px-2 py-1 text-[0.68rem] tracking-[0.1em] text-[var(--ink-muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)] sm:block"
            aria-label="Language"
          >
            {t('lang.switch')}
          </button>
          <button type="button" onClick={() => go('/register')} className="btn btn-primary hidden sm:inline-flex">
            {t('cta.register')}
          </button>
          <button
            type="button"
            className="btn btn-ghost px-2.5 py-2 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={t('nav.menu')}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--line)] bg-[var(--paper-raised)] lg:hidden">
          <div className="mx-auto flex w-full max-w-[1180px] flex-col px-[clamp(1.05rem,4.5vw,3rem)] py-2">
            {[...NAV, { path: '/register', key: 'cta.register' }, { path: '/admin', key: 'nav.admin' }].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => go(item.path)}
                className="border-b border-[var(--line)] py-3 text-left text-[0.92rem] text-[var(--ink-soft)] last:border-b-0"
              >
                {t(item.key)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setLang(nextLang)}
              className="mono mt-2 mb-2 self-start rounded-sm border border-[var(--line-strong)] px-2 py-1 text-[0.7rem] tracking-[0.1em] text-[var(--ink-muted)]"
            >
              {t('lang.switch')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
