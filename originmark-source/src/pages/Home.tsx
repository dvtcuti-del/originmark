import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Fingerprint, ScanLine, ShieldCheck, Stamp as StampIcon } from 'lucide-react';
import { useLang } from '../lib/LangContext';
import { useRoute, navigate } from '../lib/router';
import { getRecords } from '../lib/store';
import { formatDate, shortFingerprint } from '../lib/format';
import { Section } from '../components/layout/Section';

const fadeUp = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, ease: [0.22, 0.8, 0.3, 1] as const },
};

function LookupForm({ autoFocus = false }: { autoFocus?: boolean }) {
  const { t } = useLang();
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    if (q.length < 3) {
      setError(true);
      return;
    }
    setError(false);
    navigate(`/certificate?fingerprint=${encodeURIComponent(q)}`);
  };

  return (
    <form onSubmit={submit} className="w-full">
      <label htmlFor="fp-lookup" className="field-label">
        {t('home.lookup.label')}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="fp-lookup"
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(false);
          }}
          placeholder={t('home.lookup.placeholder')}
          className={`field flex-1 ${error ? 'border-[var(--seal-red)]' : ''}`}
          spellCheck={false}
          autoComplete="off"
        />
        <button type="submit" className="btn btn-accent shrink-0">
          {t('cta.lookup')} <ArrowRight size={15} />
        </button>
      </div>
      <p className="mt-2 text-[0.72rem] leading-relaxed text-[var(--ink-faint)]">{t('home.lookup.hint')}</p>
    </form>
  );
}

function MiniCertificate() {
  const { t } = useLang();
  const record = getRecords()[0];
  if (!record) return null;

  return (
    <motion.div
      className="relative mx-auto w-full max-w-[380px]"
      initial={{ opacity: 0, y: 30, rotate: 1.5 }}
      animate={{ opacity: 1, y: 0, rotate: -1.2 }}
      transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 0.8, 0.3, 1] }}
    >
      <div className="absolute -inset-3 -z-10 border border-[var(--gold)]/25" aria-hidden />
      <div className="paper-card overflow-hidden p-3 sm:p-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-2">
          <span className="text-[0.52rem] uppercase tracking-[0.24em] text-[var(--ink-muted)]">Certificate</span>
          <span className="mono text-[0.52rem] text-[var(--ink-faint)]">{record.id}</span>
        </div>
        <div className="mt-2.5 overflow-hidden border border-[var(--line)]">
          <img src={record.thumbnail} alt={record.title} className="block h-[190px] w-full object-cover sm:h-[220px]" />
        </div>
        <div className="mt-2.5">
          <div className="font-display text-[1.08rem] leading-tight text-[var(--ink)]">{record.title}</div>
          <div className="mt-0.5 text-[0.68rem] text-[var(--ink-muted)]">{record.copyrightHolder}</div>
        </div>
        <div className="mt-2.5 border-t border-dashed border-[var(--line)] pt-2">
          <div className="text-[0.5rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">{t('cert.fingerprint')}</div>
          <div className="fp-block mt-1 text-[0.58rem] leading-relaxed">{shortFingerprint(record)}</div>
        </div>
        <div className="mt-2.5 flex items-end justify-between">
          <div className="text-[0.55rem] leading-relaxed text-[var(--ink-faint)]">
            <div>{t('cert.issued')}</div>
            <div className="mono text-[0.6rem] text-[var(--ink-muted)]">{formatDate(record.issuedAt)}</div>
          </div>
          <div className="seal-stamp h-[56px] w-[56px] text-[0.44rem]">
            <div>
              <div className="font-semibold">VERIFIED</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function Home() {
  const { t } = useLang();
  const route = useRoute();
  const records = useMemo(() => getRecords(), []);
  const recent = records.slice(0, 3);

  const stats = [
    { value: String(records.length).padStart(2, '0'), label: t('home.stats.issued') },
    { value: 'SHA-256', label: t('home.stats.algorithm') },
    { value: '2025', label: t('home.stats.since') },
    { value: t('home.stats.stored.value'), label: t('home.stats.stored') },
  ];

  const steps = [
    { icon: ScanLine, title: t('home.step1.t'), desc: t('home.step1.d') },
    { icon: Fingerprint, title: t('home.step2.t'), desc: t('home.step2.d') },
    { icon: StampIcon, title: t('home.step3.t'), desc: t('home.step3.d') },
    { icon: ShieldCheck, title: t('home.step4.t'), desc: t('home.step4.d') },
  ];

  const plans = [
    {
      name: t('price.free.name'),
      price: t('price.free.price'),
      unit: t('price.free.unit'),
      features: [t('price.free.f1'), t('price.free.f2'), t('price.free.f3')],
      accent: false,
    },
    {
      name: t('price.std.name'),
      price: t('price.std.price'),
      unit: t('price.std.unit'),
      features: [t('price.std.f1'), t('price.std.f2'), t('price.std.f3'), t('price.std.f4')],
      accent: true,
    },
    {
      name: t('price.org.name'),
      price: t('price.org.price'),
      unit: t('price.org.unit'),
      features: [t('price.org.f1'), t('price.org.f2'), t('price.org.f3'), t('price.org.f4')],
      accent: false,
    },
  ];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -left-24 top-10 h-[320px] w-[320px] rounded-full bg-[rgba(46,107,94,0.10)] blur-3xl" />
          <div className="absolute -right-20 top-40 h-[260px] w-[260px] rounded-full bg-[rgba(176,141,87,0.14)] blur-3xl" />
        </div>

        <div className="relative mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] pb-[clamp(2.2rem,6vw,4rem)] pt-[clamp(2rem,5vw,4.5rem)]">
          <div className="grid items-center gap-[clamp(2rem,5vw,4rem)] lg:grid-cols-[1.08fr_0.92fr]">
            <div className="min-w-0">
              <motion.div className="eyebrow flex items-center gap-2" {...fadeUp}>
                <span className="inline-block h-1.5 w-1.5 rotate-45 bg-[var(--verdigris)]" />
                {t('home.eyebrow')}
              </motion.div>

              <motion.h1 className="fs-hero mt-4 font-display text-[var(--ink)]" {...fadeUp}>
                {t('home.title.1')}{' '}
                <span className="italic text-[var(--verdigris-deep)]">{t('home.title.2')}</span>
              </motion.h1>

              <motion.p className="mt-5 max-w-[52ch] text-[0.96rem] leading-relaxed text-[var(--ink-soft)]" {...fadeUp}>
                {t('home.lead')}
              </motion.p>

              <motion.div className="mt-7 max-w-[560px]" {...fadeUp}>
                <LookupForm />
              </motion.div>

              <motion.div className="mt-4 flex flex-wrap items-center gap-2 text-[0.72rem] text-[var(--ink-faint)]" {...fadeUp}>
                <span>{t('home.lookup.try')}</span>
                {records.slice(0, 2).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => navigate(`/certificate?fingerprint=${encodeURIComponent(shortFingerprint(r))}`)}
                    className="mono rounded-sm border border-[var(--line-strong)] px-1.5 py-0.5 text-[0.68rem] text-[var(--ink-muted)] transition-colors hover:border-[var(--verdigris)] hover:text-[var(--verdigris-deep)]"
                  >
                    {shortFingerprint(r).slice(0, 9)}…
                  </button>
                ))}
              </motion.div>
            </div>

            <div className="relative">
              <MiniCertificate />
            </div>
          </div>

          {/* 统计条 */}
          <div className="mt-12 grid grid-cols-2 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-[rgba(252,250,244,0.8)] px-4 py-4">
                <div className="fs-stat font-display text-[var(--ink)]">{s.value}</div>
                <div className="mt-1 text-[0.6rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 最近档案 */}
      <Section className="border-t border-[var(--line)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="eyebrow">{t('home.section.recent')}</div>
            <h2 className="fs-display mt-2 font-display text-[var(--ink)]">{t('home.section.recent')}</h2>
            <p className="mt-2 max-w-[58ch] text-[0.9rem] text-[var(--ink-muted)]">{t('home.section.recentLead')}</p>
          </div>
          <button type="button" onClick={() => navigate('/explore')} className="btn btn-ghost self-start">
            {t('home.section.latest')} <ArrowRight size={15} />
          </button>
        </div>

        <div className="mt-8 grid-auto">
          {recent.map((r, i) => (
            <motion.button
              key={r.id}
              type="button"
              onClick={() => navigate(`/registry/${r.id}`)}
              className="paper-card paper-card-hover group overflow-hidden text-left"
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.08 }}
            >
              <div className="relative h-[190px] overflow-hidden bg-[var(--paper-deep)]">
                <img
                  src={r.thumbnail}
                  alt={r.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  loading="lazy"
                />
                <span className="absolute left-3 top-3 bg-[rgba(252,250,244,0.92)] px-2 py-1 text-[0.58rem] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
                  {t(`status.${r.status}`)}
                </span>
              </div>
              <div className="p-4">
                <div className="mono text-[0.62rem] tracking-[0.1em] text-[var(--ink-faint)]">{r.id}</div>
                <h3 className="mt-1.5 font-display text-[1.2rem] leading-snug text-[var(--ink)]">{r.title}</h3>
                <div className="mt-1 text-[0.75rem] text-[var(--ink-muted)]">{r.copyrightHolder}</div>
                <div className="mt-3 border-t border-dashed border-[var(--line)] pt-2">
                  <div className="fp-block text-[0.58rem] leading-relaxed opacity-80">
                    {shortFingerprint(r).slice(0, 23)}…
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </Section>

      {/* 流程 */}
      <Section className="border-t border-[var(--line)] bg-[var(--paper-deep)]">
        <div className="max-w-[62ch]">
          <div className="eyebrow">{t('home.section.how')}</div>
          <h2 className="fs-display mt-2 font-display text-[var(--ink)]">{t('home.section.how')}</h2>
          <p className="mt-2 text-[0.9rem] text-[var(--ink-muted)]">{t('home.section.howLead')}</p>
        </div>

        <div className="mt-8 grid-auto">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div key={step.title} className="relative border border-[var(--line)] bg-[rgba(252,250,244,0.72)] p-5" {...fadeUp}>
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center border border-[var(--line-strong)] text-[var(--verdigris-deep)]">
                    <Icon size={16} strokeWidth={1.6} />
                  </span>
                  <span className="mono text-[0.66rem] text-[var(--ink-faint)]">0{i + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-[1.16rem] text-[var(--ink)]">{step.title}</h3>
                <p className="mt-1.5 text-[0.82rem] leading-relaxed text-[var(--ink-muted)]">{step.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </Section>

      {/* 价格 */}
      <Section id="pricing" className="border-t border-[var(--line)]">
        <div className="max-w-[62ch]">
          <div className="eyebrow">{t('home.section.pricing')}</div>
          <h2 className="fs-display mt-2 font-display text-[var(--ink)]">{t('home.section.pricing')}</h2>
          <p className="mt-2 text-[0.9rem] text-[var(--ink-muted)]">{t('home.section.pricingLead')}</p>
        </div>

        <div className="mt-8 grid-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              className={`relative flex flex-col border p-5 ${
                plan.accent
                  ? 'border-[var(--verdigris)] bg-[rgba(46,107,94,0.05)]'
                  : 'border-[var(--line)] bg-[rgba(252,250,244,0.7)]'
              }`}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.07 }}
            >
              {plan.accent && (
                <span className="absolute -top-2.5 left-5 bg-[var(--verdigris)] px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.18em] text-white">
                  {plan.name}
                </span>
              )}
              <div className="text-[0.66rem] uppercase tracking-[0.2em] text-[var(--ink-muted)]">{plan.name}</div>
              <div className="mt-2 font-display text-[1.9rem] leading-none text-[var(--ink)]">{plan.price}</div>
              <div className="mt-1 text-[0.74rem] text-[var(--ink-faint)]">{plan.unit}</div>
              <ul className="mt-4 flex-1 space-y-2 border-t border-[var(--line)] pt-4">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2 text-[0.82rem] leading-relaxed text-[var(--ink-soft)]">
                    <span className="mt-[0.45rem] inline-block h-1 w-1 shrink-0 rotate-45 bg-[var(--gold)]" />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate(`/register?package=${encodeURIComponent(plan.name)}`)}
                className={`btn mt-5 w-full ${plan.accent ? 'btn-accent' : 'btn-ghost'}`}
              >
                {t('price.choose')}
              </button>
            </motion.div>
          ))}
        </div>

        <p className="mt-5 text-[0.74rem] text-[var(--ink-faint)]">{t('price.note')}</p>
      </Section>

      {/* 收尾 CTA */}
      <Section className="border-t border-[var(--line)] bg-[var(--paper-deep)]">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <h2 className="fs-heading font-display text-[var(--ink)]">{t('register.title')}</h2>
            <p className="mt-2 max-w-[52ch] text-[0.88rem] text-[var(--ink-muted)]">{t('register.lead')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => navigate('/register')} className="btn btn-primary">
              {t('cta.register')}
            </button>
            <button type="button" onClick={() => navigate('/verify')} className="btn btn-ghost">
              {t('verify.title')}
            </button>
          </div>
        </div>
      </Section>

      {/* 深链兼容：/pricing */}
      {route.path === '/pricing' && <div aria-hidden />}
    </div>
  );
}
