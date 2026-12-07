import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { HOW_TO_PDF_URL, HOW_TO_SLIDES } from '../data/how-to-slides';
import {
  clampSlideIndex,
  groupSlidesBySection,
  parseSlideParam,
  shouldTriggerSwipe,
} from '../logic/how-to-navigation';

function DownloadIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function ZoomInIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="11" y1="8" x2="11" y2="14" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0 text-emerald-600"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function HowToPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const totalSlides = HOW_TO_SLIDES.length;

  const currentIndex = parseSlideParam(searchParams.get('slide'), totalSlides);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([currentIndex]));
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchLatestRef = useRef<{ x: number; y: number } | null>(null);

  const sections = useMemo(() => groupSlidesBySection(HOW_TO_SLIDES), []);
  const slide = HOW_TO_SLIDES[currentIndex] ?? HOW_TO_SLIDES[0]!;

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = clampSlideIndex(nextIndex, totalSlides);
      setVisitedIndices((prev) => {
        if (prev.has(clamped)) return prev;
        const next = new Set(prev);
        next.add(clamped);
        return next;
      });
      setSearchParams({ slide: String(clamped + 1) }, { replace: true });
    },
    [setSearchParams, totalSlides],
  );

  // Preload next slide screenshot
  useEffect(() => {
    const nextSlide = HOW_TO_SLIDES[currentIndex + 1];
    if (!nextSlide) return;
    const img = new Image();
    img.src = nextSlide.image;
  }, [currentIndex]);

  // Keyboard navigation & Escape handling for modals
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (lightboxOpen) {
          event.preventDefault();
          setLightboxOpen(false);
          return;
        }
        if (drawerOpen) {
          event.preventDefault();
          setDrawerOpen(false);
          return;
        }
      }

      if (lightboxOpen || drawerOpen) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToSlide(currentIndex + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goToSlide(currentIndex - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        goToSlide(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goToSlide(totalSlides - 1);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, drawerOpen, goToSlide, lightboxOpen, totalSlides]);

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    const touch = event.touches[0];
    if (!touch) return;
    const point = { x: touch.clientX, y: touch.clientY };
    touchStartRef.current = point;
    touchLatestRef.current = point;
  }

  function handleTouchMove(event: TouchEvent<HTMLElement>) {
    const touch = event.touches[0];
    if (!touch) return;
    touchLatestRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    const start = touchStartRef.current;
    const changed = event.changedTouches[0];
    const end = changed ? { x: changed.clientX, y: changed.clientY } : touchLatestRef.current;
    touchStartRef.current = null;
    touchLatestRef.current = null;
    if (!start || !end) return;

    const direction = shouldTriggerSwipe(end.x - start.x, end.y - start.y);
    if (direction === 'next') {
      goToSlide(currentIndex + 1);
    } else if (direction === 'prev') {
      goToSlide(currentIndex - 1);
    }
  }

  const progressPercent = Math.round(((currentIndex + 1) / totalSlides) * 100);

  function renderTocList(onSelect?: () => void) {
    return (
      <div className="space-y-4">
        {sections.map((group) => (
          <div key={group.section}>
            <p className="px-2.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
              {group.section}
            </p>
            <ul className="mt-1.5 space-y-1">
              {group.items.map(({ slide: item, index }) => {
                const isActive = index === currentIndex;
                const isVisited = visitedIndices.has(index) && !isActive;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        goToSlide(index);
                        onSelect?.();
                      }}
                      aria-current={isActive ? 'step' : undefined}
                      className={
                        isActive
                          ? 'flex min-h-[44px] w-full items-center gap-2.5 rounded-lg bg-brand-50 px-2.5 py-2 text-left text-sm font-medium text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
                          : 'flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
                      }
                    >
                      <span
                        className={
                          isActive
                            ? 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-semibold text-white'
                            : 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-600'
                        }
                      >
                        {isVisited ? <CheckIcon /> : index + 1}
                      </span>
                      <span className="line-clamp-2 leading-snug">{item.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div lang="en" dir="ltr" className="min-h-screen bg-gray-50 text-gray-900">
      {/* Top Header Bar — single compact row on mobile & desktop */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-nowrap items-center justify-between gap-2 px-3 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            {/* Mobile Contents button */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open tutorial contents"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
            >
              <MenuIcon />
            </button>

            {/* Desktop sidebar toggle */}
            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              aria-label={sidebarOpen ? 'Hide contents sidebar' : 'Show contents sidebar'}
              aria-expanded={sidebarOpen}
              className="hidden min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:inline-flex"
            >
              <MenuIcon />
            </button>

            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500 text-xs font-bold text-white shadow-theme-xs sm:h-9 sm:w-9 sm:rounded-xl sm:text-sm">
                I
              </span>
              <p className="truncate text-sm font-semibold text-gray-900 sm:text-base">
                <span className="sm:hidden">Admin Guide</span>
                <span className="hidden sm:inline">Partner Masjid Admin Guide</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={HOW_TO_PDF_URL}
              download="partner-masjid-admin-guide.pdf"
              aria-label="Download PDF"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 sm:px-3.5 sm:text-sm"
            >
              <DownloadIcon />
              <span className="sm:hidden">PDF</span>
              <span className="hidden sm:inline">Download PDF</span>
            </a>

            <Link
              to="/admin"
              className="hidden min-h-[44px] items-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 md:inline-flex"
            >
              Go to Admin
            </Link>

            <Link
              to="/"
              className="hidden min-h-[44px] items-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 md:inline-flex"
            >
              Prayer Times
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="mx-auto flex max-w-6xl gap-6 px-3 py-3 sm:px-6 sm:py-5">
        {/* Desktop Collapsible Contents Sidebar */}
        {sidebarOpen && (
          <aside className="hidden w-64 shrink-0 lg:block">
            <nav
              aria-label="Tutorial contents"
              className="sticky top-[4.5rem] max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-xs"
            >
              {renderTocList()}
            </nav>
          </aside>
        )}

        {/* Slide Stage */}
        <main className="min-w-0 flex-1">
          <section
            aria-roledescription="carousel"
            aria-label="Partner Masjid Admin Tutorial"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="space-y-3"
          >
            {/* Screen reader live announcement */}
            <p className="sr-only" aria-live="polite">
              {`Slide ${currentIndex + 1} of ${totalSlides}: ${slide.title}`}
            </p>

            {/* Top Navigation Bar */}
            <nav
              aria-label="Slide navigation"
              className="flex items-center justify-between gap-2 rounded-2xl border border-gray-200 bg-white px-2.5 py-2 shadow-theme-xs sm:px-4 sm:py-2.5"
            >
              <button
                type="button"
                onClick={() => goToSlide(currentIndex - 1)}
                disabled={currentIndex === 0}
                aria-label="Previous slide"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3.5"
              >
                <ChevronLeftIcon />
                <span className="sm:hidden">Prev</span>
                <span className="hidden sm:inline">Previous</span>
              </button>

              <div className="flex min-w-0 flex-1 flex-col items-center gap-1 px-1 sm:px-2">
                <span className="text-xs font-medium text-gray-600 sm:text-sm">
                  {`Slide ${currentIndex + 1} of ${totalSlides}`}
                </span>
                <div
                  className="h-1.5 w-full max-w-[180px] overflow-hidden rounded-full bg-gray-100 sm:max-w-xs"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-brand-500 transition-all duration-200"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => goToSlide(currentIndex + 1)}
                disabled={currentIndex === totalSlides - 1}
                aria-label="Next slide"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-lg bg-brand-500 px-3.5 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
              >
                <span>Next</span>
                <ChevronRightIcon />
              </button>
            </nav>

            {/* Slide Card */}
            <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-theme-sm">
              {/* Screenshot Frame */}
              <div className="border-b border-gray-100 bg-gray-50 p-2.5 sm:p-4">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Zoom screenshot for ${slide.title}`}
                  className="group relative block w-full overflow-hidden rounded-xl border border-gray-200 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <img
                    src={slide.image}
                    alt={slide.imageAlt}
                    className="mx-auto aspect-[16/10] max-h-[440px] w-full object-contain"
                  />
                  <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-lg bg-gray-900/75 px-2.5 py-1 text-xs font-medium text-white opacity-90 shadow-sm transition group-hover:bg-gray-900">
                    <ZoomInIcon />
                    <span>Tap to zoom</span>
                  </span>
                </button>
              </div>

              {/* Slide Text Body */}
              <div className="space-y-3.5 p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-600">
                    {slide.section}
                  </span>
                </div>

                <div>
                  <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">{slide.title}</h1>
                  {slide.summary && <p className="mt-1 text-sm text-gray-600">{slide.summary}</p>}
                </div>

                {/* Numbered Steps */}
                <ol className="space-y-2">
                  {slide.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-[11px] font-semibold text-white">
                        {idx + 1}
                      </span>
                      <p className="text-sm leading-snug text-gray-700">
                        {step.label && (
                          <strong className="font-semibold text-gray-900">{step.label}: </strong>
                        )}
                        {step.text}
                      </p>
                    </li>
                  ))}
                </ol>

                {/* Compact Example Inputs */}
                {slide.exampleInputs && slide.exampleInputs.length > 0 && (
                  <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                      Example
                    </p>
                    <dl className="mt-1.5 flex flex-wrap gap-2">
                      {slide.exampleInputs.map((item) => (
                        <div
                          key={item.label}
                          className="inline-flex items-baseline gap-1.5 rounded-lg bg-white/90 px-2.5 py-1 text-xs"
                        >
                          <dt className="font-medium text-gray-500">{item.label}:</dt>
                          <dd className="font-mono font-semibold text-gray-900">{item.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {/* Compact Tip Callout */}
                {slide.tip && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900 sm:text-sm">
                    <strong className="font-semibold">Tip: </strong>
                    {slide.tip}
                  </div>
                )}

                {/* Optional Action Links (e.g. Wrap-up slide) */}
                {slide.links && slide.links.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {slide.links.map((item) =>
                      item.external ? (
                        <a
                          key={item.label}
                          href={item.to}
                          download="partner-masjid-admin-guide.pdf"
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-brand-500 px-3.5 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                        >
                          <DownloadIcon />
                          <span>{item.label}</span>
                        </a>
                      ) : (
                        <Link
                          key={item.label}
                          to={item.to}
                          className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                        >
                          {item.label}
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </div>
            </article>
          </section>
        </main>
      </div>

      {/* Mobile Contents Slide-Over Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tutorial contents"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-gray-900/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-theme-lg">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
              <h2 className="text-base font-semibold text-gray-900">Tutorial Contents</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close tutorial contents"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <CloseIcon />
              </button>
            </div>
            <nav aria-label="Mobile tutorial contents" className="flex-1 overflow-y-auto p-3">
              {renderTocList(() => setDrawerOpen(false))}
            </nav>
            <div className="flex gap-2 border-t border-gray-200 p-3">
              <Link
                to="/admin"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Go to Admin
              </Link>
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Prayer Times
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Screenshot Zoom Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed screenshot: ${slide.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close zoomed screenshot backdrop"
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 bg-gray-950/85"
          />
          <div className="relative z-10 max-h-[92vh] max-w-6xl overflow-auto rounded-2xl bg-white p-2 shadow-theme-lg">
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close zoomed screenshot"
              className="absolute top-3 right-3 z-10 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-gray-900/80 text-white shadow-sm hover:bg-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <CloseIcon />
            </button>
            <img
              src={slide.image}
              alt={slide.imageAlt}
              className="max-h-[86vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
