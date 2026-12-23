import React, { useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Sun,
  X,
} from 'lucide-react';
import {
  ABOUT_PILLARS,
  CAREERS,
  COMPANY_INFO,
  PROJECTS,
  SERVICES,
  TRUST_METRICS,
  filterProjects,
  filterServices,
  type CareerItem,
  type ProjectCategory,
  type ProjectItem,
  type ServiceCategory,
  type ServiceItem,
} from './utils/portfolioData';
import {
  createReferenceId,
  validateContactForm,
  type ContactFormInput,
  type ValidationErrors,
} from './utils/validation';
import type { CameraPresetId, LightingMoodId } from './utils/sceneMath';
import { TransformerCoreScene } from './components/TransformerCoreScene';
import { CustomCursor } from './components/CustomCursor';
import { SceneDock } from './components/SceneDock';
import {
  FraserLogoMark,
  ProjectBlueprintArt,
  RidgewoodMapSvg,
  ServiceDiagram,
} from './components/ServiceDiagrams';
import { TiltCard } from './components/TiltCard';
import {
  CareerApplicationModal,
  LegalModal,
  ProjectModal,
  QuickSupportDrawer,
  ServiceModal,
} from './components/ModalsAndDrawer';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

interface SavedInquiry {
  refId: string;
  firstName: string;
  subject: string;
  createdAt: string;
}

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          className="fixed inset-0 z-0 pointer-events-none blueprint-grid bg-[#F7F6F3] dark:bg-[#0B0D10]"
          aria-hidden="true"
        />
      );
    }
    return this.props.children;
  }
}

const NAV_ITEMS = [
  { label: 'Services', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Careers', href: '#careers' },
  { label: 'Contact', href: '#contact' },
];

const SERVICE_TABS: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'residential', label: 'Residential' },
  { id: 'emergency', label: 'Emergency' },
];

const PROJECT_TABS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'residential', label: 'Residential' },
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'transit', label: 'Transit' },
];

export default function App() {
  // Theme state synced cleanly with Tailwind v4 @custom-variant dark
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return document.documentElement.classList.contains('dark');
  });

  // 3D Scene controls
  const [dockOpen, setDockOpen] = useState(false);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [lightingMood, setLightingMood] = useState<LightingMoodId>('studio');

  // Navigation & filters
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [serviceFilter, setServiceFilter] = useState<ServiceCategory>('all');
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>('all');

  // Interactive modals
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeCareer, setActiveCareer] = useState<CareerItem | null>(null);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  // Contact form state
  const [contactForm, setContactForm] = useState<ContactFormInput>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [contactErrors, setContactErrors] = useState<ValidationErrors<keyof ContactFormInput>>({});
  const [lastInquiry, setLastInquiry] = useState<SavedInquiry | null>(() => {
    try {
      const stored = localStorage.getItem('fraser-last-inquiry');
      return stored ? (JSON.parse(stored) as SavedInquiry) : null;
    } catch {
      return null;
    }
  });
  const [justSubmittedRef, setJustSubmittedRef] = useState<string | null>(null);

  // Mutable high-frequency refs fed directly to Three.js (zero React re-render overhead!)
  const scrollProgressRef = useRef<number>(0);
  const pointerNdcRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const orbitOffsetRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });
  const dragStateRef = useRef<{ dragging: boolean; lastX: number; lastY: number }>({
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const filteredServices = useMemo(
    () => filterServices(SERVICES, serviceFilter),
    [serviceFilter]
  );
  const filteredProjects = useMemo(
    () => filterProjects(PROJECTS, projectFilter),
    [projectFilter]
  );

  // Sync theme toggle to DOM, meta theme-color & localStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#0B0D10' : '#F7F6F3');
    }
    try {
      localStorage.setItem('fraser-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Lenis smooth scroll + continuous scrollProgressRef sync
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const updateScrollRef = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    if (reduceMotion) {
      window.addEventListener('scroll', updateScrollRef, { passive: true });
      updateScrollRef();
      return () => window.removeEventListener('scroll', updateScrollRef);
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenis.on('scroll', () => {
      updateScrollRef();
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    window.addEventListener('resize', updateScrollRef, { passive: true });
    updateScrollRef();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateScrollRef);
      lenis.destroy();
    };
  }, []);

  // Keep pointer NDC updated even on coarse pointers (gentle touch drag parallax)
  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      pointerNdcRef.current.x = (t.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerNdcRef.current.y = -((t.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pointerNdcRef.current.active = true;
    };
    const handleTouchEnd = () => {
      pointerNdcRef.current.active = false;
    };
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  // IntersectionObserver for smooth scroll reveal choreography
  useEffect(() => {
    const items = document.querySelectorAll('.reveal-item');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [serviceFilter, projectFilter]);

  // Smooth anchor scrolling
  const scrollToSection = (href: string) => {
    setMobileMenuOpen(false);
    if (href === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const prefillQuote = (subject: string) => {
    setContactForm((prev) => ({ ...prev, subject }));
    setJustSubmittedRef(null);
    scrollToSection('#contact');
  };

  // Hero drag-to-orbit handlers (only on hero canvas area)
  const onHeroPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, input, [role="region"]')) return;
    dragStateRef.current = { dragging: true, lastX: e.clientX, lastY: e.clientY };
  };
  const onHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging) return;
    const dx = e.clientX - dragStateRef.current.lastX;
    const dy = e.clientY - dragStateRef.current.lastY;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastY = e.clientY;
    orbitOffsetRef.current.yaw += dx * 0.0075;
    orbitOffsetRef.current.pitch = Math.max(
      -0.38,
      Math.min(0.45, orbitOffsetRef.current.pitch + dy * 0.0045)
    );
  };
  const onHeroPointerUp = () => {
    dragStateRef.current.dragging = false;
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateContactForm(contactForm);
    if (Object.keys(errs).length > 0) {
      setContactErrors(errs);
      setJustSubmittedRef(null);
      return;
    }
    const refId = createReferenceId('INQ');
    const saved: SavedInquiry = {
      refId,
      firstName: contactForm.firstName.trim(),
      subject: contactForm.subject.trim() || 'General Electrical Inquiry',
      createdAt: new Date().toLocaleDateString(),
    };
    try {
      localStorage.setItem('fraser-last-inquiry', JSON.stringify(saved));
    } catch {
      // ignore
    }
    setLastInquiry(saved);
    setJustSubmittedRef(refId);
    setContactErrors({});
    setContactForm({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
    });
  };

  return (
    <div
      id="top"
      className="relative min-h-screen text-[#111317] dark:text-[#F3F5F7] transition-colors duration-300"
      data-theme={isDark ? 'dark' : 'light'}
    >
      {/* Unified Fixed Interactive Three.js Power Core + Scroll/Cursor Particle Field */}
      <SceneErrorBoundary>
        <TransformerCoreScene
          controls={{
            isDark,
            explodeFactor,
            cameraPreset,
            lightingMood,
            scrollProgressRef,
            pointerNdcRef,
            orbitOffsetRef,
          }}
        />
      </SceneErrorBoundary>

      {/* Spring-damped custom crosshair cursor on desktop */}
      <CustomCursor pointerNdcRef={pointerNdcRef} />

      {/* Strict 3-Zone Top Bar Header (height <= 64px for mobile sticky cap) */}
      <header className="fixed top-0 inset-x-0 z-50 h-16 border-b border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-[#F7F6F3]/92 dark:bg-[#0B0D10]/90">
        <div className="mx-auto max-w-[1280px] h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line brand mark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('#top');
            }}
            className="flex items-center gap-2.5 text-[#111317] dark:text-[#F3F5F7] whitespace-nowrap shrink-0"
          >
            <FraserLogoMark className="w-7 h-7 shrink-0" />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight">
              {COMPANY_INFO.shortName}
            </span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5360] dark:text-[#B4BCC8]"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.href);
                }}
                className="nav-link-underline hover:text-[#111317] dark:hover:text-[#F3F5F7] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Theme Toggle + Single Primary Action */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#111317]/12 dark:border-[#F3F5F7]/15 text-[#111317] dark:text-[#F3F5F7] hover:border-[#D94814] dark:hover:border-[#F15A24] hover:text-[#D94814] dark:hover:text-[#F15A24] transition-colors shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href={COMPANY_INFO.phoneHref}
              data-cursor="CALL"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#D94814] dark:bg-[#F15A24] px-4 py-2 text-xs font-semibold text-white hover:bg-[#BF3C0E] dark:hover:bg-[#FF6E3B] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Now</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#111317]/12 dark:border-[#F3F5F7]/15 text-[#111317] dark:text-[#F3F5F7] shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-[#F7F6F3] dark:bg-[#0B0D10] px-4 py-4 shadow-xl">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.href);
                  }}
                  className="px-3 py-3 rounded-lg text-base font-medium text-[#111317] dark:text-[#F3F5F7] hover:bg-[#111317]/5 dark:hover:bg-[#F3F5F7]/8 min-h-[44px] flex items-center"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={COMPANY_INFO.phoneHref}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#D94814] dark:bg-[#F15A24] px-4 py-3 text-sm font-semibold text-white min-h-[44px]"
              >
                <Phone className="w-4 h-4" />
                <span>Call {COMPANY_INFO.phone}</span>
              </a>
            </nav>
          </div>
        )}
      </header>

      <main className="relative z-10 pt-16">
        {/* ==================== HERO SECTION ==================== */}
        <section
          className="relative min-h-[calc(100svh-4rem)] flex flex-col justify-between select-none"
          onPointerDown={onHeroPointerDown}
          onPointerMove={onHeroPointerMove}
          onPointerUp={onHeroPointerUp}
          onPointerCancel={onHeroPointerUp}
          onPointerLeave={onHeroPointerUp}
          data-cursor="DRAG"
        >
          <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14 lg:pt-16 pb-8 flex-1 flex flex-col justify-start md:justify-center">
            <div className="max-w-md lg:max-w-[460px]">
              <p className="text-xs sm:text-sm font-medium text-[#D94814] dark:text-[#F15A24] flex items-center gap-2">
                <span>Ridgewood, NY 11385</span>
                <span aria-hidden="true">·</span>
                <span>Licensed &amp; Insured</span>
              </p>

              <h1 className="mt-3 sm:mt-4 font-display text-[clamp(2.2rem,4.6vw,4.1rem)] font-bold leading-[1.03] tracking-tight text-[#111317] dark:text-[#F3F5F7]">
                Quality Electrical Services
              </h1>

              <p className="mt-3.5 sm:mt-5 text-sm sm:text-base lg:text-[17px] leading-relaxed text-[#4B5360] dark:text-[#B4BCC8] max-w-md">
                {COMPANY_INFO.subTagline}. Residential and commercial power systems, panel
                upgrades, lighting, and 24/7 emergency dispatch backed by over 30 years in the trade.
              </p>

              <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('#contact')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D94814] dark:bg-[#F15A24] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#BF3C0E] dark:hover:bg-[#FF6E3B] transition-colors min-h-[48px] whitespace-nowrap"
                >
                  <span>Request Estimate</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('#services')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#111317]/18 dark:border-[#F3F5F7]/20 bg-[#F7F6F3]/80 dark:bg-[#0B0D10]/70 px-6 py-3.5 text-sm font-medium text-[#111317] dark:text-[#F3F5F7] hover:border-[#D94814] dark:hover:border-[#F15A24] transition-colors min-h-[48px] whitespace-nowrap"
                >
                  <span>View Services</span>
                </button>
              </div>
            </div>
          </div>

          {/* Unified Collapsible 3D Control Dock at Bottom Center */}
          <div className="pb-4 sm:pb-6">
            <SceneDock
              open={dockOpen}
              onToggleOpen={() => setDockOpen((v) => !v)}
              explodeFactor={explodeFactor}
              onExplodeChange={setExplodeFactor}
              cameraPreset={cameraPreset}
              onCameraPresetChange={setCameraPreset}
              lightingMood={lightingMood}
              onLightingMoodChange={setLightingMood}
            />
          </div>
        </section>

        {/* ==================== TRUST METRICS STRIP ==================== */}
        <section
          aria-label="Key credentials"
          className="border-y border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-[#F7F6F3]/88 dark:bg-[#0B0D10]/82"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-x divide-[#111317]/8 dark:divide-[#F3F5F7]/8">
            {TRUST_METRICS.map((m) => (
              <div key={m.label} className="py-7 sm:py-9 px-3 sm:px-6 first:pl-0">
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#111317] dark:text-[#F3F5F7] tabular-nums">
                  {m.value}
                </p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-[#111317] dark:text-[#F3F5F7]">
                  {m.label}
                </p>
                <p className="mt-0.5 text-xs text-[#667080] dark:text-[#8B95A4]">{m.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== SERVICES SECTION ==================== */}
        <section
          id="services"
          className="py-20 sm:py-28 scroll-mt-16 bg-[#F7F6F3]/78 dark:bg-[#0B0D10]/68"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="reveal-item flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-mono text-[#D94814] dark:text-[#F15A24]">
                  Electrical Work Is What We Do
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.85rem,3.5vw,3rem)] font-bold tracking-tight text-[#111317] dark:text-[#F3F5F7]">
                  We Offer a Range of Services to Meet Your Needs
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#4B5360] dark:text-[#B4BCC8] max-w-xl">
                  From residential upgrades and commercial installations to 24/7 emergency repairs
                  and standby generator systems.
                </p>
              </div>

              {/* Functional Category Filter Tabs */}
              <div
                className="inline-flex items-center gap-1 p-1 rounded-lg border border-[#111317]/10 dark:border-[#F3F5F7]/12 bg-white/90 dark:bg-[#12161B]/90 self-start lg:self-auto overflow-x-auto max-w-full"
                role="group"
                aria-label="Filter services"
              >
                {SERVICE_TABS.map((tab) => {
                  const active = serviceFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setServiceFilter(tab.id)}
                      aria-pressed={active}
                      className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                        active
                          ? 'bg-[#D94814] dark:bg-[#F15A24] text-white'
                          : 'text-[#4B5360] dark:text-[#B4BCC8] hover:text-[#111317] dark:hover:text-[#F3F5F7]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Asymmetric Bento Grid */}
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredServices.map((service) => (
                <TiltCard
                  key={service.id}
                  onClick={() => setActiveService(service)}
                  cursorLabel="VIEW"
                  ariaLabel={`View details for ${service.title}`}
                  className={`group rounded-2xl border border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-white/92 dark:bg-[#12161B]/88 p-6 sm:p-7 hover:border-[#D94814]/60 dark:hover:border-[#F15A24]/60 transition-colors flex flex-col justify-between ${
                    service.span === 'wide' && serviceFilter === 'all' ? 'lg:col-span-2' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs text-[#667080] dark:text-[#8B95A4] tabular-nums">
                        {service.number}
                      </span>
                      <span className="text-xs text-[#667080] dark:text-[#8B95A4] capitalize">
                        {service.category.join(' · ')}
                      </span>
                    </div>

                    <div className="mt-5 rounded-xl bg-[#F7F6F3] dark:bg-[#0B0D10] p-4 border border-[#111317]/6 dark:border-[#F3F5F7]/8">
                      <ServiceDiagram type={service.diagramType} />
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold text-[#111317] dark:text-[#F3F5F7] group-hover:text-[#D94814] dark:group-hover:text-[#F15A24] transition-colors">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4B5360] dark:text-[#B4BCC8]">
                      {service.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#D94814] dark:text-[#F15A24]">
                    <span>Inspect Scope</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== PROJECTS SECTION ==================== */}
        <section
          id="projects"
          className="py-20 sm:py-28 scroll-mt-16 border-t border-[#111317]/8 dark:border-[#F3F5F7]/8 bg-[#EFECE6]/70 dark:bg-[#0F1318]/66"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="reveal-item flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-mono text-[#D94814] dark:text-[#F15A24]">Our Work</p>
                <h2 className="mt-2 font-display text-[clamp(1.85rem,3.5vw,3rem)] font-bold tracking-tight text-[#111317] dark:text-[#F3F5F7]">
                  Providing Reliable and Safe Electrical Solutions
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#4B5360] dark:text-[#B4BCC8] max-w-xl">
                  Selected residential developments, commercial properties, transit stations, and
                  infrastructure lighting projects across the New York region.
                </p>
              </div>

              <div
                className="inline-flex items-center gap-1 p-1 rounded-lg border border-[#111317]/10 dark:border-[#F3F5F7]/12 bg-white/90 dark:bg-[#12161B]/90 self-start lg:self-auto overflow-x-auto max-w-full"
                role="group"
                aria-label="Filter projects"
              >
                {PROJECT_TABS.map((tab) => {
                  const active = projectFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setProjectFilter(tab.id)}
                      aria-pressed={active}
                      className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                        active
                          ? 'bg-[#D94814] dark:bg-[#F15A24] text-white'
                          : 'text-[#4B5360] dark:text-[#B4BCC8] hover:text-[#111317] dark:hover:text-[#F3F5F7]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <TiltCard
                  key={project.id}
                  onClick={() => setActiveProject(project)}
                  cursorLabel="OPEN"
                  ariaLabel={`Open case study for ${project.title}`}
                  className="group rounded-2xl border border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-white/94 dark:bg-[#12161B]/90 overflow-hidden hover:border-[#D94814]/60 dark:hover:border-[#F15A24]/60 transition-colors flex flex-col"
                >
                  <div className="overflow-hidden border-b border-[#111317]/8 dark:border-[#F3F5F7]/8">
                    <ProjectBlueprintArt
                      type={project.architecturalType}
                      className="w-full h-48 transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono text-[#667080] dark:text-[#8B95A4]">
                        <span>{project.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{project.year}</span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold text-[#111317] dark:text-[#F3F5F7] group-hover:text-[#D94814] dark:group-hover:text-[#F15A24] transition-colors">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#4B5360] dark:text-[#B4BCC8] line-clamp-2">
                        {project.summary}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#111317]/8 dark:border-[#F3F5F7]/8 flex items-center justify-between text-xs">
                      <span className="font-mono text-[#D94814] dark:text-[#F15A24]">
                        {project.specLabel}
                      </span>
                      <span className="font-medium text-[#111317] dark:text-[#F3F5F7] inline-flex items-center gap-1">
                        Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== ABOUT & LEADERSHIP ==================== */}
        <section
          id="about"
          className="py-20 sm:py-28 scroll-mt-16 border-t border-[#111317]/8 dark:border-[#F3F5F7]/8 bg-[#F7F6F3]/82 dark:bg-[#0B0D10]/74"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="reveal-item grid lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-mono text-[#D94814] dark:text-[#F15A24]">
                  About Fraser Electric Inc.
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.85rem,3.5vw,3rem)] font-bold tracking-tight text-[#111317] dark:text-[#F3F5F7]">
                  Your Trusted Electrical Contractor
                </h2>
                <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#4B5360] dark:text-[#B4BCC8]">
                  Our mission is to provide safe, reliable, and efficient electrical solutions for
                  every residential and commercial client we serve. Backed by over 30 years in the
                  industry, our licensed electricians stand behind every installation with genuine
                  accountability and a satisfaction guarantee.
                </p>

                {/* CEO Leadership Attribution */}
                <div className="mt-8 rounded-2xl border border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-white/92 dark:bg-[#12161B]/90 p-6">
                  <blockquote className="text-sm sm:text-[15px] leading-relaxed text-[#111317] dark:text-[#F3F5F7]">
                    &ldquo;We take pride in clean workmanship, honest communication, and treating
                    every home and facility as if it were our own.&rdquo;
                  </blockquote>
                  <div className="mt-5 pt-4 border-t border-[#111317]/8 dark:border-[#F3F5F7]/8 flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-lg bg-[#0B0D10] dark:bg-[#F15A24] text-[#F15A24] dark:text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                      OF
                    </div>
                    <div>
                      <p className="font-display text-sm font-semibold text-[#111317] dark:text-[#F3F5F7]">
                        {COMPANY_INFO.ceo}
                      </p>
                      <p className="text-xs text-[#667080] dark:text-[#8B95A4]">
                        {COMPANY_INFO.ceoTitle}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-[#111317]/10 dark:divide-[#F3F5F7]/10 border-t border-[#111317]/10 dark:border-[#F3F5F7]/10 lg:border-t-0">
                {ABOUT_PILLARS.map((pillar) => (
                  <div key={pillar.number} className="py-6 sm:py-7 first:pt-0 grid sm:grid-cols-12 gap-3 sm:gap-6">
                    <span className="font-mono text-xs text-[#D94814] dark:text-[#F15A24] sm:col-span-2 pt-1 tabular-nums">
                      {pillar.number}.
                    </span>
                    <div className="sm:col-span-10">
                      <h3 className="font-display text-xl font-semibold text-[#111317] dark:text-[#F3F5F7]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4B5360] dark:text-[#B4BCC8]">
                        {pillar.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== CAREERS SECTION ==================== */}
        <section
          id="careers"
          className="py-20 sm:py-28 scroll-mt-16 border-t border-[#111317]/8 dark:border-[#F3F5F7]/8 bg-[#EFECE6]/72 dark:bg-[#0F1318]/68"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="reveal-item max-w-2xl">
              <p className="text-xs font-mono text-[#D94814] dark:text-[#F15A24]">Join Our Team</p>
              <h2 className="mt-2 font-display text-[clamp(1.85rem,3.5vw,3rem)] font-bold tracking-tight text-[#111317] dark:text-[#F3F5F7]">
                We Are Hiring
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#4B5360] dark:text-[#B4BCC8]">
                Build a lasting career alongside licensed electrical professionals on residential
                and commercial projects across New York.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {CAREERS.map((role) => (
                <article
                  key={role.id}
                  className="rounded-2xl border border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-white/94 dark:bg-[#12161B]/90 p-6 sm:p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-[#667080] dark:text-[#8B95A4]">
                      <span>{role.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{role.location}</span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold text-[#111317] dark:text-[#F3F5F7]">
                      {role.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#4B5360] dark:text-[#B4BCC8]">
                      {role.summary}
                    </p>
                    <ul className="mt-5 space-y-2">
                      {role.requirements.slice(0, 3).map((req) => (
                        <li
                          key={req}
                          className="flex items-start gap-2 text-xs text-[#4B5360] dark:text-[#B4BCC8]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#D94814] dark:text-[#F15A24] shrink-0 mt-0.5" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveCareer(role)}
                    className="mt-7 w-full rounded-lg border border-[#D94814] dark:border-[#F15A24] px-5 py-3 text-sm font-semibold text-[#D94814] dark:text-[#F15A24] hover:bg-[#D94814] dark:hover:bg-[#F15A24] hover:text-white transition-colors min-h-[44px]"
                  >
                    Apply Now
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== CONTACT SECTION ==================== */}
        <section
          id="contact"
          className="py-20 sm:py-28 scroll-mt-16 border-t border-[#111317]/8 dark:border-[#F3F5F7]/8 bg-[#F7F6F3]/86 dark:bg-[#0B0D10]/78"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="reveal-item grid lg:grid-cols-12 gap-12 items-start">
              {/* Left: Lead Capture Form */}
              <div className="lg:col-span-6">
                <p className="text-xs font-mono text-[#D94814] dark:text-[#F15A24]">Get in touch</p>
                <h2 className="mt-2 font-display text-[clamp(1.85rem,3.5vw,3rem)] font-bold tracking-tight text-[#111317] dark:text-[#F3F5F7]">
                  We&rsquo;d love to hear from you
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#4B5360] dark:text-[#B4BCC8]">
                  For inquiries, estimates, or urgent repairs, use the form below or call{' '}
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="font-mono font-medium text-[#D94814] dark:text-[#F15A24] hover:underline"
                  >
                    {COMPANY_INFO.phone}
                  </a>
                  .
                </p>

                {justSubmittedRef && (
                  <div
                    role="status"
                    className="mt-6 rounded-xl border border-emerald-600/30 bg-emerald-500/10 p-4 flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div className="text-sm text-[#111317] dark:text-[#F3F5F7]">
                      <p className="font-semibold">Message received — Ref {justSubmittedRef}</p>
                      <p className="mt-0.5 text-xs text-[#4B5360] dark:text-[#B4BCC8]">
                        Your inquiry has been saved. For immediate scheduling, please call{' '}
                        {COMPANY_INFO.phone}.
                      </p>
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleContactSubmit}
                  noValidate
                  className="mt-8 rounded-2xl border border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-white/94 dark:bg-[#12161B]/90 p-6 sm:p-8 space-y-5"
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-first"
                        className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
                      >
                        First Name *
                      </label>
                      <input
                        id="contact-first"
                        type="text"
                        autoComplete="given-name"
                        value={contactForm.firstName}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, firstName: e.target.value })
                        }
                        className="w-full border-b border-[#111317]/20 dark:border-[#F3F5F7]/20 bg-transparent py-2.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none min-h-[44px]"
                      />
                      {contactErrors.firstName && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {contactErrors.firstName}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="contact-last"
                        className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
                      >
                        Last Name
                      </label>
                      <input
                        id="contact-last"
                        type="text"
                        autoComplete="family-name"
                        value={contactForm.lastName}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, lastName: e.target.value })
                        }
                        className="w-full border-b border-[#111317]/20 dark:border-[#F3F5F7]/20 bg-transparent py-2.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
                      >
                        Email *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        className="w-full border-b border-[#111317]/20 dark:border-[#F3F5F7]/20 bg-transparent py-2.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none min-h-[44px]"
                      />
                      {contactErrors.email && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {contactErrors.email}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
                      >
                        Phone / WhatsApp
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="929-549-5475"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                        className="w-full border-b border-[#111317]/20 dark:border-[#F3F5F7]/20 bg-transparent py-2.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none min-h-[44px]"
                      />
                      {contactErrors.phone && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {contactErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      placeholder="e.g. Panel upgrade, commercial build-out, lighting"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      className="w-full border-b border-[#111317]/20 dark:border-[#F3F5F7]/20 bg-transparent py-2.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#4B5360] dark:text-[#B4BCC8] mb-1.5"
                    >
                      Leave us a message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Tell us about your property, timeline, and electrical needs..."
                      className="w-full rounded-lg border border-[#111317]/15 dark:border-[#F3F5F7]/15 bg-[#F7F6F3] dark:bg-[#0B0D10] p-3.5 text-sm text-[#111317] dark:text-[#F3F5F7] focus:border-[#D94814] dark:focus:border-[#F15A24] outline-none resize-none"
                    />
                    {contactErrors.message && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {contactErrors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#D94814] dark:bg-[#F15A24] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#BF3C0E] dark:hover:bg-[#FF6E3B] transition-colors min-h-[48px]"
                  >
                    <span>Send Message</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {lastInquiry && !justSubmittedRef && (
                    <p className="text-xs font-mono text-[#667080] dark:text-[#8B95A4]">
                      Last inquiry saved: {lastInquiry.refId} · {lastInquiry.subject} (
                      {lastInquiry.createdAt})
                    </p>
                  )}
                </form>
              </div>

              {/* Right: Office Details & Service Coverage Map */}
              <div className="lg:col-span-6 lg:pt-14 space-y-6">
                <RidgewoodMapSvg />

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-white/92 dark:bg-[#12161B]/90 p-5">
                    <MapPin className="w-4 h-4 text-[#D94814] dark:text-[#F15A24]" />
                    <h3 className="mt-3 font-display text-sm font-semibold text-[#111317] dark:text-[#F3F5F7]">
                      Head Office
                    </h3>
                    <p className="mt-1.5 text-sm text-[#4B5360] dark:text-[#B4BCC8]">
                      {COMPANY_INFO.addressLine1}
                      <br />
                      {COMPANY_INFO.addressLine2}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-white/92 dark:bg-[#12161B]/90 p-5">
                    <Mail className="w-4 h-4 text-[#D94814] dark:text-[#F15A24]" />
                    <h3 className="mt-3 font-display text-sm font-semibold text-[#111317] dark:text-[#F3F5F7]">
                      Direct Inquiries
                    </h3>
                    <p className="mt-1.5 text-sm text-[#4B5360] dark:text-[#B4BCC8] space-y-1">
                      <a
                        href={COMPANY_INFO.phoneHref}
                        className="block font-mono hover:text-[#D94814] dark:hover:text-[#F15A24]"
                      >
                        {COMPANY_INFO.phone}
                      </a>
                      <a
                        href={COMPANY_INFO.emailHref}
                        className="block break-all hover:text-[#D94814] dark:hover:text-[#F15A24]"
                      >
                        {COMPANY_INFO.email}
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ==================== FOOTER ==================== */}
      <footer className="relative z-10 border-t border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-[#F7F6F3] dark:bg-[#0B0D10]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2.5 text-[#111317] dark:text-[#F3F5F7]">
                <FraserLogoMark className="w-6 h-6 shrink-0" />
                <span className="font-display text-sm font-bold">{COMPANY_INFO.name}</span>
              </div>
              <p className="mt-2 text-xs text-[#667080] dark:text-[#8B95A4]">Electrical Contractor</p>
              <div className="mt-4">
                <PWAInstallButton />
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#111317] dark:text-[#F3F5F7]">
                Head Office
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-[#4B5360] dark:text-[#B4BCC8]">
                {COMPANY_INFO.addressLine1}
                <br />
                {COMPANY_INFO.addressLine2}
              </p>
              <p className="mt-3 text-xs font-mono text-[#4B5360] dark:text-[#B4BCC8]">
                <a href={COMPANY_INFO.phoneHref} className="block hover:text-[#D94814] dark:hover:text-[#F15A24]">
                  {COMPANY_INFO.phone}
                </a>
                <a href={COMPANY_INFO.emailHref} className="block mt-1 break-all hover:text-[#D94814] dark:hover:text-[#F15A24]">
                  {COMPANY_INFO.email}
                </a>
              </p>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#111317] dark:text-[#F3F5F7]">
                Socials
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#4B5360] dark:text-[#B4BCC8]">
                {COMPANY_INFO.socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-[#D94814] dark:hover:text-[#F15A24] transition-colors"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#111317] dark:text-[#F3F5F7]">
                Inquiries
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-[#4B5360] dark:text-[#B4BCC8]">
                For any inquiries, questions, or commendations, please call:{' '}
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="font-mono text-[#111317] dark:text-[#F3F5F7] hover:text-[#D94814] dark:hover:text-[#F15A24]"
                >
                  {COMPANY_INFO.phone}
                </a>
              </p>
            </div>

            <div className="flex sm:justify-start lg:justify-end items-start">
              <button
                type="button"
                onClick={() => scrollToSection('#contact')}
                className="rounded-lg bg-[#D94814] dark:bg-[#F15A24] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#BF3C0E] dark:hover:bg-[#FF6E3B] transition-colors whitespace-nowrap min-h-[42px]"
              >
                Contact Us
              </button>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#111317]/8 dark:border-[#F3F5F7]/8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#667080] dark:text-[#8B95A4]">
            <div className="flex flex-wrap items-center gap-4">
              <span>
                &copy; {COMPANY_INFO.copyrightYear} by {COMPANY_INFO.name}
              </span>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-[#111317] dark:hover:text-[#F3F5F7] underline-offset-2 hover:underline"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-[#111317] dark:hover:text-[#F3F5F7] underline-offset-2 hover:underline"
              >
                Terms
              </button>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('#top')}
              className="inline-flex items-center gap-1.5 font-medium text-[#111317] dark:text-[#F3F5F7] hover:text-[#D94814] dark:hover:text-[#F15A24] transition-colors"
            >
              <span>Go Up</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>

      {/* Accessible Interactive Modals & Drawers */}
      <ServiceModal
        service={activeService}
        onClose={() => setActiveService(null)}
        onRequestQuote={prefillQuote}
      />
      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onDiscussSimilar={prefillQuote}
      />
      <CareerApplicationModal
        role={activeCareer}
        onClose={() => setActiveCareer(null)}
      />
      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
      <QuickSupportDrawer />
      <OfflineIndicator />
    </div>
  );
}
