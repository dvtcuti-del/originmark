import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Clock, Fingerprint, Hash, ScanLine } from 'lucide-react';
import { useLang } from '../lib/LangContext';
import { navigate } from '../lib/router';
import { Section } from '../components/layout/Section';
import { getRecords } from '../lib/store';
import { formatHashFull, shortFingerprint } from '../lib/format';

const fadeUp = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, ease: [0.22, 0.8, 0.3, 1] as const },
};

const STEPS = [
  { key: 's1', icon: Hash },
  { key: 's2', icon: Fingerprint },
  { key: 's3', icon: Clock },
  { key: 's4', icon: ScanLine },
] as const;

export function TechnologyPage() {
  const { t } = useLang();
  const records = getRecords();
  const sample = records[0];
  const sampleFull = sample ? formatHashFull(sample.hash) : '';
  const sampleShort = sample ? shortFingerprint(sample) : '';

  return (
    <div>
      <section className="border-b border-[var(--line)]">
        <div className="mx-auto w-full max-w-[1180px] px-[clamp(1.05rem,4.5vw,3rem)] pb-[clamp(2.2rem,5vw,3.6rem)] pt-[clamp(2.4rem,6vw,5rem)]">
          <motion.div className="eyebrow flex items-center gap-2" {...fadeUp}>
            <span className="inline-block h-1.5 w-1.5 rotate-45 bg-[var(--verdigris)]" />
            {t('tech.eyebrow')}
          </motion.div>
          <motion.h1
            className="fs-display mt-5 max-w-[30ch] font-display font-light leading-[1.1] text-[var(--ink)]"
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.08 }}
          >
            {t('tech.title')}
          </motion.h1>
          <motion.p
            className="mt-5 max-w-[64ch] text-[0.98rem] leading-relaxed text-[var(--ink-soft)]"
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.14 }}
          >
            {t('tech.lead')}
          </motion.p>
        </div>
      </section>

      <Section>
        <div className="grid gap-px border border-[var(--line)] bg-[var(--line)] lg:grid-cols-2">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.article
                key={step.key}
                className="bg-[var(--paper-raised)] p-[clamp(1.3rem,3vw,2rem)]"
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.06 }}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center border border-[var(--line-strong)] text-[var(--verdigris-deep)]">
                    <Icon size={16} strokeWidth={1.6} />
                  </span>
                  <h2 className="font-display text-[1.22rem] text-[var(--ink)]">{t(`tech.${step.key}.t`)}</h2>
                </div>
                <p className="mt-3 max-w-[46ch] text-[0.86rem] leading-relaxed text-[var(--ink-muted)]">
                  {t(`tech.${step.key}.d`)}
                </p>
              </motion.article>
            );
          })}
        </div>
      </Section>

      {/* 指纹样本 + 长度对比 */}
      <Section className="border-t border-[var(--line)] bg-[var(--paper-deep)]">
        <div className="grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div className="min-w-0" {...fadeUp}>
            <div className="eyebrow">{t('tech.sample')}</div>
            <div className="paper-card mt-4 p-[clamp(1rem,2.4vw,1.5rem)]">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-2">
                <span className="mono text-[0.6rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">SHA-256</span>
                <span className="mono text-[0.62rem] text-[var(--ink-muted)]">{sample ? sample.id : '—'}</span>
              </div>
              <div className="fp-block mt-3 break-all text-[0.72rem] leading-[1.7]">{sampleFull || '—'}</div>
              <div className="mt-4 border-t border-dashed border-[var(--line)] pt-3">
                <div className="text-[0.58rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">
                  {t('tech.len.short')}
                </div>
                <div className="mono mt-1.5 text-[0.72rem] leading-relaxed text-[var(--verdigris-deep)]">
                  {sampleShort || '—'}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div className="min-w-0" {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }}>
            <div className="eyebrow">{t('tech.compare')}</div>
            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-[0.82rem] text-[var(--ink-soft)]">{t('tech.len.full')}</span>
                  <span className="mono text-[0.68rem] text-[var(--ink-faint)]">256 bit</span>
                </div>
                <div className="mt-2 h-2 w-full bg-[var(--paper-shade)]">
                  <div className="h-full w-full bg-[var(--verdigris)]" />
                </div>
                <p className="mt-1.5 text-[0.74rem] leading-relaxed text-[var(--ink-muted)]">{t('tech.len.fullNote')}</p>
              </div>
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-[0.82rem] text-[var(--ink-soft)]">{t('tech.len.short')}</span>
                  <span className="mono text-[0.68rem] text-[var(--ink-faint)]">128 bit</span>
                </div>
                <div className="mt-2 h-2 w-full bg-[var(--paper-shade)]">
                  <div className="h-full w-[55%] bg-[var(--gold)]" />
                </div>
                <p className="mt-1.5 text-[0.74rem] leading-relaxed text-[var(--ink-muted)]">{t('tech.len.shortNote')}</p>
              </div>
            </div>

            <div className="mt-6 border border-[var(--line)] bg-[rgba(252,250,244,0.7)] p-4">
              <h3 className="text-[0.7rem] uppercase tracking-[0.2em] text-[var(--ink-muted)]">{t('tech.readout')}</h3>
              <p className="mt-2 text-[0.82rem] leading-relaxed text-[var(--ink-soft)]">{t('tech.readoutNote')}</p>
            </div>
          </motion.div>
        </div>
      </Section>

      {/* 限制 */}
      <Section className="border-t border-[var(--line)]">
        <div className="max-w-[62ch]">
          <div className="eyebrow flex items-center gap-2">
            <AlertTriangle size={13} className="text-[var(--seal-red)]" />
            {t('tech.limits')}
          </div>
          <h2 className="fs-heading mt-2 font-display text-[var(--ink)]">{t('tech.limits')}</h2>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {['tech.limit1', 'tech.limit2'].map((key, i) => (
            <motion.div
              key={key}
              className="border-l-2 border-[var(--seal-red)] bg-[rgba(252,250,244,0.7)] px-4 py-3.5"
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.08 }}
            >
              <p className="text-[0.86rem] leading-relaxed text-[var(--ink-soft)]">{t(key)}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section className="border-t border-[var(--line)] bg-[var(--paper-deep)]">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <h2 className="fs-heading font-display text-[var(--ink)]">{t('cta.register')}</h2>
            <p className="mt-2 max-w-[48ch] text-[0.88rem] text-[var(--ink-muted)]">{t('register.lead')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => navigate('/register')} className="btn btn-primary">
              {t('cta.register')} <ArrowRight size={15} />
            </button>
            <button type="button" onClick={() => navigate('/certificate')} className="btn btn-ghost">
              {t('cta.lookup')}
            </button>
          </div>
        </div>
      </Section>
    </div>
  );
}
