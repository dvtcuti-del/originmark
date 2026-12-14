import { navigate } from '../lib/router';
import { useLang } from '../lib/LangContext';
import { getSettings } from '../lib/store';

export function SiteFooter() {
  const { t } = useLang();
  const settings = getSettings();

  const col = (title: string, items: { label: string; path: string }[]) => (
    <div className="min-w-0">
      <h4 className="mb-3 text-[0.68rem] uppercase tracking-[0.24em] text-[var(--ink-muted)]">{title}</h4>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.path + item.label}>
            <button
              type="button"
              onClick={() => navigate(item.path)}
              className="text-left text-[0.85rem] text-[var(--ink-soft)] transition-colors hover:text-[var(--verdigris-deep)]"
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="no-print border-t border-[var(--line)] bg-[var(--paper-deep)]">
      <div className="mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(2.4rem,6vw,4rem)]">
        <div className="grid gap-8 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="min-w-0">
            <div className="font-display text-[1.2rem] tracking-[0.16em] text-[var(--ink)]">ORIGINMARK</div>
            <p className="mt-3 max-w-[34ch] text-[0.84rem] leading-relaxed text-[var(--ink-muted)]">{t('footer.desc')}</p>
            <div className="mt-4 space-y-1 text-[0.78rem] text-[var(--ink-muted)]">
              <div>{settings.orgName}</div>
              <div>{settings.address}</div>
              <div>
                {t('cert.support')}:{' '}
                <a href={`mailto:${settings.supportEmail}`} className="link-underline">
                  {settings.supportEmail}
                </a>
              </div>
            </div>
          </div>
          {col(t('footer.col.registry'), [
            { label: t('footer.verify'), path: '/certificate' },
            { label: t('footer.explore'), path: '/explore' },
            { label: t('home.section.recent'), path: '/explore' },
          ])}
          {col(t('footer.col.learn'), [
            { label: t('nav.manifesto'), path: '/manifesto' },
            { label: t('nav.technology'), path: '/technology' },
            { label: t('nav.pricing'), path: '/pricing' },
          ])}
          {col(t('footer.col.workspace'), [
            { label: t('footer.register'), path: '/register' },
            { label: t('footer.editor'), path: '/editor' },
            { label: t('footer.admin'), path: '/admin' },
          ])}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--line)] pt-5 text-[0.72rem] text-[var(--ink-faint)] sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} {settings.orgName}. {t('footer.rights')}
          </span>
          <span>{t('footer.disclaimer')}</span>
        </div>
      </div>
    </footer>
  );
}
