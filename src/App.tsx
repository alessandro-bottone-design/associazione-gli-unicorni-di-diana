import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import {
  ArrowDown, ArrowDownRight, ArrowUpRight, Bone, Calendar,
  Droplet, Facebook, FileText, GraduationCap,
  Instagram, MapPin, Phone,
} from 'lucide-react'
import { domAnimation, LazyMotion, MotionConfig, useReducedMotion } from 'motion/react'
import {
  chapters, contacts, dianaPortrait, donation,
  foundation, solidarity,
} from './content'
import type { ArchiveEventItem, FeaturedProject, SolidarityProduct, UpcomingEvent } from './content'
import { useCmsContent } from './content/useCmsContent'
import type { StopId } from './worldflight'
import { asset } from './lib/utils'
import GadgetGallery from './components/GadgetGallery'
import { rainbowBorder, rainbowGradient, rainbowPastelWash, rainbowSurface } from './rainbow'

const SphereImageGrid = lazy(() => import('./components/ui/img-sphere'))
const ExpandableGallery = lazy(() => import('./components/ui/gallery-animation'))
const ImmersiveWorldCanvas = lazy(() => import('./worldflight/ImmersiveWorldCanvas'))

const rainbowVars = {
  '--rainbow-gradient': rainbowGradient,
  '--rainbow-border': rainbowBorder,
  '--rainbow-pastel': rainbowPastelWash,
  '--rainbow-surface': rainbowSurface,
} as const
const rainbowStyle = rainbowVars as CSSProperties

function ExternalLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

function SiteHeader({ activeChapter }: { activeChapter: StopId }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#inizio" aria-label={`${foundation}, inizio pagina`}>
          <img src={asset('/media/pittogramma.svg')} width="38" height="44" alt="" />
        </a>
        <nav className="site-nav" aria-label="Sezioni della pagina">
          {chapters.map(({ id, label }) => {
            const isCurrent = id === activeChapter
            return (
              <a
                key={id}
                href={`#${id}`}
                className={isCurrent ? 'is-active' : undefined}
                aria-current={isCurrent ? 'location' : undefined}
              >
                {label}
              </a>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section id="inizio" className="hero-section" aria-labelledby="hero-title" tabIndex={-1}>
      <h1 id="hero-title" className="sr-only">
        {foundation}
      </h1>
      <div className="shell hero-shell">
        <div className="hero-stage-box">
          <figure className="hero-logo-figure">
            <picture className="hero-logo-picture">
              <source media="(min-width: 768px)" srcSet={asset('/media/logo-orizzontale.svg')} />
              <img
                className="hero-logo-img"
                src={asset('/media/logo-verticale.svg')}
                alt="Associazione Gli Unicorni di Diana"
                fetchPriority="high"
              />
            </picture>
          </figure>
        </div>

        <a className="hero-scroll-cue" href="#storia">
          <span>Scorri per iniziare il viaggio</span>
          <span className="hero-scroll-icon" aria-hidden="true">
            <ArrowDown size={16} />
          </span>
        </a>
      </div>
    </section>
  )
}

function Story() {
  return (
    <section id="storia" className="chapter story" aria-labelledby="story-title" tabIndex={-1}>
      <div className="shell chapter-shell">
        <div className="story-layout">
          <div className="story-copy glass-card">
            <h2 id="story-title">Da Diana, il primo passo</h2>
            <p className="story-lead">
              Diana aveva sei anni: nel suo ricordo portiamo nelle scuole e negli ospedali la cultura del dono di sangue
              e midollo osseo.
            </p>
            <div className="story-actions">
              <a className="button button-ink" href="#obiettivi">
                <span>Scopri come donare</span>
                <ArrowDownRight size={17} />
              </a>
            </div>
          </div>

          <figure className="story-portrait glass-card">
            <img
              src={dianaPortrait.src}
              width={dianaPortrait.width}
              height={dianaPortrait.height}
              alt="Ritratto di Diana"
              decoding="async"
            />
          </figure>
        </div>
      </div>
    </section>
  )
}

function Objectives() {
  return (
    <section id="obiettivi" className="chapter objectives" aria-labelledby="objectives-title" tabIndex={-1}>
      <div className="shell chapter-shell">
        <div className="section-heading section-heading--centered">
          <h2 id="objectives-title">Come si comincia a donare</h2>
        </div>

        <div className="pathways">
          <article className="pathway glass-card">
            <div className="pathway-top">
              <span className="pathway-icon" aria-hidden="true">
                <Droplet size={24} strokeWidth={1.7} />
              </span>
              <span className="pathway-age">Dai 18 anni</span>
            </div>
            <h3>Donare il sangue</h3>
            <p>Scopri come funziona la donazione periodica e trova il centro trasfusionale più vicino.</p>
            <div className="pathway-links">
              <ExternalLink className="button button-outline" href={donation.blood}>
                <span>Guida alla donazione di sangue</span>
                <ArrowUpRight size={16} />
              </ExternalLink>
            </div>
          </article>

          <article className="pathway glass-card">
            <div className="pathway-top">
              <span className="pathway-icon" aria-hidden="true">
                <Bone size={24} strokeWidth={1.7} />
              </span>
              <span className="pathway-age">Tra 18 e 35 anni</span>
            </div>
            <h3>Donare il midollo osseo</h3>
            <p>L’iscrizione al Registro Donatori (IBMDR) richiede solo un prelievo di sangue o un tampone salivare.</p>
            <div className="pathway-links">
              <ExternalLink className="button button-ink" href={donation.marrow}>
                <span>Iscriviti al registro donatori</span>
                <ArrowUpRight size={16} />
              </ExternalLink>
              <ExternalLink className="text-link resource-link" href={asset('/media/archivio/guida-midollo.pdf')}>
                <FileText size={16} />
                <span>Scarica il pieghevole informativo (PDF)</span>
                <ArrowUpRight size={15} />
              </ExternalLink>
            </div>
          </article>
        </div>

        <div className="school-banner glass-card">
          <div className="school-banner-copy">
            <span className="school-banner-icon" aria-hidden="true">
              <GraduationCap size={24} strokeWidth={1.7} />
            </span>
            <strong>Vuoi portare l’Associazione nella tua scuola?</strong>
          </div>
          <a className="button button-ink" href={`tel:${contacts.telephone}`}>
            <Phone size={16} />
            <span>Chiama Rossella · {contacts.phone}</span>
          </a>
        </div>
      </div>
    </section>
  )
}

function Projects({ projects }: { projects: readonly FeaturedProject[] }) {
  return (
    <section id="progetti" className="chapter projects" aria-labelledby="projects-title" tabIndex={-1}>
      <div className="shell chapter-shell">
        <div className="section-heading section-heading--centered">
          <h2 id="projects-title">I progetti in evidenza</h2>
        </div>
        <Suspense
          fallback={
            <div className="projects-gallery" aria-hidden="true">
              <div className="expandable-gallery-row" />
            </div>
          }
        >
          <ExpandableGallery projects={projects} className="projects-gallery" />
        </Suspense>
      </div>
    </section>
  )
}

function UpcomingEventsSection({ events }: { events: readonly UpcomingEvent[] }) {
  return (
    <section id="nuovi-eventi" className="chapter upcoming" aria-labelledby="upcoming-title" tabIndex={-1}>
      <div className="shell chapter-shell upcoming-split-layout">
        <div className="upcoming-3d-window" aria-hidden="true" />

        <div className="upcoming-content-col">
          <div className="section-heading">
            <h2 id="upcoming-title">Nuovi eventi</h2>
          </div>

          {events.length > 0 ? (
            <div className="upcoming-stack">
              {events.map((item) => (
                <article key={item.id} className="upcoming-card glass-card">
                  <div className="upcoming-card-media">
                    <img src={item.imageSrc} alt={item.title} loading="lazy" />
                  </div>
                  <div className="upcoming-card-body">
                    <div className="upcoming-card-meta">
                      <span className="upcoming-category-pill">{item.category}</span>
                      {item.dateLabel && (
                        <span className="upcoming-meta-pill">
                          <Calendar size={14} strokeWidth={1.8} />
                          <time dateTime={item.dateIso}>{item.dateLabel}</time>
                        </span>
                      )}
                      {item.place && (
                        <span className="upcoming-meta-pill">
                          <MapPin size={14} strokeWidth={1.8} />
                          <span>{item.place}</span>
                        </span>
                      )}
                    </div>
                    <h3>{item.title}</h3>
                    <p className="upcoming-card-summary">{item.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="upcoming-empty glass-card">
              <p>Nuovi appuntamenti in preparazione.</p>
              <a className="button button-ink" href={`tel:${contacts.telephone}`}>
                <Phone size={18} />
                <span>Chiama Rossella · {contacts.phone}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function computeSphereSize() {
  if (typeof window === 'undefined') return 520
  if (window.innerWidth < 720) {
    return Math.round(Math.min(360, window.innerWidth - 48))
  }
  if (window.innerWidth < 1024) {
    return Math.round(Math.min(480, window.innerWidth * 0.68))
  }
  return 560
}

function Archive({ sphereItems }: { sphereItems: ArchiveEventItem[] }) {
  const [sphereSize, setSphereSize] = useState(computeSphereSize)

  useEffect(() => {
    function update() {
      setSphereSize(computeSphereSize())
    }
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return (
    <section id="eventi" className="chapter archive" aria-labelledby="archive-title" tabIndex={-1}>
      <div className="shell chapter-shell">
        <div className="archive-stage">
          <div className="archive-heading glass-card">
            <h2 id="archive-title">Dove ci siamo incontrati</h2>
          </div>
          <div className="archive-sphere">
            <Suspense
              fallback={<div aria-hidden="true" style={{ width: sphereSize, height: sphereSize }} />}
            >
              <SphereImageGrid
                images={sphereItems}
                containerSize={sphereSize}
                sphereRadius={Math.round(sphereSize * 0.4)}
                dragSensitivity={0.65}
                momentumDecay={0.96}
                maxRotationSpeed={6}
                baseImageScale={0.17}
                hoverScale={1.18}
                autoRotate
                autoRotateSpeed={0.2}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  )
}

function Gadgets({
  gadgets,
  selectedId,
  onSelect,
  webglUnavailable,
}: {
  gadgets: readonly SolidarityProduct[]
  selectedId: string
  onSelect: (id: string) => void
  webglUnavailable: boolean
}) {
  const activeItem = gadgets.find((g) => g.id === selectedId) ?? gadgets[0] ?? solidarity.find((g) => g.kind === 'solidale') ?? solidarity[0]

  return (
    <section id="gadget" className="chapter gadgets" aria-labelledby="gadgets-title" tabIndex={-1}>
      <div className="shell chapter-shell">
        <div className="gadgets-showcase">
          <div className="gadgets-stage-col">
            {webglUnavailable ? (
              <div className="gadget-stage-fallback glass-card">
                <img src={activeItem.src} alt={activeItem.alt} />
              </div>
            ) : (
              <div className="gadget-open-stage-window" aria-hidden="true" />
            )}
          </div>

          <div className="gadgets-info-col">
            <div className="gadgets-header-inline">
              <h2 id="gadgets-title">I gadget dell’Associazione</h2>
            </div>
            <GadgetGallery gadgets={gadgets} selectedId={selectedId} onSelect={onSelect} />
          </div>
        </div>
      </div>
    </section>
  )
}

function FreeGadgets({
  gadgets,
  selectedId,
  onSelect,
  webglUnavailable,
}: {
  gadgets: readonly SolidarityProduct[]
  selectedId: string
  onSelect: (id: string) => void
  webglUnavailable: boolean
}) {
  const activeItem = gadgets.find((g) => g.id === selectedId) ?? gadgets[0]

  return (
    <section id="omaggi" className="chapter gadgets gadgets--free" aria-labelledby="omaggi-title" tabIndex={-1}>
      <div className="shell chapter-shell">
        <div className="gadgets-showcase">
          <div className="gadgets-stage-col">
            {webglUnavailable ? (
              activeItem && (
                <div className="gadget-stage-fallback glass-card">
                  <img src={activeItem.src} alt={activeItem.alt} />
                </div>
              )
            ) : (
              <div className="gadget-open-stage-window" aria-hidden="true" />
            )}
          </div>

          <div className="gadgets-info-col">
            <div className="gadgets-header-inline">
              <h2 id="omaggi-title">Gadget gratuiti</h2>
            </div>
            <GadgetGallery
              gadgets={gadgets}
              selectedId={selectedId}
              onSelect={onSelect}
              note="Spilla, penna e bracciale sono omaggi dell’Associazione: chiedili a Rossella."
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function Contacts() {
  return (
    <section id="contatti" className="chapter contact" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="shell chapter-shell">
        {/* Breathing 3D window above Contacts where the 2,200 particles form the Grand Final Winged Heart */}
        <div className="contact-heart-3d-window" aria-hidden="true" />

        <div className="contact-card glass-card">
          <h2 id="contact-title">Contatti</h2>
          <div className="contact-actions">
            <a className="button button-ink" href={`tel:${contacts.telephone}`}>
              <Phone size={18} />
              <span>{contacts.phone}</span>
            </a>
            <ExternalLink className="button button-outline" href={contacts.instagram}>
              <Instagram size={18} />
              <span>Instagram</span>
              <ArrowUpRight size={15} />
            </ExternalLink>
            <ExternalLink className="button button-outline" href={contacts.facebook}>
              <Facebook size={18} />
              <span>Facebook</span>
              <ArrowUpRight size={15} />
            </ExternalLink>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [activeChapter, setActiveChapter] = useState<StopId>('inizio')
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const { projects, upcomingEvents, gadgets, sphereItems } = useCmsContent()
  const solidaleItems = useMemo(() => {
    const list = gadgets.filter((g) => g.kind === 'solidale')
    return list.length > 0 ? list : solidarity.filter((g) => g.kind === 'solidale')
  }, [gadgets])
  const omaggioItems = useMemo(() => {
    const list = gadgets.filter((g) => g.kind === 'gratuito')
    return list.length > 0 ? list : solidarity.filter((g) => g.kind === 'gratuito')
  }, [gadgets])
  const [pickedSolidaleId, setPickedSolidaleId] = useState<string>('')
  const [pickedOmaggioId, setPickedOmaggioId] = useState<string>('')
  // Keep selections valid if the CMS list changes
  const selectedSolidaleId = solidaleItems.some((g) => g.id === pickedSolidaleId)
    ? pickedSolidaleId
    : solidaleItems[0]?.id ?? ''
  const selectedOmaggioId = omaggioItems.some((g) => g.id === pickedOmaggioId)
    ? pickedOmaggioId
    : omaggioItems[0]?.id ?? ''
  const allGadgets = useMemo(() => [...solidaleItems, ...omaggioItems], [solidaleItems, omaggioItems])
  const onSelectGadget = useCallback(
    (id: string) => {
      const item = allGadgets.find((g) => g.id === id)
      if (!item) return
      if (item.kind === 'gratuito') setPickedOmaggioId(id)
      else setPickedSolidaleId(id)
    },
    [allGadgets],
  )
  const reducedMotion = useReducedMotion() ?? false

  const onUnavailable = useCallback(() => {
    setWebglUnavailable(true)
  }, [])

  useLayoutEffect(() => {
    const rootStyle = document.documentElement.style
    Object.entries(rainbowVars).forEach(([name, value]) => {
      rootStyle.setProperty(name, value)
    })
  }, [])

  useEffect(() => {
    const sectionIds = chapters.map((c) => c.id)
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (!elements.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveChapter(visible[0].target.id as StopId)
        }
      },
      { rootMargin: '-22% 0px -45% 0px', threshold: [0.15, 0.4, 0.7] },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="immersive-scroll-page" data-chapter={activeChapter} style={rainbowStyle}>
          <div className="page-atmosphere" aria-hidden="true" />
          <a className="skip-link" href="#inizio">
            Vai al contenuto
          </a>
          <SiteHeader activeChapter={activeChapter} />

          {/* Unified Full-Screen Living 3D Pointcloud & Gadget World (Zero 3D Unicorns) */}
          {!webglUnavailable && (
            <Suspense fallback={null}>
              <ImmersiveWorldCanvas
                gadgets={allGadgets}
                selectedSolidaleId={selectedSolidaleId}
                selectedOmaggioId={selectedOmaggioId}
                onSelectGadget={onSelectGadget}
                reducedMotion={reducedMotion}
                isGadgetChapter={activeChapter === 'gadget' || activeChapter === 'omaggi'}
                onUnavailable={onUnavailable}
              />
            </Suspense>
          )}

          <main className="immersive-main">
            <Hero />
            <Story />
            <Objectives />
            <Projects projects={projects} />
            <UpcomingEventsSection events={upcomingEvents} />
            <Archive sphereItems={sphereItems} />
            <Gadgets
              gadgets={solidaleItems}
              selectedId={selectedSolidaleId}
              onSelect={onSelectGadget}
              webglUnavailable={webglUnavailable}
            />
            <FreeGadgets
              gadgets={omaggioItems}
              selectedId={selectedOmaggioId}
              onSelect={onSelectGadget}
              webglUnavailable={webglUnavailable}
            />
            <Contacts />
          </main>
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
