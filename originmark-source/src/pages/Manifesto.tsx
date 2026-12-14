import { motion } from 'framer-motion';
import { ArrowRight, Fingerprint, Lock, ScrollText, Stamp } from 'lucide-react';
import { useLang } from '../lib/LangContext';
import { navigate } from '../lib/router';
import { Section } from '../components/layout/Section';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.65, ease: [0.22, 0.8, 0.3, 1] as const },
};

const PRINCIPLES = [
  { key: 'p1', icon: Lock },
  { key: 'p2', icon: ScrollText },
  { key: 'p3', icon: Fingerprint },
  { key: 'p4', icon: Stamp },
] as const;

export function ManifestoPage() {
  const { t } = useLang();

  return (
    <div>
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -left-32 top-0 h-[360px] w-[360px] rounded-full bg-[rgba(46,107,94,0.08)] blur-3xl" />
          <div className="absolute -right-24 bottom-0 h-[300px] w-[300px] rounded-full bg-[rgba(176,141,87,0.12)] blur-3xl" />
        </div>

        <div className="relative mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] pb-[clamp(2.6rem,6vw,5rem)] pt-[clamp(2.4rem,6vw,5rem)]">
          <motion.div className="eyebrow flex items-center gap-2" {...fadeUp}>
            <span className="inline-block h-1.5 w-1.5 rotate-45 bg-[var(--gold)]" />
            {t('manifesto.eyebrow')}
          </motion.div>

          <motion.h1
            className="fs-display mt-5 max-w-[34ch] font-display font-light leading-[1.08] text-[var(--ink)]"
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.08 }}
          >
            {t('manifesto.title')}
          </motion.h1>

          <motion.p
            className="mt-6 max-w-[62ch] border-l border-[var(--gold)] pl-5 text-[1.02rem] leading-relaxed text-[var(--ink-soft)]"
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.16 }}
          >
            {t('manifesto.lead')}
          </motion.p>

          <motion.div className="mt-9 flex flex-wrap gap-2" {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.22 }}>
            <button type="button" onClick={() => navigate('/register')} className="btn btn-primary">
              {t('cta.register')} <ArrowRight size={15} />
            </button>
            <button type="button" onClick={() => navigate('/technology')} className="btn btn-ghost">
              {t('tech.eyebrow')}
            </button>
          </motion.div>
        </div>
      </section>

      <Section>
        <div className="grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
          {PRINCIPLES.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.key}
                className="relative bg-[var(--paper-raised)] p-[clamp(1.3rem,3vw,2.2rem)]"
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.06 }}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-10 w-10 items-center justify-center border border-[var(--line-strong)] text-[var(--verdigris-deep)]">
                    <Icon size={17} strokeWidth={1.5} />
                  </span>
                  <span className="mono text-[0.72rem] tracking-[0.18em] text-[var(--ink-faint)]">
                    0{i + 1}
                  </span>
                </div>
                <h2 className="mt-5 font-display text-[1.42rem] leading-snug text-[var(--ink)]">
                  {t(`manifesto.${item.key}.t`)}
                </h2>
                <p className="mt-2.5 max-w-[42ch] text-[0.88rem] leading-relaxed text-[var(--ink-muted)]">
                  {t(`manifesto.${item.key}.d`)}
                </p>
              </motion.div>
            );
          })}
        </div>
      </Section>

      <Section className="border-t border-[var(--line)] bg-[var(--paper-deep)]">
        <motion.blockquote className="mx-auto max-w-[52ch] text-center" {...fadeUp}>
          <span className="font-display text-[2.4rem] leading-none text-[var(--gold)]">“</span>
          <p className="font-display text-[clamp(1.35rem,3.4vw,2rem)] font-light italic leading-[1.4] text-[var(--ink)]">
            {t('manifesto.lead')}
          </p>
          <footer className="mt-5 text-[0.7rem] uppercase tracking-[0.26em] text-[var(--ink-faint)]">
            {t('brand.name')}
          </footer>
        </motion.blockquote>
      </Section>

      <Section className="border-t border-[var(--line)]">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <h2 className="fs-heading font-display text-[var(--ink)]">{t('verify.title')}</h2>
            <p className="mt-2 max-w-[48ch] text-[0.88rem] text-[var(--ink-muted)]">{t('footer.desc')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => navigate('/verify')} className="btn btn-ghost">
              {t('cta.lookup')}
            </button>
            <button type="button" onClick={() => navigate('/explore')} className="btn btn-primary">
              {t('nav.explore')}
            </button>
          </div>
        </div>
      </Section>
    </div>
  );
}
