import './index.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EVENT_CONFIG } from './config';
import { mountCountdown } from './countdown';
import { initThreeExperience, type ExperienceController } from './three/experience';
import { getUniversityCrestSVG } from './universityCrest';

gsap.registerPlugin(ScrollTrigger);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPageMarkup(): string {
  const programmeCardsHtml = EVENT_CONFIG.programmeSides
    .map((side, index) => {
      const itemsHtml = side.items
        .map(
          (item) => `
            <li class="programme-item">
              <span class="programme-item-num">${escapeHtml(item.number)}</span>
              <span class="programme-item-title">${escapeHtml(item.title)}</span>
            </li>
          `,
        )
        .join('');

      return `
        <article
          class="programme-card${index === 0 ? ' is-active' : ''}"
          data-side-index="${index}"
          aria-hidden="${index === 0 ? 'false' : 'true'}"
        >
          <div class="programme-card-header">
            <h3 class="programme-side-title">${escapeHtml(side.sideTitle)}</h3>
            <span class="programme-side-counter">0${index + 1} / 0${EVENT_CONFIG.programmeSides.length}</span>
          </div>
          <ol class="programme-list">
            ${itemsHtml}
          </ol>
        </article>
      `;
    })
    .join('');

  const dotsHtml = EVENT_CONFIG.programmeSides
    .map(
      (side, index) => `
        <button
          type="button"
          class="globe-dot-btn${index === 0 ? ' is-active' : ''}"
          data-dot-index="${index}"
          aria-label="Show ${escapeHtml(side.sideTitle)} (Side ${index + 1} of ${EVENT_CONFIG.programmeSides.length})"
          aria-pressed="${index === 0 ? 'true' : 'false'}"
        >
          <span class="globe-dot-pip" aria-hidden="true"></span>
        </button>
      `,
    )
    .join('');

  return `
    <div class="sky-aurora-backdrop" aria-hidden="true"></div>
    <div id="webgl-mount" class="webgl-canvas-mount" aria-hidden="true"></div>

    <!-- 1. LOADING OVERLAY -->
    <div id="loader-overlay" class="loader-overlay" role="status" aria-live="polite">
      <svg class="loader-star" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
        <path d="M32 4 L38.5 23.5 L58 30 L38.5 36.5 L32 56 L25.5 36.5 L6 30 L25.5 23.5 Z" />
      </svg>
      <p class="loader-text">${escapeHtml(EVENT_CONFIG.loadingText)}</p>
    </div>

    <main class="page-shell">
      <!-- 2. HERO: THE SLEIGH FLIGHT -->
      <section id="hero" class="hero-section" aria-label="Christmas Invitation Title">
        <header id="hero-dept-header" class="hero-dept-header">
          <p class="hero-dept-text">${escapeHtml(EVENT_CONFIG.departmentHeaderLine)}</p>
          <span class="hero-gold-rule" aria-hidden="true"></span>
        </header>

        <div class="hero-center-stage">
          <div class="sleigh-reveal-group">
            <p class="hero-greeting">${escapeHtml(EVENT_CONFIG.greeting)}</p>
            <h1 class="hero-title">${escapeHtml(EVENT_CONFIG.eventName)}</h1>
            <p class="hero-subtitle">${escapeHtml(EVENT_CONFIG.subtitle)}</p>
          </div>
          <div id="hero-datetime-strip" class="hero-datetime-strip">
            ${escapeHtml(EVENT_CONFIG.heroChipText)}
          </div>
        </div>

        <button id="scroll-hint-btn" type="button" class="scroll-hint-btn">
          ${escapeHtml(EVENT_CONFIG.scrollHint)}
        </button>
      </section>

      <!-- 3. THE SNOW GLOBE (PINNED SCROLL EXPERIENCE) -->
      <section id="globe-section" class="globe-section" aria-label="Event Programme">
        <div class="globe-pinned-stage">
          <div class="globe-viewport-zone">
            <div class="static-globe-fallback" aria-hidden="true">
              <div class="static-globe-sphere">🎄</div>
              <div class="static-globe-base"></div>
            </div>
            <button id="globe-shake-btn" type="button" class="globe-shake-trigger">
              ${escapeHtml(EVENT_CONFIG.globeTapHint)}
            </button>
          </div>

          <div class="programme-column">
            <p class="programme-kicker">Programme</p>
            <div class="programme-cards-stack">
              ${programmeCardsHtml}
            </div>
            <div class="globe-nav-bar" aria-label="Programme Sides Navigation">
              <button id="globe-prev-btn" type="button" class="globe-step-btn" aria-label="Previous programme side">
                &lsaquo;
              </button>
              <div class="globe-dots">
                ${dotsHtml}
              </div>
              <button id="globe-next-btn" type="button" class="globe-step-btn" aria-label="Next programme side">
                &rsaquo;
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. FINAL SECTION: VENUE, COUNTDOWN & UNIVERSITY CREST -->
      <section id="finale" class="finale-section" aria-label="Venue and Countdown">
        <h2 class="finale-heading">Join Us</h2>

        <div class="info-grid">
          <div class="info-card">
            <p class="info-card-label">Date</p>
            <p class="info-card-value">${escapeHtml(EVENT_CONFIG.date)}</p>
          </div>
          <div class="info-card">
            <p class="info-card-label">Time</p>
            <p class="info-card-value">${escapeHtml(EVENT_CONFIG.time)}</p>
          </div>
          <div class="info-card">
            <p class="info-card-label">Venue</p>
            <p class="info-card-value">${escapeHtml(EVENT_CONFIG.venueFull)}</p>
          </div>
        </div>

        <div id="countdown-mount" class="countdown-wrapper"></div>

        <div class="university-lockup">
          <div class="university-badge">
            <img
              id="university-logo-img"
              class="university-logo-img"
              src="${escapeHtml(EVENT_CONFIG.universityLogoPath)}"
              alt="Bharathiar University logo"
              referrerpolicy="no-referrer"
            />
            <span id="university-logo-fallback" class="university-logo-fallback" hidden>
              ${getUniversityCrestSVG()}
            </span>
          </div>
          <p class="university-caption">
            ${escapeHtml(EVENT_CONFIG.department)} &middot; ${escapeHtml(EVENT_CONFIG.college)}
          </p>
        </div>

        <p class="closing-wish">${escapeHtml(EVENT_CONFIG.closingWish)}</p>

        <button id="back-to-top-btn" type="button" class="back-to-top-btn">
          Back to top &uarr;
        </button>
      </section>
    </main>
  `;
}

function initApp() {
  const root = document.getElementById('app');
  if (!root) return;

  root.innerHTML = buildPageMarkup();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    document.documentElement.classList.add('reduced-motion');
  }

  const loaderOverlay = document.getElementById('loader-overlay')!;
  const heroDeptHeader = document.getElementById('hero-dept-header')!;
  const heroDatetimeStrip = document.getElementById('hero-datetime-strip')!;
  const scrollHintBtn = document.getElementById('scroll-hint-btn')!;
  const globeSection = document.getElementById('globe-section')!;
  const globeShakeBtn = document.getElementById('globe-shake-btn')!;
  const globePrevBtn = document.getElementById('globe-prev-btn') as HTMLButtonElement;
  const globeNextBtn = document.getElementById('globe-next-btn') as HTMLButtonElement;
  const backToTopBtn = document.getElementById('back-to-top-btn')!;
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.programme-card'));
  const dots = Array.from(document.querySelectorAll<HTMLButtonElement>('.globe-dot-btn'));
  const webglMount = document.getElementById('webgl-mount')!;
  const countdownMount = document.getElementById('countdown-mount')!;

  mountCountdown(countdownMount);

  const logoImg = document.getElementById('university-logo-img') as HTMLImageElement | null;
  const logoFallback = document.getElementById('university-logo-fallback');
  if (logoImg && logoFallback) {
    logoImg.addEventListener('error', () => {
      logoImg.hidden = true;
      logoFallback.removeAttribute('hidden');
    });
  }

  let activeSideIndex = 0;
  let globeOpacity = 0;
  let globeScale = 0.85;
  let globeRotationY = 0;
  let mainPinTrigger: ScrollTrigger | null = null;
  let experience: ExperienceController | null = null;

  function setActiveSide(nextIndex: number) {
    const clamped = Math.max(0, Math.min(EVENT_CONFIG.programmeSides.length - 1, nextIndex));
    if (clamped === activeSideIndex && cards[clamped]?.classList.contains('is-active')) {
      return;
    }
    activeSideIndex = clamped;

    cards.forEach((card, idx) => {
      const active = idx === clamped;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-hidden', active ? 'false' : 'true');
    });

    dots.forEach((dot, idx) => {
      const active = idx === clamped;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    globePrevBtn.disabled = clamped === 0;
    globeNextBtn.disabled = clamped === EVENT_CONFIG.programmeSides.length - 1;
  }

  function syncGlobeToScene() {
    if (experience) {
      experience.setGlobeState(globeOpacity, globeScale, globeRotationY);
    }
  }

  function jumpToSide(index: number) {
    const clamped = Math.max(0, Math.min(EVENT_CONFIG.programmeSides.length - 1, index));
    if (mainPinTrigger) {
      const targetProgress = clamped / (EVENT_CONFIG.programmeSides.length - 1);
      const targetY =
        mainPinTrigger.start +
        (mainPinTrigger.end - mainPinTrigger.start) * targetProgress;
      window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
    } else {
      setActiveSide(clamped);
      globeRotationY = (clamped * Math.PI * 2) / 5;
      syncGlobeToScene();
    }
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => jumpToSide(idx));
  });
  globePrevBtn.addEventListener('click', () => jumpToSide(activeSideIndex - 1));
  globeNextBtn.addEventListener('click', () => jumpToSide(activeSideIndex + 1));

  scrollHintBtn.addEventListener('click', () => {
    globeSection.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  globeShakeBtn.addEventListener('click', () => {
    experience?.shakeGlobe();
    globeShakeBtn.textContent = 'Snow shaken! Tap again to swirl';
  });

  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }

  function revealHeroImmediately() {
    document.documentElement.style.setProperty('--reveal-progress', '105%');
    heroDeptHeader.classList.add('is-visible');
    heroDatetimeStrip.classList.add('is-visible');
    scrollHintBtn.classList.add('is-visible');
  }

  function playSleighFlight() {
    if (reducedMotion || !experience) {
      revealHeroImmediately();
      return;
    }

    heroDeptHeader.classList.add('is-visible');

    const isMobile = window.innerWidth < 768;
    const flightState = {
      x: isMobile ? -5.8 : -8.5,
      y: 0.72,
      z: 0.5,
      rotZ: 0.03,
      opacity: 1,
      reveal: 0,
    };

    const targetX = isMobile ? 2.4 : 3.4;
    const tl = gsap.timeline({
      onUpdate: () => {
        document.documentElement.style.setProperty('--reveal-progress', `${flightState.reveal}%`);
        experience?.setSleighPose(
          flightState.x,
          flightState.y + Math.sin(flightState.x * 0.9) * 0.14,
          flightState.z,
          flightState.rotZ,
          flightState.opacity,
          flightState.opacity > 0.25,
        );
      },
      onComplete: () => {
        experience?.setSleighPose(targetX, 3.8, -1.5, 0.25, 0, false);
      },
    });

    // Smooth single-line glide across the sky, uncovering the hero title behind it
    tl.to(flightState, {
      x: targetX,
      reveal: 105,
      duration: 3.4,
      ease: 'power1.inOut',
    })
      // Gentle ascent and fade toward the snow globe
      .to(
        flightState,
        {
          y: 3.6,
          z: -1.6,
          rotZ: 0.22,
          opacity: 0,
          duration: 1.0,
          ease: 'power2.in',
        },
        '>-0.25',
      );

    // Date strip & scroll cue appear gracefully as the sleigh completes its arc
    gsap.delayedCall(2.65, () => {
      heroDatetimeStrip.classList.add('is-visible');
      scrollHintBtn.classList.add('is-visible');
    });

    // If user scrolls early, finish reveal smoothly
    ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top-=60',
      once: true,
      onEnter: () => {
        if (tl.isActive()) {
          tl.progress(1);
          heroDatetimeStrip.classList.add('is-visible');
          scrollHintBtn.classList.add('is-visible');
        }
      },
    });
  }

  function setupScrollChoreography() {
    if (reducedMotion) {
      globeOpacity = 1;
      globeScale = 1;
      globeRotationY = 0;
      syncGlobeToScene();
      return;
    }

    // 1. Fade & scale snow globe in as visitor scrolls from Hero into Globe section
    ScrollTrigger.create({
      trigger: '#globe-section',
      start: 'top bottom',
      end: 'top top',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        globeOpacity = p;
        globeScale = THREE_LERP(0.76, 1.0, p);
        syncGlobeToScene();
      },
    });

    // 2. Pin Globe section and rotate 72 deg per programme side (5 sides total)
    const totalRotation = (Math.PI * 2 * 4) / 5; // 288 degrees across sides 1..5
    mainPinTrigger = ScrollTrigger.create({
      trigger: '#globe-section',
      start: 'top top',
      end: () => `+=${window.innerWidth < 768 ? 2200 : 3000}`,
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
      onUpdate: (self) => {
        const p = self.progress;
        globeOpacity = 1;
        globeScale = 1;
        globeRotationY = p * totalRotation;
        syncGlobeToScene();

        const sideIdx = Math.min(4, Math.round(p * 4));
        setActiveSide(sideIdx);
      },
    });

    // 3. Fade snow globe out smoothly as the Final Venue & Countdown section enters
    ScrollTrigger.create({
      trigger: '#finale',
      start: 'top bottom',
      end: 'top 45%',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        globeOpacity = 1 - p;
        globeScale = THREE_LERP(1.0, 0.84, p);
        syncGlobeToScene();
      },
    });
  }

  function THREE_LERP(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  // Initialize Three.js WebGL scene
  let readyHandled = false;
  const finishLoader = () => {
    if (readyHandled) return;
    readyHandled = true;
    window.setTimeout(() => {
      loaderOverlay.classList.add('is-hidden');
      playSleighFlight();
    }, reducedMotion ? 200 : 650);
  };

  experience = initThreeExperience(webglMount, reducedMotion, {
    onReady: () => {
      setupScrollChoreography();
      finishLoader();
    },
    onWebGLUnavailable: () => {
      document.documentElement.classList.add('no-webgl');
      loaderOverlay.classList.add('is-hidden');
      revealHeroImmediately();
    },
    onGlobeTapped: () => {
      globeShakeBtn.textContent = 'Snow shaken! Tap again to swirl';
    },
  });

  // Safety timeout so loader never blocks if WebGL init stalls
  window.setTimeout(finishLoader, 2400);
  setActiveSide(0);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
