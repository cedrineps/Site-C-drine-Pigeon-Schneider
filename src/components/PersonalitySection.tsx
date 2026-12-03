import { useState } from 'react';
import {
  BookOpen,
  Brain,
  ChevronDown,
  Compass,
  Cpu,
  ExternalLink,
  Globe,
  Info,
  Music,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DIGITAL_ENVIRONMENT,
  MARKETING_METHODS,
  NEUROMARKETING_FOUNDATIONS,
  PUBLISHED_BOOK,
} from '../data/initialPortfolio';
import { CollapsibleSection } from './CollapsibleSection';

interface PersonalitySectionProps {
  reducedMotion: boolean;
}

const INTERESTS: Array<{
  id: string;
  icon: typeof BookOpen;
  title: string;
  detail: string;
  note: string;
  linkUrl?: string;
  linkLabel?: string;
}> = [
  {
    id: 'ecriture',
    icon: BookOpen,
    title: 'Écriture & narration',
    detail:
      'Romans, carnets et goût des mots justes — façonner des récits immersifs, structurer un propos et donner une voix singulière à chaque projet.',
    note: 'Style & storytelling',
  },
  {
    id: 'musique',
    icon: Music,
    title: 'Musique',
    detail:
      'Classique, jazz, pop, rock — une écoute curieuse qui nourrit le rythme, les ambiances et la sensibilité.',
    note: 'Éclectisme & tempo',
  },
  {
    id: 'anglais',
    icon: Globe,
    title: 'Anglais · Niveau B1',
    detail:
      'Compréhension et expression professionnelle pour suivre les tendances et échanges internationaux.',
    note: 'Ouverture',
  },
];

const QUALITIES = [
  {
    title: 'Analyse, recherche & rédaction',
    desc: 'Des réflexes acquis dans le juridique, aujourd’hui transférés pour structurer des études de marché et rédiger avec justesse.',
  },
  {
    title: 'Créativité & stratégie liées',
    desc: 'Imaginer un concept, penser son positionnement et concevoir ses supports visuels dans un même mouvement.',
  },
  {
    title: 'Construction d’univers cohérents',
    desc: 'Faire en sorte que mots, images, couleurs, message et expérience racontent exactement la même histoire.',
  },
  {
    title: 'Organisation & sens du collectif',
    desc: 'Tenir les délais, coordonner les équipes et savoir écouter pour trouver des solutions constructives.',
  },
  {
    title: 'De la compréhension scientifique au concret',
    desc: 'Relier l’éclairage psychologique et cognitif du consommateur à des actions marketing réalistes en entreprise, en distinguant toujours acquis académiques, conception pédagogique, outils et pratique professionnelle.',
  },
];

export function PersonalitySection({ reducedMotion }: PersonalitySectionProps) {
  const [openInterestId, setOpenInterestId] = useState<string | null>('ecriture');
  const [openQualityTitle, setOpenQualityTitle] = useState<string | null>(QUALITIES[0].title);

  return (
    <section id="personality" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="max-w-2xl"
        >
          <p className="font-hand text-2xl font-bold text-[#4F6638] dark:text-[#C5D9AA] sm:text-3xl">
            03. Ce qui m&rsquo;anime au quotidien
          </p>
          <h2 className="font-display headline-balance mt-2 text-4xl font-bold tracking-tight text-[#252525] dark:text-[#F5EBDD] sm:text-5xl">
            A little bit of everything
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#252525]/85 dark:text-[#F5EBDD]/82">
            Derrière chaque stratégie de communication, il y a une sensibilité personnelle : des
            lectures, un premier livre publié, des notes musicales et une façon d&rsquo;aborder le
            collectif.
          </p>
        </motion.div>

        {/* Highlighted Published Book Card */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="relative mt-8 overflow-hidden rounded-[28px] border border-[#C94F7C]/30 bg-gradient-to-br from-[#FFFDF9]/95 via-[#FBF0EC]/90 to-[#F4ECFA]/90 p-6 shadow-[0_20px_44px_-18px_rgba(201,79,124,0.2)] backdrop-blur-md dark:border-[#F08AA8]/35 dark:from-[#2F2428]/92 dark:via-[#2A242B]/90 dark:to-[#24212E]/90 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 left-12 h-5 w-24 -rotate-1 rounded-sm bg-[#E7A49B] opacity-90 shadow-xs"
          />

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-hand text-2xl font-bold text-[#C94F7C] dark:text-[#F08AA8]">
                  Nouvelle publication · Autrice publiée
                </span>
                <span className="inline-flex items-center rounded-full border border-[#4F6638]/30 bg-[#D9E1CC]/70 px-3 py-0.5 text-xs font-semibold text-[#334622] dark:border-[#C5D9AA]/30 dark:bg-[#2F3B29] dark:text-[#C5D9AA]">
                  {PUBLISHED_BOOK.ebookStatus}
                </span>
                <span className="inline-flex items-center rounded-full border border-[#8D690B]/30 bg-[#FAF0CC]/85 px-3 py-0.5 text-xs font-semibold text-[#755606] dark:border-[#F5D87A]/30 dark:bg-[#3A311B] dark:text-[#F5D87A]">
                  {PUBLISHED_BOOK.paperbackStatus}
                </span>
              </div>

              <h3 className="font-display mt-2.5 text-2xl font-bold text-[#252525] dark:text-[#F5EBDD] sm:text-3xl">
                « {PUBLISHED_BOOK.title} »
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-[#252525]/82 dark:text-[#F5EBDD]/82 sm:text-base">
                {PUBLISHED_BOOK.summary} Un projet d&rsquo;écriture mené de bout en bout, de la
                structuration narrative jusqu&rsquo;à la mise en ligne officielle.
              </p>
            </div>

            <div className="shrink-0">
              <a
                href={PUBLISHED_BOOK.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Lire"
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#252525] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(37,37,37,0.4)] transition-colors hover:bg-[#C94F7C] whitespace-nowrap dark:bg-[#F5EBDD] dark:text-[#252525] dark:hover:bg-[#F08AA8]"
              >
                <BookOpen className="h-4 w-4 text-[#E7A49B] dark:text-[#C94F7C]" />
                <span>{PUBLISHED_BOOK.ctaLabel}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* Counter-tilted Scrapbook Open-Notebook Spread with Collapsible Accordions */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Page: Interests */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: -24, rotate: -1.4 }}
            whileInView={{ opacity: 1, x: 0, rotate: -0.6 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            className="relative rounded-[28px] border border-white/85 bg-[#FFFDF9]/85 p-6 shadow-[0_18px_40px_-18px_rgba(37,37,37,0.12)] backdrop-blur-md transition-colors duration-400 dark:border-[#F5EBDD]/15 dark:bg-[#262A23]/90 sm:p-7 lg:col-span-6"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-12 h-5 w-20 -rotate-2 rounded-sm bg-[#D9E1CC] opacity-90 shadow-xs"
            />
            <div className="flex items-baseline justify-between gap-3 border-b border-[#252525]/10 pb-4 dark:border-[#F5EBDD]/15">
              <h3 className="font-display text-2xl font-bold text-[#252525] dark:text-[#F5EBDD]">
                Centres d&rsquo;intérêt
              </h3>
              <span className="font-hand text-lg text-[#4F6638] dark:text-[#C5D9AA]">
                3 rubriques déroulantes
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {INTERESTS.map((item) => {
                const Icon = item.icon;
                const isOpen = openInterestId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#252525]/8 bg-[#F5EBDD]/45 transition-colors dark:border-[#F5EBDD]/12 dark:bg-[#1E221C]/75"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenInterestId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl p-3.5 text-left cursor-pointer hover:bg-[#F5EBDD]/75 dark:hover:bg-white/5"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D9E1CC]/75 text-[#252525] dark:bg-[#363E31] dark:text-[#F5EBDD]">
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-display text-base font-bold text-[#252525] dark:text-[#F5EBDD] sm:text-lg">
                            {item.title}
                          </h4>
                          <span className="font-hand block text-base text-[#4F6638] dark:text-[#C5D9AA]">
                            {item.note}
                          </span>
                        </div>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#252525]/70 transition-transform duration-300 dark:text-[#F5EBDD]/70 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{ duration: reducedMotion ? 0 : 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-[#252525]/8 px-4 pt-3 pb-4 dark:border-[#F5EBDD]/10">
                            <p className="text-sm leading-relaxed text-[#252525]/82 dark:text-[#F5EBDD]/82">
                              {item.detail}
                            </p>
                            {item.linkUrl && (
                              <a
                                href={item.linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#C94F7C] underline decoration-[#C94F7C]/55 underline-offset-4 transition-colors hover:text-[#252525] dark:text-[#F08AA8] dark:hover:text-[#F5EBDD]"
                              >
                                <span>{item.linkLabel}</span>
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Page: Qualities */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: 24, rotate: 1.4 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0.6 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            className="relative rounded-[28px] border border-white/85 bg-[#FFFDF9]/85 p-6 shadow-[0_18px_40px_-18px_rgba(37,37,37,0.12)] backdrop-blur-md transition-colors duration-400 dark:border-[#F5EBDD]/15 dark:bg-[#262A23]/90 sm:p-7 lg:col-span-6"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 right-12 h-5 w-20 rotate-2 rounded-sm bg-[#F1D16F]/85 opacity-90 shadow-xs"
            />
            <div className="flex items-baseline justify-between gap-3 border-b border-[#252525]/10 pb-4 dark:border-[#F5EBDD]/15">
              <h3 className="font-display text-2xl font-bold text-[#252525] dark:text-[#F5EBDD]">
                Savoir-être &amp; forces
              </h3>
              <span className="font-hand text-lg text-[#4F6638] dark:text-[#C5D9AA]">
                5 atouts clés
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {QUALITIES.map((q) => {
                const isOpen = openQualityTitle === q.title;
                return (
                  <div
                    key={q.title}
                    className="rounded-2xl border border-[#252525]/8 bg-[#F5EBDD]/45 transition-colors dark:border-[#F5EBDD]/12 dark:bg-[#1E221C]/75"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenQualityTitle(isOpen ? null : q.title)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl p-3.5 text-left cursor-pointer hover:bg-[#F5EBDD]/75 dark:hover:bg-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D9E1CC]/75 text-[#4F6638] dark:bg-[#363E31] dark:text-[#C5D9AA]">
                          <Sparkles className="h-4 w-4" />
                        </span>
                        <h4 className="font-display text-base font-bold text-[#252525] dark:text-[#F5EBDD]">
                          {q.title}
                        </h4>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#252525]/70 transition-transform duration-300 dark:text-[#F5EBDD]/70 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{ duration: reducedMotion ? 0 : 0.22 }}
                          className="overflow-hidden"
                        >
                          <p className="border-t border-[#252525]/8 px-4 pt-3 pb-4 text-sm leading-relaxed text-[#252525]/82 dark:border-[#F5EBDD]/10 dark:text-[#F5EBDD]/82">
                            {q.desc}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Canonical Competencies & Digital Environment Collapsibles */}
        <div className="mt-8 space-y-5">
          <CollapsibleSection
            kicker="Acquis académiques & conception pédagogique"
            title="Méthodes marketing & bases de neuromarketing"
            badge="Formation · Projets académiques"
            summary="Personas, SWOT, 5 forces de Porter, PESTEL, mappings · Nudges, biais cognitifs, effet de halo · Conception pédagogique EEG & eye-tracking"
            headerAccentClass="text-[#4F6638] dark:text-[#C5D9AA]"
            reducedMotion={reducedMotion}
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Marketing Methods */}
              <div className="rounded-2xl border border-[#252525]/10 bg-[#F5EBDD]/45 p-5 dark:border-[#F5EBDD]/12 dark:bg-[#1E221C]/75 lg:col-span-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D9E1CC]/80 text-[#4F6638] dark:bg-[#363E31] dark:text-[#C5D9AA]">
                    <Compass className="h-4 w-4" />
                  </span>
                  <div>
                    <h4 className="font-display text-lg font-bold text-[#252525] dark:text-[#F5EBDD]">
                      Méthodes marketing mobilisées
                    </h4>
                    <p className="text-[11px] font-medium text-[#252525]/65 dark:text-[#F5EBDD]/65">
                      Travaux académiques et projets marketing
                    </p>
                  </div>
                </div>

                <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  {MARKETING_METHODS.map((method) => (
                    <li
                      key={method}
                      className="flex items-center gap-2.5 rounded-xl border border-[#252525]/8 bg-white/80 px-3.5 py-2 text-sm font-medium text-[#252525] dark:border-[#F5EBDD]/10 dark:bg-[#262A23]/90 dark:text-[#F5EBDD]"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F6638] dark:bg-[#C5D9AA]"
                      />
                      <span>{method}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right: Neuromarketing & Consumer Psychology */}
              <div className="rounded-2xl border border-[#252525]/10 bg-[#F5EBDD]/45 p-5 dark:border-[#F5EBDD]/12 dark:bg-[#1E221C]/75 lg:col-span-7">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9E0F8] text-[#6F4FA6] dark:bg-[#332944] dark:text-[#D2BFF7]">
                    <Brain className="h-4 w-4" />
                  </span>
                  <div>
                    <h4 className="font-display text-lg font-bold text-[#252525] dark:text-[#F5EBDD]">
                      Neuromarketing &amp; psychologie du consommateur
                    </h4>
                    <p className="text-[11px] font-medium text-[#252525]/65 dark:text-[#F5EBDD]/65">
                      Notions abordées en formation · Intérêt professionnel : conseil en neuromarketing
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {NEUROMARKETING_FOUNDATIONS.notions.map((notion) => (
                    <span
                      key={notion}
                      className="rounded-xl border border-[#6F4FA6]/20 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#252525] dark:border-[#D2BFF7]/20 dark:bg-[#262A23]/90 dark:text-[#F5EBDD]"
                    >
                      {notion}
                    </span>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-[#C94F7C]/20 bg-[#F6DCD8]/45 p-3.5 dark:border-[#F08AA8]/25 dark:bg-[#33242B]/70">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#C94F7C] dark:text-[#F08AA8]">
                    <Info className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Conception pédagogique de protocoles :{' '}
                      {NEUROMARKETING_FOUNDATIONS.experimentalDesign.toolsStudied.join(' & ')}
                    </span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#252525]/80 dark:text-[#F5EBDD]/80">
                    {NEUROMARKETING_FOUNDATIONS.experimentalDesign.clarification}
                  </p>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#252525]/80 dark:text-[#F5EBDD]/80">
                  <strong>Orientation recherchée :</strong> {NEUROMARKETING_FOUNDATIONS.goal}
                </p>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            kicker="Outils utilisés & environnement technique"
            title="Environnement numérique & écosystème IA"
            badge="6 domaines · Distinction IA / Orca"
            summary="ChatGPT, Claude, Google AI Studio · Orca (orchestrateur d’agents IA) · Canva, Figma · GitHub, Netlify · Milanote · Excel, Word"
            headerAccentClass="text-[#6F4FA6] dark:text-[#D2BFF7]"
            reducedMotion={reducedMotion}
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {DIGITAL_ENVIRONMENT.domains.map((entry) => (
                <div
                  key={entry.domain}
                  className="flex flex-col justify-between rounded-2xl border border-[#252525]/10 bg-[#F5EBDD]/45 p-4 dark:border-[#F5EBDD]/12 dark:bg-[#1E221C]/75"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4F6638] dark:text-[#C5D9AA]">
                        <Cpu className="h-3.5 w-3.5" />
                        <span>{entry.domain}</span>
                      </span>
                      {entry.url && (
                        <a
                          href={entry.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C94F7C] underline underline-offset-2 hover:text-[#252525] dark:text-[#F08AA8] dark:hover:text-[#F5EBDD]"
                        >
                          <span>orca.dev</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <p className="font-display mt-2 text-base font-bold text-[#252525] dark:text-[#F5EBDD]">
                      {entry.tools}
                    </p>
                  </div>
                  {entry.note && (
                    <p className="mt-2.5 border-t border-[#252525]/8 pt-2 text-[11px] leading-relaxed text-[#252525]/75 dark:border-[#F5EBDD]/10 dark:text-[#F5EBDD]/75">
                      {entry.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CollapsibleSection>
        </div>
      </div>
    </section>
  );
}
