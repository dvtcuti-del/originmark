import { useEffect } from 'react';
import { LangProvider, useLang } from './lib/LangContext';
import { useRoute, navigate } from './lib/router';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { Home } from './pages/Home';
import { ExplorePage } from './pages/Explore';
import { VerifyPage } from './pages/Verify';
import { RegisterPage } from './pages/Register';
import { CertificatePage } from './pages/Certificate';
import { RegistryRecordPage } from './pages/RegistryRecord';
import { EditorPage } from './pages/Editor';
import { AdminPage } from './pages/Admin';
import { ManifestoPage } from './pages/Manifesto';
import { TechnologyPage } from './pages/Technology';

function NotFound() {
  const { t } = useLang();
  return (
    <div className="mx-auto flex min-h-[58vh] w-full max-w-[640px] flex-col items-center justify-center px-[clamp(1.05rem,4.5vw,3rem)] py-[clamp(3rem,8vw,6rem)] text-center">
      <span className="mono text-[0.72rem] tracking-[0.3em] text-[var(--ink-faint)]">404</span>
      <h1 className="fs-heading mt-4 font-display text-[var(--ink)]">{t('notfound.title')}</h1>
      <p className="mt-2 max-w-[40ch] text-[0.88rem] leading-relaxed text-[var(--ink-muted)]">{t('notfound.lead')}</p>
      <button type="button" onClick={() => navigate('/')} className="btn btn-primary mt-6">
        {t('notfound.back')}
      </button>
    </div>
  );
}

function Routes() {
  const route = useRoute();
  const { t } = useLang();
  const path = route.path.replace(/\/+$/, '') || '/';

  useEffect(() => {
    if (path === '/pricing') {
      const target = document.getElementById('pricing');
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route.raw, path]);

  useEffect(() => {
    const titles: Record<string, string> = {
      '/': t('brand.name'),
      '/explore': t('explore.title'),
      '/verify': t('verify.title'),
      '/register': t('register.title'),
      '/certificate': t('cert.title'),
      '/editor': t('editor.title'),
      '/admin': t('admin.title'),
      '/manifesto': t('manifesto.eyebrow'),
      '/technology': t('tech.eyebrow'),
      '/pricing': t('nav.pricing'),
    };
    const label = titles[path] || (path.startsWith('/registry/') ? t('rec.eyebrow') : t('notfound.title'));
    document.title = `${label} · ${t('brand.name')}`;
  }, [path, t]);

  if (path === '/' || path === '/pricing') return <Home />;
  if (path === '/explore') return <ExplorePage />;
  if (path === '/verify') return <VerifyPage />;
  if (path === '/register') return <RegisterPage />;
  if (path === '/certificate' || path.startsWith('/certificate/')) return <CertificatePage />;
  if (path.startsWith('/registry/')) return <RegistryRecordPage />;
  if (path === '/editor') return <EditorPage />;
  if (path === '/admin') return <AdminPage />;
  if (path === '/manifesto') return <ManifestoPage />;
  if (path === '/technology') return <TechnologyPage />;
  return <NotFound />;
}

function Shell() {
  return (
    <div className="paper-grain flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Routes />
      </main>
      <SiteFooter />
    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <Shell />
    </LangProvider>
  );
}
