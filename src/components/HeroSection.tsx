import {
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Download,
  ExternalLink,
  Scale,
  Search,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  APPRENTICESHIP_DETAILS,
  KICKOFF_VIDEO_URL,
  PUBLISHED_BOOK,
  REPERES_ITEMS,
} from '../data/initialPortfolio';
import { MediaAsset, SectionTheme } from '../types/portfolio';
import { EditorialImageSlot } from './EditorialImageSlot';
import { ScrollReveal } from './ScrollReveal';
import { ParticleTextReveal } from './ui/particle-title';
import { STATIC_CV_PDF_PATH, withBase } from '../utils/assetUrl';

interface HeroSectionProps {
  portrait: MediaAsset | null;
  artisticPhoto: MediaAsset | null;
  hasBackendApi?: boolean;
  reducedMotion: boolean;
  darkMode?: boolean;
  onNavigate: (sectionId: string, theme: SectionTheme) => void;
}

const RECRUITER_HIGHLIGHTS = [
  {
    icon: Scale,
    label: 'Master de droit (Bac+5)',
    detail: 'Droit de la propriété intellectuelle & Droit des affaires (Toulouse 1 Capitole)',
    accentClass: 'text-[#C94F7C] dark:text-[#F08AA8]',
    bgClass: 'bg-[#F6DCD8]/65 dark:bg-[#3A262A]/75',
    target: { id: 'about', theme: 'coral' as SectionTheme },
  },
  {
    icon: Briefcase,
    label: 'Management & 5+ ans d’exp.',
    detail: 'Ex-manager MMA (9 collaborateurs, KPI) · Juriste CDI (Covéa, Médiation) · INPI',
    accentClass: 'text-[#6F4FA6] dark:text-[#D2BFF7]',
    bgClass: 'bg-[#E9E0F8]/65 dark:bg-[#2E253D]/75',
    target: { id: 'about', theme: 'coral' as SectionTheme },
  },
  {
    icon: Sparkles,
    label: 'IA, Méthodes & Neuromarketing',
    detail:
      'Acquis de formation (SWOT, Porter, PESTEL, nudges, biais) · Outils ChatGPT, Claude, Google AI Studio, Orca',
    accentClass: 'text-[#4F6638] dark:text-[#C5D9AA]',
    bgClass: 'bg-[#D9E1CC]/65 dark:bg-[#263122]/75',
    target: { id: 'personality', theme: 'sage' as SectionTheme },
  },
  {
    icon: Award,
    label: 'Profil recommandé & autrice',
    detail: '3 recommandations officielles · Livre publié sur Amazon Kindle',
    accentClass: 'text-[#8D690B] dark:text-[#F5D87A]',
    bgClass: 'bg-[#FAF0CC]/75 dark:bg-[#38301B]/75',
    target: { id: 'recommendations', theme: 'coral' as SectionTheme },
  },
];

export function HeroSection({
  portrait,
  artisticPhoto,
  hasBackendApi = false,
  reducedMotion,
  darkMode = false,
  onNavigate,
}: HeroSectionProps) {
  const cvHref = hasBackendApi ? '/api/cv' : withBase(STATIC_CV_PDF_PATH);

  return (
    <section
      id="hero"
      className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-24"
    >
      {/* Pure CSS radial halos (0ms GPU blur filter overhead) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-6%] h-[540px] w-[540px] rounded-full opacity-70 dark:opacity-35"
        style={{
          background:
            'radial-gradient(circle at 45% 45%, rgba(231,164,155,0.65) 0%, rgba(231,182,197,0.45) 35%, rgba(205,184,240,0.28) 58%, transparent 72%)',
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-36 -left-24 h-[420px] w-[420px] rounded-full opacity-60 dark:opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(241,209,111,0.5) 0%, rgba(246,201,163,0.3) 45%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Hero Split */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Typography & CTAs */}
          <div className="relative z-10 lg:col-span-6">
            <ParticleTextReveal
              mode="burst"
              durationMs={1000}
              delayMs={0}
              reducedMotion={reducedMotion}
              className="mb-2"
            >
              <h1 className="font-display text-sm font-semibold tracking-wide text-[#252525]/80 dark:text-[#F5EBDD]/80 sm:text-base">
                Votre prochaine alternante marketing
              </h1>
            </ParticleTextReveal>

            <ParticleTextReveal
              mode="sweep"
              durationMs={1150}
              delayMs={60}
              reducedMotion={reducedMotion}
              className="inline-block -rotate-3"
            >
              <p className="font-hand text-2xl font-bold text-[#C94F7C] dark:text-[#F08AA8] sm:text-3xl">
                Create. Think. Grow.
              </p>
            </ParticleTextReveal>

            <ParticleTextReveal
              mode="vortex"
              durationMs={1550}
              delayMs={120}
              reducedMotion={reducedMotion}
              className="mt-3"
            >
              <p className="font-display headline-balance text-[2.65rem] leading-[1.05] font-bold tracking-tight text-[#252525] dark:text-[#F5EBDD] sm:text-[3.6rem] lg:text-[4.15rem]">
                Bonjour, moi c&rsquo;est{' '}
                <span className="relative inline-block">
                  <span className="text-cedrine-gradient italic">Cédrine</span>
                  {/* Hand-drawn animated brush underline */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 18"
                    fill="none"
                    className="pointer-events-none absolute -bottom-2 left-0 w-full overflow-visible"
                  >
                    <motion.path
                      d="M4 12C54 4 148 3 216 11"
                      stroke={darkMode ? '#F08AA8' : '#C94F7C'}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.9, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                </span>{' '}
                !
              </p>
            </ParticleTextReveal>

            <ParticleTextReveal
              mode="smoke"
              durationMs={1400}
              delayMs={200}
              reducedMotion={reducedMotion}
              className="mt-5"
            >
              <p className="font-display text-xl font-semibold text-[#252525]/90 dark:text-[#F5EBDD]/90 sm:text-2xl">
                Créative dans l&rsquo;âme, stratège dans la tête.
              </p>
            </ParticleTextReveal>

            <ParticleTextReveal
              mode="sand"
              durationMs={1550}
              delayMs={320}
              reducedMotion={reducedMotion}
              className="mt-5 max-w-xl"
            >
              <p className="text-base leading-relaxed text-[#252525]/85 dark:text-[#F5EBDD]/82 sm:text-[17px]">
                Titulaire d&rsquo;un <strong>Master en Droit de la propriété intellectuelle</strong>{' '}
                et d&rsquo;un <strong>Mastère en Droit des affaires</strong>, avec plus de 5 ans
                d&rsquo;expérience en entreprise et en management, je m&rsquo;oriente vers la{' '}
                <strong>stratégie marketing</strong> et le <strong>conseil en neuromarketing</strong> :
                comprendre les marchés et les leviers comportementaux pour bâtir des actions
                cohérentes.
              </p>
            </ParticleTextReveal>

            {/* Primary & Secondary Pill CTAs */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { scale: 1.04, y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                onClick={() => onNavigate('projects', 'yellow')}
                data-cursor="Explorer"
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#252525] px-7 py-3 text-sm font-medium text-white shadow-[0_14px_28px_-10px_rgba(37,37,37,0.45)] hover:bg-[#363636] whitespace-nowrap shrink-0 cursor-pointer dark:bg-[#F5EBDD] dark:text-[#252525] dark:hover:bg-[#FFFDF9]"
              >
                <span>Voir mes projets</span>
                <ArrowUpRight className="h-4 w-4" />
              </motion.button>

              <motion.a
                href={cvHref}
                download="CV_de_Cédrine_PIGEON-SCHNEIDER.pdf"
                whileHover={reducedMotion ? undefined : { scale: 1.04, y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                data-cursor="PDF"
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#252525]/15 bg-white px-7 py-3 text-sm font-medium text-[#252525] shadow-[0_12px_26px_-12px_rgba(37,37,37,0.16)] hover:bg-[#FFFBF6] whitespace-nowrap shrink-0 dark:border-[#F5EBDD]/20 dark:bg-[#2C2725] dark:text-[#F5EBDD] dark:hover:bg-[#36302D]"
              >
                <Download className="h-4 w-4 text-[#C94F7C] dark:text-[#F08AA8]" />
                <span>Télécharger mon CV</span>
              </motion.a>
            </motion.div>

            {/* Handwritten doodle annotation */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.38 }}
              className="mt-7 hidden items-center gap-2 text-[#252525]/65 dark:text-[#F5EBDD]/70 sm:flex"
            >
              <svg width="38" height="22" viewBox="0 0 38 22" fill="none" aria-hidden="true">
                <motion.path
                  d="M2 4C11 16 24 18 35 12M35 12L29 8M35 12L31 18"
                  stroke={darkMode ? '#F08AA8' : '#C94F7C'}
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, delay: 0.55 }}
                />
              </svg>
              <span className="font-hand text-xl text-[#252525]/80 dark:text-[#F5EBDD]/80">
                Du droit à la stratégie marketing
              </span>
            </motion.div>
          </div>

          {/* Right Column: Portrait Collage + Static Decorative 3D Shapes */}
          <div className="relative z-10 lg:col-span-6">
            <div className="relative mx-auto max-w-[460px] py-4 sm:py-6">
              {/* Background Color Halo directly behind portrait (pure radial gradient, zero blur filter) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-full opacity-90 dark:opacity-50"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(231,164,155,0.65) 0%, rgba(231,182,197,0.45) 38%, rgba(205,184,240,0.28) 58%, transparent 72%)',
                }}
              />

              {/* Static Decorative Shape 1: Sparkle Tile */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 -left-4 z-20 flex h-16 w-16 rotate-12 items-center justify-center rounded-2xl border border-white/85 bg-gradient-to-br from-[#F1D16F]/90 to-[#E7A49B]/85 shadow-lg dark:border-[#F5EBDD]/25 sm:-left-8"
              >
                <Sparkles className="h-6 w-6 text-[#252525]/75" />
              </div>

              {/* Static Decorative Shape 2: Iridescent Pearl Orb */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-14 -right-4 z-20 h-14 w-14 -rotate-12 rounded-full border border-white/90 bg-gradient-to-tr from-[#CDB8F0]/90 via-[#E7B6C5]/85 to-white shadow-lg dark:border-[#F5EBDD]/25 sm:-right-6"
              />

              {/* Static Decorative Shape 3: Coral Pill Capsule */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -left-8 z-20 hidden h-8 w-16 -rotate-[16deg] rounded-full border border-white/85 bg-gradient-to-r from-[#E7A49B]/90 to-[#F6C9A3]/90 shadow-md dark:border-[#F5EBDD]/25 sm:block"
              />

              {/* Static Decorative Shape 4: Sky Soft Ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 bottom-20 z-10 hidden h-12 w-12 rounded-full border-[5px] border-white/85 bg-[#B7D8F2]/55 shadow-md dark:border-[#F5EBDD]/30 sm:block"
              />

              {/* Main Natural Portrait Frame — snappy GPU-only entrance */}
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 mx-auto w-[84%] transform-gpu sm:w-[78%]"
              >
                <EditorialImageSlot
                  asset={portrait}
                  fallbackTitle="Portrait de Cédrine"
                  fallbackHint="Vidéo du KickOff 2026"
                  variant="portrait"
                  defaultRotate={1.8}
                  tapeColor="#E7A49B"
                  aspectClass="aspect-[4/5]"
                  priority
                  href={KICKOFF_VIDEO_URL}
                  linkLabel="Vidéo du KickOff"
                />
              </motion.div>

              {/* Overlapping Artistic Makeup Collage Card — crisp GPU-only entrance */}
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-20 -mt-20 ml-auto w-[54%] transform-gpu sm:-mt-24 sm:w-[48%]"
              >
                <EditorialImageSlot
                  asset={artisticPhoto}
                  fallbackTitle="Portrait de Cédrine"
                  fallbackHint="Portrait secondaire"
                  variant="portrait"
                  defaultRotate={-4.5}
                  tapeColor="#CDB8F0"
                  aspectClass="aspect-square"
                  priority
                />
              </motion.div>

            </div>
          </div>
        </div>

        {/* Quick Recruiter Scan: Master de droit & Key Strengths */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {RECRUITER_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.target.id, item.target.theme)}
                data-cursor="Voir"
                className="group flex items-start gap-3 rounded-2xl border border-white/85 bg-white/75 p-4 text-left shadow-[0_12px_28px_-16px_rgba(37,37,37,0.12)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white cursor-pointer dark:border-[#F5EBDD]/15 dark:bg-[#2A2523]/80 dark:hover:bg-[#332D2A]"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.bgClass} ${item.accentClass}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#252525] group-hover:text-[#C94F7C] transition-colors dark:text-[#F5EBDD] dark:group-hover:text-[#F08AA8]">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-[#252525]/75 dark:text-[#F5EBDD]/75">
                    {item.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </motion.div>

        {/* Below Hero 1: Apprenticeship Search Bar Pill with pulsing status */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          className="mt-14 sm:mt-16"
        >
          <motion.button
            type="button"
            whileHover={reducedMotion ? undefined : { y: -3, scale: 1.01 }}
            whileTap={reducedMotion ? undefined : { scale: 0.99 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            onClick={() => onNavigate('contact', 'pink')}
            data-cursor="Contact"
            className="group mx-auto flex w-full max-w-4xl flex-col items-start justify-between gap-3 rounded-3xl border border-white/85 bg-white/75 px-6 py-4 text-left shadow-[0_18px_40px_-16px_rgba(37,37,37,0.14)] backdrop-blur-md hover:bg-white/95 sm:flex-row sm:items-center sm:rounded-full sm:px-7 sm:py-3.5 cursor-pointer dark:border-[#F5EBDD]/15 dark:bg-[#2A2523]/80 dark:hover:bg-[#332D2A]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#252525] text-white transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105 dark:bg-[#F5EBDD] dark:text-[#252525]">
                <Search className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#252525] dark:text-[#F5EBDD] sm:text-base">
                  Je cherche une alternance de 2 ans près de Chessy (77)
                </p>
                <p className="text-xs text-[#252525]/70 dark:text-[#F5EBDD]/70 sm:text-sm">
                  Mastère Stratégie Marketing · 2026–2028 · Chessy, Val d&rsquo;Europe, Marne-la-Vallée, Meaux &amp; RER A jusqu&rsquo;à Paris
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#C94F7C] dark:text-[#F08AA8] whitespace-nowrap">
                <span className="relative flex h-2.5 w-2.5">
                  {!reducedMotion && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C94F7C] dark:bg-[#F08AA8] opacity-65" />
                  )}
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#C94F7C] dark:bg-[#F08AA8]" />
                </span>
                Disponible immédiatement
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F5EBDD] text-[#252525] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:bg-[#3A3330] dark:text-[#F5EBDD]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </motion.button>
        </motion.div>

        {/* Below Hero 1b: Published Book Spotlight Banner */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22, delay: 0.06 }}
          className="mt-4"
        >
          <motion.a
            href={PUBLISHED_BOOK.url}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={reducedMotion ? undefined : { y: -3, scale: 1.01 }}
            whileTap={reducedMotion ? undefined : { scale: 0.99 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            data-cursor="Lire"
            className="group mx-auto flex w-full max-w-4xl flex-col items-start justify-between gap-3 rounded-3xl border border-[#C94F7C]/30 bg-gradient-to-r from-[#FFFDF9]/92 via-[#F9EAE4]/88 to-[#F3EAFC]/88 px-6 py-4 text-left shadow-[0_18px_40px_-16px_rgba(201,79,124,0.18)] backdrop-blur-md transition-colors hover:border-[#C94F7C]/55 sm:flex-row sm:items-center sm:rounded-full sm:px-7 sm:py-3.5 dark:border-[#F08AA8]/35 dark:from-[#2F2428]/90 dark:via-[#2C242C]/90 dark:to-[#272233]/90"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C94F7C] text-white transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105 dark:bg-[#F08AA8] dark:text-[#252525]">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#252525] dark:text-[#F5EBDD] sm:text-base">
                  Mon livre est publié : <span className="italic">« {PUBLISHED_BOOK.title} »</span>
                </p>
                <p className="text-xs text-[#252525]/75 dark:text-[#F5EBDD]/75 sm:text-sm">
                  {PUBLISHED_BOOK.ebookStatus} · {PUBLISHED_BOOK.paperbackStatus}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#252525] px-4 py-1.5 text-xs font-semibold text-white transition-colors group-hover:bg-[#C94F7C] whitespace-nowrap dark:bg-[#F5EBDD] dark:text-[#252525] dark:group-hover:bg-[#F08AA8]">
                <span>{PUBLISHED_BOOK.ctaLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </div>
          </motion.a>
        </motion.div>

        {/* Repères Bar */}
        <ScrollReveal reducedMotion={reducedMotion} delay={0.08} yOffset={16}>
          <div className="mt-10 border-y border-[#252525]/12 py-4 dark:border-[#F5EBDD]/15">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-xs font-medium text-[#252525]/80 dark:text-[#F5EBDD]/80 sm:text-sm">
              {REPERES_ITEMS.map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-4">
                  {idx === 0 ? (
                    <a
                      href={APPRENTICESHIP_DETAILS.formationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 underline decoration-[#C94F7C]/60 underline-offset-4 transition-colors hover:text-[#C94F7C] dark:decoration-[#F08AA8]/60 dark:hover:text-[#F08AA8]"
                    >
                      <span>{item}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ) : (
                    <span>{item}</span>
                  )}
                  {idx < REPERES_ITEMS.length - 1 && (
                    <span aria-hidden="true" className="text-[#252525]/35 dark:text-[#F5EBDD]/35">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}
