/**
 * ROHIT ADHIKARI — PORTFOLIO CONTROLLER
 * Connected directly to Codeforces Profile & API: Rohit_Adhikari
 */

document.addEventListener('DOMContentLoaded', () => {
  // Ordered sequence of all tabs for computing slide direction
  const TAB_ORDER = [
    'tab-home',
    'tab-about',
    'tab-skills',
    'tab-codeforces',
    'tab-leetcode',
    'tab-kaggle',
    'tab-projects',
    'tab-contact'
  ];

  const tabPanels = document.querySelectorAll('.tab-panel');
  const navLinks = document.querySelectorAll('.nav-link.tab-trigger');
  const allTabTriggers = document.querySelectorAll('.tab-trigger');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const headerEl = document.getElementById('navbar');
  const activeModals = [];
  const modalCloseTimers = new WeakMap();
  const counterFrames = new WeakMap();
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canAnimateFrame = !prefersReducedMotion && typeof requestAnimationFrame === 'function';

  if (document.body && document.body.classList && !prefersReducedMotion) {
    document.body.classList.add('animations-ready');
  }

  // First-session Amaterasu opening animation with subtle Web Audio SFX
  const AMATERASU_SESSION_KEY = 'amaterasu_intro_seen';
  let amaterasuFinishFn = null;
  let amaterasuIsOpen = false;

  function initAmaterasuIntro() {
    const introEl = document.getElementById('amaterasu-intro');
    if (!introEl || prefersReducedMotion) return;

    try {
      if (window.sessionStorage && window.sessionStorage.getItem(AMATERASU_SESSION_KEY) === '1') {
        return;
      }
      if (window.sessionStorage) {
        window.sessionStorage.setItem(AMATERASU_SESSION_KEY, '1');
      }
    } catch {
      // Ignore storage errors in restricted contexts and continue gracefully
    }

    const skipBtn = document.getElementById('amaterasu-skip');
    const soundBtn = document.getElementById('amaterasu-sound-btn');
    let audioCtx = null;
    let sfxStarted = false;
    let finished = false;
    let exitTimer = null;
    let finishTimer = null;

    function playSfxNodes(ctx) {
      if (sfxStarted || !ctx) return;
      sfxStarted = true;
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.24, now + 0.08);
      master.gain.setValueAtTime(0.24, now + 1.55);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 2.15);
      master.connect(ctx.destination);

      // 1. Hypnotic crystalline iris-focus chime (D5 + A5 + faint D6)
      [587.33, 880, 1174.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.72);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.16 : idx === 1 ? 0.1 : 0.045, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 0.98);
      });

      // 2. Crimson sub-bass drop on flash
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(115, now + 0.52);
      sub.frequency.exponentialRampToValueAtTime(38, now + 1.45);
      subGain.gain.setValueAtTime(0.0001, now + 0.52);
      subGain.gain.linearRampToValueAtTime(0.36, now + 0.62);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.52);
      sub.connect(subGain);
      subGain.connect(master);
      sub.start(now + 0.52);
      sub.stop(now + 1.58);

      // 3. Amaterasu black-flame whoosh via filtered noise buffer
      if (typeof ctx.createBuffer === 'function' && typeof ctx.createBufferSource === 'function') {
        const dur = 1.45;
        const sampleCount = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
          data[i] = (Math.random() * 2 - 1) * (0.65 + 0.35 * Math.sin(i * 0.015));
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buf;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(1.4, now + 0.7);
        filter.frequency.setValueAtTime(240, now + 0.7);
        filter.frequency.exponentialRampToValueAtTime(1650, now + 1.15);
        filter.frequency.exponentialRampToValueAtTime(310, now + 2.08);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.0001, now + 0.7);
        noiseGain.gain.linearRampToValueAtTime(0.28, now + 0.92);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(master);
        noise.start(now + 0.7);
        noise.stop(now + 2.12);
      }
    }

    function attemptStartAudio() {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (typeof AudioCtor !== 'function') return;

      try {
        if (!audioCtx) {
          audioCtx = new AudioCtor();
        }
        if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
          if (soundBtn) soundBtn.removeAttribute('hidden');
          const p = audioCtx.resume();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              if (!finished && audioCtx && audioCtx.state === 'running') {
                if (soundBtn) soundBtn.setAttribute('hidden', '');
                playSfxNodes(audioCtx);
              }
            }).catch(() => {});
          }
        } else if (audioCtx.state === 'running') {
          if (soundBtn) soundBtn.setAttribute('hidden', '');
          playSfxNodes(audioCtx);
        }
      } catch {
        // Ignore audio errors gracefully so visual intro still completes
      }
    }

    const onOverlayClick = (e) => {
      if (skipBtn && (e.target === skipBtn || (typeof skipBtn.contains === 'function' && skipBtn.contains(e.target)))) {
        return;
      }
      attemptStartAudio();
    };

    const onSoundClick = (e) => {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
      attemptStartAudio();
    };

    function finishIntro() {
      if (finished) return;
      finished = true;
      amaterasuIsOpen = false;
      amaterasuFinishFn = null;
      if (exitTimer !== null) {
        clearTimeout(exitTimer);
        exitTimer = null;
      }
      if (finishTimer !== null) {
        clearTimeout(finishTimer);
        finishTimer = null;
      }
      introEl.setAttribute('hidden', '');
      if (introEl.classList) introEl.classList.remove('is-exiting');
      if (document.body && document.body.classList) {
        document.body.classList.remove('intro-active');
      }
      if (typeof introEl.removeEventListener === 'function') {
        introEl.removeEventListener('click', onOverlayClick);
      }
      if (skipBtn && typeof skipBtn.removeEventListener === 'function') {
        skipBtn.removeEventListener('click', finishIntro);
      }
      if (soundBtn && typeof soundBtn.removeEventListener === 'function') {
        soundBtn.removeEventListener('click', onSoundClick);
      }
      if (audioCtx && typeof audioCtx.close === 'function') {
        try {
          const closeRes = audioCtx.close();
          if (closeRes && typeof closeRes.catch === 'function') {
            closeRes.catch(() => {});
          }
        } catch {
          // Ignore close error
        }
        audioCtx = null;
      }
    }

    amaterasuFinishFn = finishIntro;
    amaterasuIsOpen = true;
    introEl.removeAttribute('hidden');
    if (document.body && document.body.classList) {
      document.body.classList.add('intro-active');
    }
    if (skipBtn) skipBtn.addEventListener('click', finishIntro);
    if (soundBtn) soundBtn.addEventListener('click', onSoundClick);
    introEl.addEventListener('click', onOverlayClick);

    attemptStartAudio();

    exitTimer = setTimeout(() => {
      if (!finished && introEl.classList) {
        introEl.classList.add('is-exiting');
      }
    }, 1750);

    finishTimer = setTimeout(finishIntro, 2250);
  }

  initAmaterasuIntro();

  let currentTabId = 'tab-home';
  let hasInitializedPanelAnimations = false;

  // Auto-detect real calendar season for ambient animation (Dec-Feb Winter, Mar-May Spring, Jun-Aug Summer, Sep-Nov Autumn)
  const SEASON_ORDER = ['winter', 'spring', 'summer', 'autumn'];
  const SEASON_META = {
    winter: {
      label: 'Winter',
      icon: 'fa-regular fa-snowflake',
      colors: ['2, 132, 199', '14, 165, 233', '56, 189, 248', '71, 85, 105', '3, 105, 161']
    },
    spring: {
      label: 'Spring',
      icon: 'fa-solid fa-spa',
      colors: ['244, 114, 182', '251, 113, 133', '236, 72, 153', '253, 164, 175']
    },
    summer: {
      label: 'Summer',
      icon: 'fa-solid fa-sun',
      colors: ['245, 158, 11', '251, 191, 36', '249, 115, 22', '56, 189, 248']
    },
    autumn: {
      label: 'Autumn',
      icon: 'fa-solid fa-leaf',
      colors: ['234, 88, 12', '217, 119, 6', '220, 38, 38', '245, 158, 11']
    }
  };

  function getSeasonFromMonth(monthIndex) {
    const m = Number(monthIndex);
    if (m === 11 || m === 0 || m === 1) return 'winter';
    if (m >= 2 && m <= 4) return 'spring';
    if (m >= 5 && m <= 7) return 'summer';
    return 'autumn';
  }

  let currentSeason = getSeasonFromMonth(new Date().getMonth());
  let triggerPageTransitionFx = null;

  // Build scroll progress hairline inside header
  const scrollProgressEl = headerEl && typeof document.createElement === 'function'
    ? (() => {
        const bar = document.createElement('div');
        bar.className = 'nav-scroll-progress';
        bar.setAttribute('aria-hidden', 'true');
        headerEl.appendChild(bar);
        return bar;
      })()
    : null;
  const heroPhotoOrbitEl = document.querySelectorAll('.hero-photo-orbit')[0] || null;

  let scrollRafPending = false;
  function updateHeaderAndScrollProgress() {
    scrollRafPending = false;
    const scrollY = Number(window.scrollY || window.pageYOffset || 0);
    if (headerEl && headerEl.classList) {
      headerEl.classList.toggle('scrolled', scrollY > 12);
    }
    if (scrollProgressEl && document.documentElement) {
      const docHeight = Number(document.documentElement.scrollHeight || 0);
      const winHeight = Number(window.innerHeight || 0);
      const maxScroll = Math.max(0, docHeight - winHeight);
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      scrollProgressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (heroPhotoOrbitEl && !prefersReducedMotion && currentTabId === 'tab-home') {
      const offsetY = Math.min(22, Math.max(-10, scrollY * 0.08));
      heroPhotoOrbitEl.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
    }
  }

  function scheduleScrollUpdate() {
    if (!canAnimateFrame) {
      updateHeaderAndScrollProgress();
      return;
    }
    if (!scrollRafPending) {
      scrollRafPending = true;
      requestAnimationFrame(updateHeaderAndScrollProgress);
    }
  }

  window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  updateHeaderAndScrollProgress();

  // Desktop navbar gliding active pill indicator
  const navListEl = document.querySelectorAll('.nav-list')[0] || null;
  let navPillEl = null;
  if (navListEl && navListEl.classList && typeof document.createElement === 'function') {
    navListEl.querySelectorAll('li').forEach((li, idx) => {
      if (li.style && typeof li.style.setProperty === 'function') {
        li.style.setProperty('--nav-idx', String(idx));
      }
    });
    navPillEl = document.createElement('span');
    navPillEl.className = 'nav-pill-indicator';
    navPillEl.setAttribute('aria-hidden', 'true');
    navListEl.appendChild(navPillEl);
    navListEl.classList.add('has-pill');
  }

  // Gliding pill indicators for each platform segmented switcher
  const segIndicators = [];
  document.querySelectorAll('.platform-segmented-nav').forEach(nav => {
    if (!nav.classList || typeof document.createElement !== 'function') return;
    const pill = document.createElement('span');
    pill.className = 'seg-pill-indicator';
    pill.setAttribute('aria-hidden', 'true');
    nav.appendChild(pill);
    nav.classList.add('has-pill');
    segIndicators.push({ nav, pill });
  });

  function positionSlidingPill(container, pill, activeEl, opts = {}) {
    if (!container || !pill) return;
    if (!activeEl || !activeEl.offsetWidth || !activeEl.offsetHeight) {
      pill.classList.remove('is-visible');
      return;
    }
    const x = activeEl.offsetLeft || 0;
    const y = activeEl.offsetTop || 0;
    const w = activeEl.offsetWidth;
    const h = activeEl.offsetHeight;
    pill.style.width = `${w}px`;
    if (opts.matchHeight) {
      pill.style.height = `${h}px`;
      pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    } else {
      pill.style.transform = `translate3d(${x}px, 0, 0)`;
    }
    if (opts.isContact !== undefined) {
      pill.classList.toggle('is-contact', Boolean(opts.isContact));
    }
    pill.classList.add('is-visible');
  }

  function updateAllSlidingPills() {
    if (navListEl && navPillEl) {
      const activeNav = Array.from(navLinks).find(l => l.classList.contains('active'));
      const isContact = Boolean(activeNav && activeNav.classList.contains('nav-link-contact'));
      positionSlidingPill(navListEl, navPillEl, activeNav, { isContact });
    }
    segIndicators.forEach(({ nav, pill }) => {
      const activeSeg = Array.from(nav.querySelectorAll('.seg-btn')).find(b => b.classList.contains('active'));
      positionSlidingPill(nav, pill, activeSeg, { matchHeight: true });
    });
  }

  window.addEventListener('resize', () => {
    if (canAnimateFrame) {
      requestAnimationFrame(updateAllSlidingPills);
    } else {
      updateAllSlidingPills();
    }
    scheduleScrollUpdate();
  });

  // Smooth ease-out cubic counter roll-up
  function animateNumberValue(el, targetValue, suffix = '', duration = 700) {
    if (!el) return;
    const numericTarget = Number(targetValue);
    if (!Number.isFinite(numericTarget)) return;

    const prevFrame = counterFrames.get(el);
    if (prevFrame && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(prevFrame);
      counterFrames.delete(el);
    }

    if (!canAnimateFrame || duration <= 0) {
      el.textContent = `${Math.round(numericTarget)}${suffix}`;
      return;
    }

    const currentMatch = /^(-?\d+)/.exec(String(el.textContent || '').trim());
    const startVal = currentMatch ? Number(currentMatch[1]) : 0;
    const from = startVal === numericTarget ? 0 : startVal;
    const startTime = typeof performance === 'object' && performance.now ? performance.now() : Date.now();

    function tick(now) {
      const elapsed = (now || Date.now()) - startTime;
      const t = Math.min(1, Math.max(0, elapsed / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(from + (numericTarget - from) * eased);
      el.textContent = `${val}${suffix}`;
      if (t < 1) {
        const frameId = requestAnimationFrame(tick);
        counterFrames.set(el, frameId);
      } else {
        counterFrames.delete(el);
        el.textContent = `${Math.round(numericTarget)}${suffix}`;
      }
    }

    const frameId = requestAnimationFrame(tick);
    counterFrames.set(el, frameId);
  }

  function animatePanelMetrics(panel) {
    if (!panel || prefersReducedMotion) return;
    if (panel.id === 'tab-home') {
      const heroSolved = document.getElementById('home-hero-cf-solved');
      const nowSolved = document.getElementById('home-now-cf-solved');
      if (heroSolved) animateNumberValue(heroSolved, Number(heroSolved.textContent), '', 820);
      if (nowSolved) animateNumberValue(nowSolved, Number(nowSolved.textContent), '', 820);
    } else if (panel.id === 'tab-codeforces') {
      const cfSolved = document.getElementById('cf-stat-solved');
      const cfContests = document.getElementById('cf-stat-contests');
      const cfSubs = document.getElementById('cf-stat-submissions');
      const cfStreak = document.getElementById('cf-stat-streak');
      const cfMax = document.getElementById('cf-max-rating');
      const cfCurr = document.getElementById('cf-current-rating');
      if (cfSolved) animateNumberValue(cfSolved, Number(cfSolved.textContent), '', 760);
      if (cfContests) animateNumberValue(cfContests, Number(cfContests.textContent), '', 650);
      if (cfSubs) animateNumberValue(cfSubs, Number(cfSubs.textContent), '', 820);
      if (cfMax) animateNumberValue(cfMax, Number(cfMax.textContent), '', 740);
      if (cfCurr) animateNumberValue(cfCurr, Number(cfCurr.textContent), '', 740);
      if (cfStreak) {
        const m = /^(\d+)/.exec(String(cfStreak.textContent || ''));
        if (m) animateNumberValue(cfStreak, Number(m[1]), ' Days', 780);
      }
    } else if (panel.id === 'tab-leetcode') {
      const lcTotal = document.getElementById('lc-stat-total');
      if (lcTotal) animateNumberValue(lcTotal, Number(lcTotal.textContent), '', 600);
    }
  }

  // Register interactive spotlight/tilt cards and staggered reveal elements
  const SPOTLIGHT_SELECTOR = '.explore-card, .skill-group, .cf-profile-card, .lc-profile-card, .kg-profile-card, .project-card, .badge-item, .kg-focus-card, .contact-box, .about-details-card, .heatmap-card, .cf-detail-card';
  const TILT_SELECTOR = '.explore-card, .skill-group, .project-card, .badge-item, .kg-focus-card';
  const REVEAL_SELECTOR = '.hero-header-row, .social-strip, .now-box, .now-item, .explore-card, .section-title-wrap, .about-main-text > p, .education-card-block, .about-details-card, .skill-group, .platform-header-row, .cf-profile-card, .heatmap-card, .cf-detail-card, .lc-profile-card, .badge-item, .kg-profile-card, .kg-focus-card, .project-card, .contact-box';

  document.querySelectorAll('.skill-group').forEach(group => {
    group.querySelectorAll('.skill-list li').forEach((li, idx) => {
      if (li.style && typeof li.style.setProperty === 'function') {
        li.style.setProperty('--pill-idx', String(idx));
      }
    });
  });

  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll(SPOTLIGHT_SELECTOR).forEach(card => {
      if (card.classList) card.classList.add('spotlight-card');
    });
    document.querySelectorAll(TILT_SELECTOR).forEach(card => {
      if (card.classList) card.classList.add('tilt-card');
    });
  }

  function setupCardPointerEffects() {
    if (prefersReducedMotion || typeof window.matchMedia !== 'function') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    document.querySelectorAll('.spotlight-card').forEach(card => {
      const canTilt = card.classList && card.classList.contains('tilt-card');
      let rafId = null;

      card.addEventListener('pointermove', (e) => {
        if (rafId !== null) return;
        const rect = typeof card.getBoundingClientRect === 'function' ? card.getBoundingClientRect() : null;
        if (!rect || rect.width === 0 || rect.height === 0) return;

        const clientX = e.clientX;
        const clientY = e.clientY;
        rafId = requestAnimationFrame(() => {
          rafId = null;
          const x = clientX - rect.left;
          const y = clientY - rect.top;
          if (card.style && typeof card.style.setProperty === 'function') {
            card.style.setProperty('--mx', `${x.toFixed(1)}px`);
            card.style.setProperty('--my', `${y.toFixed(1)}px`);
          }
          if (canTilt) {
            const normX = (x / rect.width) - 0.5;
            const normY = (y / rect.height) - 0.5;
            const rotY = (normX * 6).toFixed(2);
            const rotX = (-normY * 6).toFixed(2);
            card.classList.add('is-tilting');
            card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translate3d(0, -4px, 0)`;
          }
        });
      });

      card.addEventListener('pointerleave', () => {
        if (rafId !== null && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (canTilt) {
          card.classList.remove('is-tilting');
          card.style.transform = '';
        }
      });
    });
  }

  // Tactile click ripple on primary buttons, chips, and clickable metric tiles
  function setupClickRipples() {
    if (prefersReducedMotion || typeof document.createElement !== 'function') return;
    const rippleTargets = '.social-chip, .explore-card, .cf-metric-clickable, .direct-email-btn, .btn-outline-clean, .cf-retry-btn';
    document.querySelectorAll(rippleTargets).forEach(el => {
      el.addEventListener('pointerdown', (e) => {
        if (typeof el.getBoundingClientRect !== 'function') return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const size = Math.max(rect.width, rect.height) * 0.9;
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${(e.clientX - rect.left) - size / 2}px`;
        ripple.style.top = `${(e.clientY - rect.top) - size / 2}px`;
        el.appendChild(ripple);
        const cleanup = () => {
          if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
        };
        ripple.addEventListener('animationend', cleanup);
        setTimeout(cleanup, 650);
      });
    });
  }

  let revealObserver = null;
  if (!prefersReducedMotion && typeof IntersectionObserver === 'function') {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
  }

  function triggerPanelAnimations(panel, replay = false) {
    if (!panel) return;
    const items = Array.from(panel.querySelectorAll(REVEAL_SELECTOR));
    const heatCols = !prefersReducedMotion && panel.id === 'tab-codeforces'
      ? Array.from(panel.querySelectorAll('.heat-col'))
      : [];
    const bars = !prefersReducedMotion
      ? Array.from(panel.querySelectorAll('.lang-bar-fill, .bar-fill, .diff-progress-fill'))
      : [];

    // Phase 1: Batch ALL DOM writes (remove classes + set stagger vars) before a single reflow read
    items.forEach((el, idx) => {
      if (el.classList) el.classList.add('reveal-item');
      if (el.style && typeof el.style.setProperty === 'function') {
        el.style.setProperty('--stagger-idx', String(Math.min(idx, 10)));
      }
      if (prefersReducedMotion) {
        if (el.classList) el.classList.add('is-visible');
      } else if (replay && el.classList) {
        el.classList.remove('is-visible');
      }
    });
    heatCols.forEach((col, idx) => {
      col.classList.remove('wave-in');
      if (col.style && typeof col.style.setProperty === 'function') {
        col.style.setProperty('--col-idx', String(idx));
      }
    });
    bars.forEach((bar, idx) => {
      bar.classList.remove('bar-animate-in');
      if (bar.style && typeof bar.style.setProperty === 'function') {
        bar.style.setProperty('--bar-idx', String(idx));
      }
    });

    // Phase 2: Trigger AT MOST ONE synchronous layout flush (instead of ~98!)
    if (!prefersReducedMotion && ((replay && items.length > 0) || heatCols.length > 0 || bars.length > 0)) {
      if (typeof panel.offsetWidth === 'number') void panel.offsetWidth;
    }

    // Phase 3: Re-apply animation classes cleanly
    if (!prefersReducedMotion) {
      items.forEach(el => {
        if (revealObserver && !replay) {
          revealObserver.observe(el);
        } else if (el.classList) {
          el.classList.add('is-visible');
        }
      });
      heatCols.forEach(col => col.classList.add('wave-in'));
      bars.forEach(bar => bar.classList.add('bar-animate-in'));
    }

    animatePanelMetrics(panel);
  }

  function closeModalDialog(modalEl, restoreFocus = true) {
    if (!modalEl || modalEl.getAttribute('hidden') !== null) return;
    const prevTimer = modalCloseTimers.get(modalEl);
    if (prevTimer) {
      clearTimeout(prevTimer);
      modalCloseTimers.delete(modalEl);
    }

    const idx = activeModals.findIndex(m => m.modalEl === modalEl);
    const entry = idx >= 0 ? activeModals.splice(idx, 1)[0] : null;

    const finalizeClose = () => {
      modalCloseTimers.delete(modalEl);
      if (modalEl.classList) modalEl.classList.remove('is-closing');
      modalEl.setAttribute('hidden', '');
      if (activeModals.length === 0 && document.body && document.body.style) {
        document.body.style.overflow = '';
      }
      if (restoreFocus && entry && entry.triggerEl && typeof entry.triggerEl.focus === 'function') {
        entry.triggerEl.focus();
      }
    };

    if (restoreFocus && canAnimateFrame && modalEl.classList) {
      modalEl.classList.add('is-closing');
      const timerId = setTimeout(finalizeClose, 210);
      modalCloseTimers.set(modalEl, timerId);
    } else {
      finalizeClose();
    }
  }

  function closeAllModals(restoreFocus = false) {
    while (activeModals.length > 0) {
      closeModalDialog(activeModals[activeModals.length - 1].modalEl, restoreFocus);
    }
  }

  function setNavToggleIcon(isOpen) {
    if (!navToggle) return;
    const icon = document.createElement('i');
    icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    icon.setAttribute('aria-hidden', 'true');
    navToggle.replaceChildren(icon);
  }

  function closeMobileMenu() {
    if (navMenu && navMenu.classList.contains('open')) {
      const restoreFocusToToggle = navMenu.contains(document.activeElement);
      navMenu.classList.remove('open');
      if (navToggle) {
        navToggle.setAttribute('aria-expanded', 'false');
        setNavToggleIcon(false);
        if (restoreFocusToToggle && typeof navToggle.focus === 'function') {
          navToggle.focus();
        }
      }
    }
  }

  // Mobile menu toggle handler
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      setNavToggleIcon(isOpen);
    });
  }

  function syncActiveTabControls(activePanelId) {
    const isCPTab = ['tab-codeforces', 'tab-leetcode', 'tab-kaggle', 'tab-cp'].includes(activePanelId);

    navLinks.forEach(link => {
      const linkTab = link.getAttribute('data-tab');
      const isActive = linkTab === activePanelId || (isCPTab && (link.classList.contains('nav-link-cp') || linkTab === 'tab-cp' || linkTab === 'tab-codeforces'));
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const segmentedButtons = document.querySelectorAll('.seg-btn');
    segmentedButtons.forEach(btn => {
      const isActive = btn.getAttribute('data-tab') === activePanelId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  /**
   * Switch to target tab with smooth directional slide animation (left or right)
   */
  function switchToTab(targetTabId, updateHash = true, animate = true, scrollOnSameTab = true) {
    const targetPanel = document.getElementById(targetTabId) || document.getElementById('tab-home');
    if (!targetPanel) return;

    closeAllModals(false);

    const alreadyActive = targetPanel.id === currentTabId && targetPanel.classList.contains('active');
    if (alreadyActive) {
      syncActiveTabControls(targetPanel.id);
      if (!hasInitializedPanelAnimations) {
        hasInitializedPanelAnimations = true;
        triggerPanelAnimations(targetPanel, false);
      }
      if (scrollOnSameTab) {
        window.scrollTo({ top: 0, behavior: animate ? 'smooth' : 'auto' });
      }
      closeMobileMenu();
      return;
    }

    const currentIndex = TAB_ORDER.indexOf(currentTabId);
    const targetIndex = TAB_ORDER.indexOf(targetPanel.id);

    // If clicking forward (targetIndex > currentIndex): Slide in from RIGHT (screen moves left)
    // If clicking backward (targetIndex < currentIndex): Slide in from LEFT (screen moves right)
    const isSlideFromRight = targetIndex >= currentIndex;
    const slideClass = isSlideFromRight ? 'slide-in-right' : 'slide-in-left';

    // 1. Reset all panels
    tabPanels.forEach(panel => {
      panel.classList.remove('active', 'slide-in-right', 'slide-in-left');
      panel.style.display = 'none';
    });

    // 2. Animate and activate target panel
    targetPanel.style.display = 'block';
    targetPanel.classList.add('active');
    if (animate) {
      targetPanel.classList.add(slideClass);
    }

    currentTabId = targetPanel.id;

    // 3. Highlight current nav button & segmented buttons
    syncActiveTabControls(targetPanel.id);
    if (canAnimateFrame) {
      requestAnimationFrame(updateAllSlidingPills);
    } else {
      updateAllSlidingPills();
    }

    // Trigger choreographed reveal, wave, bar, and counter animations for the target tab
    hasInitializedPanelAnimations = true;
    triggerPanelAnimations(targetPanel, animate);
    if (animate && typeof triggerPageTransitionFx === 'function') {
      triggerPageTransitionFx(targetPanel.id);
    }

    // 4. Scroll page smoothly to top (instant on initial non-animated load)
    window.scrollTo({ top: 0, behavior: animate ? 'smooth' : 'auto' });
    scheduleScrollUpdate();

    // 5. Update browser URL hash without duplicate history entries
    if (updateHash) {
      const cleanHash = '#' + targetPanel.id.replace('tab-', '');
      if (window.location.hash !== cleanHash) {
        if (history.pushState) {
          history.pushState(null, null, cleanHash);
        } else {
          location.hash = cleanHash;
        }
      }
    }

    // 6. Close mobile menu if open
    closeMobileMenu();
  }

  // Click listeners for all tab triggers
  allTabTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = trigger.getAttribute('data-tab');
      if (targetTab) {
        switchToTab(targetTab, true, true, true);
      }
    });
  });

  // Handle URL hash on initial load or browser navigation
  function handleHash(animate = true) {
    const hash = window.location.hash.replace('#', '').trim().toLowerCase();
    if (hash) {
      if (hash === 'cp') {
        switchToTab('tab-codeforces', false, animate, false);
        return;
      }
      const targetId = 'tab-' + hash;
      const candidate = document.getElementById(targetId);
      if (candidate && candidate.classList.contains('tab-panel')) {
        switchToTab(targetId, false, animate, false);
        return;
      }
    }
    switchToTab('tab-home', false, animate, false);
  }

  window.addEventListener('hashchange', () => handleHash(true));
  window.addEventListener('popstate', () => handleHash(true));
  handleHash(false);
  // Stagger social chips entrance index
  document.querySelectorAll('.social-chip').forEach((chip, idx) => {
    if (chip.style && typeof chip.style.setProperty === 'function') {
      chip.style.setProperty('--chip-idx', String(idx));
    }
  });

  // Subtle magnetic cursor pull on primary chips & CTA buttons (desktop fine pointers)
  function setupMagneticButtons() {
    if (prefersReducedMotion || typeof window.matchMedia !== 'function') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    document.querySelectorAll('.social-chip, .direct-email-btn, .btn-outline-clean').forEach(btn => {
      let rafId = null;
      btn.addEventListener('pointermove', (e) => {
        if (rafId !== null || typeof btn.getBoundingClientRect !== 'function') return;
        const rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const cx = e.clientX;
        const cy = e.clientY;
        rafId = requestAnimationFrame(() => {
          rafId = null;
          const dx = Math.max(-5, Math.min(5, ((cx - rect.left) / rect.width - 0.5) * 10));
          const dy = Math.max(-4, Math.min(4, ((cy - rect.top) / rect.height - 0.5) * 8));
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
      });
      btn.addEventListener('pointerleave', () => {
        if (rafId !== null && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        btn.style.transform = '';
      });
    });
  }

  function initSeasonalCanvas() {
    const seasonBadge = document.getElementById('season-badge');
    const seasonBadgeIcon = document.getElementById('season-badge-icon');
    const seasonBadgeLabel = document.getElementById('season-badge-label');

    function syncSeasonBadge() {
      const meta = SEASON_META[currentSeason] || SEASON_META.winter;
      if (document.body && typeof document.body.setAttribute === 'function') {
        document.body.setAttribute('data-season', currentSeason);
      }
      if (seasonBadgeIcon) seasonBadgeIcon.className = meta.icon;
      if (seasonBadgeLabel) seasonBadgeLabel.textContent = meta.label;
      if (seasonBadge) {
        seasonBadge.setAttribute('aria-label', `${meta.label} animation active — click to preview next season`);
      }
    }

    syncSeasonBadge();
    if (prefersReducedMotion || !canAnimateFrame) return;

    const canvas = document.getElementById('ambient-particles-canvas');
    if (!canvas || typeof canvas.getContext !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let windStreaks = [];
    let fxItems = [];
    let fxOverlayTimer = null;
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId = null;
    let frameTime = 0;
    const transitionOverlayEl = document.getElementById('page-transition-fx');

    function getTargetParticleCount(season) {
      if (season === 'winter') {
        return width < 640 ? 48 : 92;
      }
      return width < 640 ? 22 : 38;
    }

    // Offscreen sprite cache: renders each snowflake crystal & radial bokeh puff ONCE (zero per-frame gradient alloc!)
    const snowSpriteCache = new Map();
    const canBlitSprite = typeof ctx.drawImage === 'function';

    function getSnowSprite(crystalType, colorRgb, isCrystal) {
      const key = isCrystal ? `c_${crystalType}_${colorRgb}` : `b_${colorRgb}`;
      if (snowSpriteCache.has(key)) return snowSpriteCache.get(key);
      if (typeof document.createElement !== 'function') return null;

      const sCanvas = document.createElement('canvas');
      if (!sCanvas || typeof sCanvas.getContext !== 'function') return null;
      const dim = 48;
      sCanvas.width = dim;
      sCanvas.height = dim;
      const sctx = sCanvas.getContext('2d');
      if (!sctx) return null;

      const half = dim / 2;
      const r = half * 0.84;
      sctx.translate(half, half);

      if (isCrystal) {
        sctx.strokeStyle = `rgba(${colorRgb}, 0.96)`;
        sctx.lineWidth = 2.1;
        sctx.lineCap = 'round';
        sctx.beginPath();
        if (crystalType === 0) {
          for (let b = 0; b < 6; b++) {
            const ang = (b * Math.PI) / 3;
            const cos = Math.cos(ang);
            const sin = Math.sin(ang);
            sctx.moveTo(0, 0);
            sctx.lineTo(cos * r, sin * r);
            [0.42, 0.7].forEach((frac, idx) => {
              const bLen = r * (idx === 0 ? 0.34 : 0.26);
              const sx = cos * (r * frac);
              const sy = sin * (r * frac);
              sctx.moveTo(sx, sy);
              sctx.lineTo(sx + Math.cos(ang + 0.68) * bLen, sy + Math.sin(ang + 0.68) * bLen);
              sctx.moveTo(sx, sy);
              sctx.lineTo(sx + Math.cos(ang - 0.68) * bLen, sy + Math.sin(ang - 0.68) * bLen);
            });
          }
        } else if (crystalType === 1) {
          const hexR = r * 0.44;
          for (let b = 0; b < 6; b++) {
            const ang = (b * Math.PI) / 3;
            const nextAng = ((b + 1) * Math.PI) / 3;
            sctx.moveTo(Math.cos(ang) * hexR, Math.sin(ang) * hexR);
            sctx.lineTo(Math.cos(nextAng) * hexR, Math.sin(nextAng) * hexR);
            sctx.moveTo(0, 0);
            sctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          }
        } else {
          for (let b = 0; b < 6; b++) {
            const ang = (b * Math.PI) / 3;
            const cos = Math.cos(ang);
            const sin = Math.sin(ang);
            sctx.moveTo(0, 0);
            sctx.lineTo(cos * r, sin * r);
            const sx = cos * (r * 0.62);
            const sy = sin * (r * 0.62);
            const fLen = r * 0.34;
            sctx.moveTo(sx, sy);
            sctx.lineTo(sx + Math.cos(ang + 0.5) * fLen, sy + Math.sin(ang + 0.5) * fLen);
            sctx.moveTo(sx, sy);
            sctx.lineTo(sx + Math.cos(ang - 0.5) * fLen, sy + Math.sin(ang - 0.5) * fLen);
          }
        }
        sctx.stroke();
        sctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        sctx.beginPath();
        sctx.arc(0, 0, 2.8, 0, Math.PI * 2);
        sctx.fill();
      } else {
        if (typeof sctx.createRadialGradient === 'function') {
          const grad = sctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
          grad.addColorStop(0.45, `rgba(${colorRgb}, 0.55)`);
          grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
          sctx.fillStyle = grad;
        } else {
          sctx.fillStyle = `rgba(${colorRgb}, 0.52)`;
        }
        sctx.beginPath();
        sctx.arc(0, 0, r, 0, Math.PI * 2);
        sctx.fill();
      }

      snowSpriteCache.set(key, sCanvas);
      return sCanvas;
    }

    function createWindStreak(randomX) {
      const len = 110 + Math.random() * 210;
      return {
        x: randomX ? Math.random() * Math.max(width, 320) : -len - Math.random() * 160,
        y: Math.random() * Math.max(height, 320),
        len,
        speed: 6.5 + Math.random() * 8.5,
        alpha: 0.13 + Math.random() * 0.2,
        thickness: 1.0 + Math.random() * 2.0,
        tilt: 0.25 + Math.random() * 0.18
      };
    }

    function createParticle(season, spawnRandomPos) {
      const meta = SEASON_META[season] || SEASON_META.winter;
      const colorRgb = meta.colors[Math.floor(Math.random() * meta.colors.length)];
      const depth = Math.random(); // 0 = far, 1 = near
      const isCrystal = season === 'winter' ? Math.random() < 0.48 : Math.random() < 0.45;
      const isStreakFlake = season === 'winter' && !isCrystal && Math.random() < 0.34;
      const crystalType = Math.floor(Math.random() * 3);
      const size = season === 'winter'
        ? (isCrystal ? 5.2 + depth * 9.8 : isStreakFlake ? 1.8 + depth * 2.4 : 3.2 + depth * 6.8)
        : season === 'spring'
          ? 6 + depth * 5.8
          : season === 'summer'
            ? (isCrystal ? 4.5 + depth * 5.5 : 3 + depth * 5.5)
            : 7 + depth * 6.5;

      const baseVy = season === 'summer'
        ? -(0.35 + depth * 0.55)
        : season === 'autumn'
          ? 0.65 + depth * 0.85
          : season === 'spring'
            ? 0.55 + depth * 0.72
            : 1.25 + depth * 2.65;

      const baseVx = season === 'autumn'
        ? 0.42 + (Math.random() - 0.25) * 0.55
        : season === 'spring'
          ? 0.22 + (Math.random() - 0.5) * 0.45
          : 0.35 + depth * 0.95 + (Math.random() - 0.5) * 0.7;

      let spawnX = Math.random() * Math.max(width, 320);
      let spawnY = spawnRandomPos
        ? Math.random() * Math.max(height, 320)
        : (season === 'summer' ? height + size * 2 : -size * 2);

      // In a winter storm, respawn along both top and left edges so crosswind stays dense
      if (!spawnRandomPos && season === 'winter') {
        if (Math.random() < 0.58) {
          spawnX = -size * 3;
          spawnY = Math.random() * Math.max(height, 320) * 0.88;
        } else {
          spawnX = Math.random() * Math.max(width, 320) * 0.9;
          spawnY = -size * 3;
        }
      }

      return {
        x: spawnX,
        y: spawnY,
        baseVx,
        baseVy,
        gustX: 0,
        gustY: 0,
        size,
        depth,
        isCrystal,
        isStreakFlake,
        crystalType,
        colorRgb,
        alpha: season === 'winter' ? (0.42 + depth * 0.54) : (0.48 + depth * 0.44),
        swayAmp: season === 'winter' ? (0.45 + Math.random() * 1.15) : (0.35 + Math.random() * 0.7),
        swaySpeed: season === 'winter' ? (0.025 + Math.random() * 0.032) : (0.012 + Math.random() * 0.018),
        swayPhase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * (season === 'winter' ? 0.055 : 0.036),
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.02 + Math.random() * 0.028
      };
    }

    function populateParticles(season) {
      const targetCount = getTargetParticleCount(season);
      particles = Array.from({ length: targetCount }, () => createParticle(season, true));
      const streakCount = season === 'winter' ? (width < 640 ? 3 : 6) : 0;
      windStreaks = Array.from({ length: streakCount }, () => createWindStreak(true));
    }

    function resize() {
      const dpr = Math.min(1.25, Number(window.devicePixelRatio || 1));
      width = Number(window.innerWidth || 1280);
      height = Number(window.innerHeight || 720);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      if (typeof ctx.setTransform === 'function') {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const targetCount = getTargetParticleCount(currentSeason);
      if (particles.length !== targetCount) {
        populateParticles(currentSeason);
      }
    }

    function drawWindStreak(s, stormFactor) {
      const endX = s.x + s.len * stormFactor;
      const endY = s.y + s.len * s.tilt * stormFactor;
      ctx.save();
      ctx.strokeStyle = `rgba(14, 165, 233, ${(s.alpha * Math.min(1.25, stormFactor)).toFixed(2)})`;
      ctx.lineWidth = s.thickness;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 255, 255, ${(s.alpha * 1.15).toFixed(2)})`;
      ctx.lineWidth = Math.max(0.7, s.thickness * 0.45);
      ctx.beginPath();
      ctx.moveTo(s.x + s.len * 0.2, s.y + s.len * s.tilt * 0.2);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.restore();
    }

    function drawSnowflake(p, velX, velY) {
      // Motion streak tail for rushing blizzard sleet & wind-whipped flakes
      if (p.isStreakFlake) {
        ctx.save();
        ctx.rotate(-p.rot);
        ctx.strokeStyle = `rgba(${p.colorRgb}, ${(p.alpha * 0.72).toFixed(2)})`;
        ctx.lineWidth = p.size * 0.72;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-velX * 2.1, -velY * 2.1);
        ctx.lineTo(0, 0);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, p.alpha + 0.1).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      if (p.isCrystal) {
        const twinkle = 0.8 + 0.2 * Math.sin(p.flipPhase * 1.8);
        const alpha = Math.min(1, p.alpha * twinkle);
        const r = p.size;
        const sprite = canBlitSprite ? getSnowSprite(p.crystalType, p.colorRgb, true) : null;
        if (sprite) {
          ctx.globalAlpha = alpha;
          ctx.drawImage(sprite, -r * 1.15, -r * 1.15, r * 2.3, r * 2.3);
          ctx.globalAlpha = 1;
          return;
        }

        // Fallback vector crystal path (used only when offscreen canvas drawImage isn't available)
        ctx.save();
        ctx.rotate(-p.rot);
        ctx.strokeStyle = `rgba(${p.colorRgb}, ${(alpha * 0.24).toFixed(2)})`;
        ctx.lineWidth = 0.95 + p.depth * 0.55;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-velX * 1.5, -velY * 1.5);
        ctx.lineTo(0, 0);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = `rgba(${p.colorRgb}, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.05 + p.depth * 0.6;
        ctx.lineCap = 'round';
        ctx.beginPath();

        if (p.crystalType === 0) {
          // Type A: Fern-like 6-branch dendrite with double symmetric barbs
          for (let b = 0; b < 6; b++) {
            const ang = (b * Math.PI) / 3;
            const cos = Math.cos(ang);
            const sin = Math.sin(ang);
            ctx.moveTo(0, 0);
            ctx.lineTo(cos * r, sin * r);

            [0.42, 0.7].forEach((frac, idx) => {
              const bLen = r * (idx === 0 ? 0.34 : 0.26);
              const sx = cos * (r * frac);
              const sy = sin * (r * frac);
              ctx.moveTo(sx, sy);
              ctx.lineTo(sx + Math.cos(ang + 0.68) * bLen, sy + Math.sin(ang + 0.68) * bLen);
              ctx.moveTo(sx, sy);
              ctx.lineTo(sx + Math.cos(ang - 0.68) * bLen, sy + Math.sin(ang - 0.68) * bLen);
            });
          }
        } else if (p.crystalType === 1) {
          // Type B: Delicate hexagonal star plate with inner hexagon + outer needles
          const hexR = r * 0.44;
          for (let b = 0; b < 6; b++) {
            const ang = (b * Math.PI) / 3;
            const nextAng = ((b + 1) * Math.PI) / 3;
            ctx.moveTo(Math.cos(ang) * hexR, Math.sin(ang) * hexR);
            ctx.lineTo(Math.cos(nextAng) * hexR, Math.sin(nextAng) * hexR);
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          }
        } else {
          // Type C: Feathered ice-crystal asterisk with crisp tip V-facets
          for (let b = 0; b < 6; b++) {
            const ang = (b * Math.PI) / 3;
            const cos = Math.cos(ang);
            const sin = Math.sin(ang);
            ctx.moveTo(0, 0);
            ctx.lineTo(cos * r, sin * r);
            const sx = cos * (r * 0.62);
            const sy = sin * (r * 0.62);
            const fLen = r * 0.34;
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + Math.cos(ang + 0.5) * fLen, sy + Math.sin(ang + 0.5) * fLen);
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + Math.cos(ang - 0.5) * fLen, sy + Math.sin(ang - 0.5) * fLen);
          }
        }
        ctx.stroke();

        // Crisp luminous white crystal core glint
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha + 0.2).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, 1.3 + p.depth * 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Soft radial-gradient fluffy bokeh snow puff (cached sprite for 0 per-frame gradient allocations!)
        const rad = p.size * 1.45;
        const sprite = canBlitSprite ? getSnowSprite(0, p.colorRgb, false) : null;
        if (sprite) {
          ctx.globalAlpha = p.alpha;
          ctx.drawImage(sprite, -rad, -rad, rad * 2, rad * 2);
          ctx.globalAlpha = 1;
          return;
        }
        if (typeof ctx.createRadialGradient === 'function') {
          const grad = ctx.createRadialGradient(0, 0, p.size * 0.12, 0, 0, rad);
          grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.98, p.alpha + 0.18).toFixed(2)})`);
          grad.addColorStop(0.45, `rgba(${p.colorRgb}, ${(p.alpha * 0.52).toFixed(2)})`);
          grad.addColorStop(1, `rgba(${p.colorRgb}, 0)`);
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = `rgba(${p.colorRgb}, ${(p.alpha * 0.52).toFixed(2)})`;
        }
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawSakuraPetal(p) {
      const s = p.size;
      const squash = 0.48 + 0.52 * Math.abs(Math.sin(p.flipPhase));
      ctx.scale(1, squash);
      ctx.fillStyle = `rgba(${p.colorRgb}, ${(p.alpha * 0.82).toFixed(2)})`;
      ctx.strokeStyle = `rgba(219, 39, 119, ${(p.alpha * 0.42).toFixed(2)})`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.05, s * 0.35, -s * 0.9, -s * 0.85, -s * 0.22, -s * 0.95);
      ctx.lineTo(0, -s * 0.62);
      ctx.lineTo(s * 0.22, -s * 0.95);
      ctx.bezierCurveTo(s * 0.9, -s * 0.85, s * 1.05, s * 0.35, 0, s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    function drawSummerMote(p) {
      const twinkle = 0.62 + 0.38 * Math.sin(p.flipPhase * 1.6);
      if (p.isCrystal) {
        // 4-point sunlit diamond sparkle
        const r = p.size * twinkle;
        ctx.fillStyle = `rgba(${p.colorRgb}, ${(p.alpha * 0.9).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.28, -r * 0.28);
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.28, r * 0.28);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.28, r * 0.28);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-r * 0.28, -r * 0.28);
        ctx.closePath();
        ctx.fill();
      } else {
        // Warm golden halo orb
        const haloR = p.size * (1.2 + 0.25 * twinkle);
        ctx.fillStyle = `rgba(${p.colorRgb}, ${(p.alpha * 0.24 * twinkle).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, haloR * 1.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${p.colorRgb}, ${(p.alpha * 0.68).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawAutumnLeaf(p) {
      const s = p.size;
      const squash = 0.55 + 0.45 * Math.abs(Math.sin(p.flipPhase));
      ctx.scale(1, squash);
      ctx.fillStyle = `rgba(${p.colorRgb}, ${(p.alpha * 0.84).toFixed(2)})`;
      ctx.strokeStyle = `rgba(124, 45, 18, ${(p.alpha * 0.5).toFixed(2)})`;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.85, -s * 0.4, s * 0.95, s * 0.45, 0, s * 0.82);
      ctx.bezierCurveTo(-s * 0.95, s * 0.45, -s * 0.85, -s * 0.4, 0, -s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny stem & midrib vein
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.65);
      ctx.lineTo(0, s * 1.15);
      ctx.stroke();
    }

    if (seasonBadge) {
      seasonBadge.addEventListener('click', () => {
        const curIdx = SEASON_ORDER.indexOf(currentSeason);
        currentSeason = SEASON_ORDER[(curIdx + 1) % SEASON_ORDER.length];
        syncSeasonBadge();
        populateParticles(currentSeason);
      });
    }

    const isFinePointer = typeof window.matchMedia === 'function'
      && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (isFinePointer) {
      window.addEventListener('pointermove', (e) => {
        pointerX = e.clientX;
        pointerY = e.clientY;
      }, { passive: true });
      document.addEventListener('mouseleave', () => {
        pointerX = -9999;
        pointerY = -9999;
      }, { passive: true });
    }

    function spawnTransitionBurst(tabId) {
      const cx = width * 0.5;
      const cy = height * 0.48;
      const addItem = (item) => { fxItems.push(item); };

      function spawnSyntaxFlare(glyphs, colors, count, originYFactor = 0.55) {
        const originY = height * originYFactor;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
          const spd = 1.6 + Math.random() * 2.2;
          addItem({
            kind: 'glyph',
            text: glyphs[i % glyphs.length],
            x: cx + (Math.random() - 0.5) * Math.min(280, width * 0.36),
            y: originY + (Math.random() - 0.5) * 110,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.35,
            size: 10 + Math.random() * 3,
            color: colors[i % colors.length],
            maxAlpha: 0.42,
            life: 0,
            maxLife: 46 + Math.random() * 16
          });
        }
      }

      // Give live weather particles a dramatic swirl gust on every page transition!
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - cx;
        const dy = p.y - cy;
        const d = Math.max(24, Math.hypot(dx, dy));
        p.gustX += (dx / d) * (1.8 + p.depth * 1.4);
        p.gustY += (dy / d) * (0.9 + p.depth * 0.8);
      }

      if (tabId === 'tab-home') {
        addItem({ kind: 'ring', x: cx, y: cy, r: 16, maxR: Math.max(width, height) * 0.48, color: '56, 189, 248', life: 0, maxLife: 44, lw: 3 });
        for (let i = 0; i < 20; i++) {
          const ang = (i / 20) * Math.PI * 2 + Math.random() * 0.2;
          const spd = 3.5 + Math.random() * 5.2;
          addItem({ kind: 'diamond', x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, size: 5 + Math.random() * 5, color: i % 2 === 0 ? '2, 132, 199' : '99, 102, 241', life: 0, maxLife: 38 + Math.random() * 14, rot: ang });
        }
      } else if (tabId === 'tab-about') {
        for (let i = 0; i < 22; i++) {
          addItem({ kind: 'diamond', x: Math.random() * width * 0.35, y: Math.random() * height, vx: 7 + Math.random() * 7, vy: (Math.random() - 0.5) * 3.5, size: 5 + Math.random() * 6, color: i % 2 === 0 ? '245, 158, 11' : '217, 119, 6', life: 0, maxLife: 36 + Math.random() * 18, rot: Math.random() * Math.PI });
        }
      } else if (tabId === 'tab-skills') {
        spawnSyntaxFlare(
          ['{ }', '< >', '01', '//', '=>', '[]', '++', '&&'],
          ['2, 132, 199', '99, 102, 241'],
          14,
          0.42
        );
      } else if (tabId === 'tab-codeforces') {
        const cfColors = ['250, 204, 21', '14, 165, 233', '239, 68, 68'];
        cfColors.forEach((col, idx) => {
          addItem({ kind: 'bar', x: width * (0.34 + idx * 0.16), y: height, w: Math.max(24, width * 0.06), h: height * (0.55 + idx * 0.1), color: col, life: 0, maxLife: 36 + idx * 4 });
        });
        for (let i = 0; i < 14; i++) {
          const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.4;
          const spd = 4.2 + Math.random() * 5.2;
          addItem({ kind: 'diamond', x: cx + (Math.random() - 0.5) * 200, y: height * 0.72, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, size: 4.5 + Math.random() * 4, color: cfColors[i % 3], life: 0, maxLife: 36 + Math.random() * 14, rot: 0 });
        }
        spawnSyntaxFlare(
          ['O(n log n)', 'cin >>', 'dp[i]', 'dfs()', 'mod', 'll', 'vector', 'AC'],
          ['2, 132, 199', '139, 92, 246', '234, 179, 8'],
          12,
          0.48
        );
      } else if (tabId === 'tab-leetcode') {
        addItem({ kind: 'ring', x: cx, y: cy, r: 12, maxR: Math.max(width, height) * 0.42, color: '245, 158, 11', life: 0, maxLife: 40, lw: 3.5 });
        addItem({ kind: 'ring', x: cx, y: cy, r: 4, maxR: Math.max(width, height) * 0.28, color: '234, 88, 12', life: 0, maxLife: 32, lw: 2.5 });
        for (let i = 0; i < 14; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 3 + Math.random() * 4.8;
          addItem({ kind: 'diamond', x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.5, size: 4 + Math.random() * 4.5, color: i % 2 === 0 ? '245, 158, 11' : '234, 88, 12', life: 0, maxLife: 36 + Math.random() * 16, rot: ang });
        }
        spawnSyntaxFlare(
          ['O(n)', 'map', 'bfs()', 'return', 'tree', 'heap', 'null', '=>'],
          ['245, 158, 11', '234, 88, 12'],
          12,
          0.46
        );
      } else if (tabId === 'tab-kaggle') {
        addItem({ kind: 'wave', y: cy, amp: 46, color: '13, 148, 136', life: 0, maxLife: 44 });
        for (let i = 0; i < 14; i++) {
          addItem({ kind: 'orb', x: (i / 14) * width, y: cy + Math.sin(i * 0.6) * 55, vx: 3.0 + Math.random() * 2.8, vy: (Math.random() - 0.5) * 3.2, size: 3.8 + Math.random() * 4, color: i % 2 === 0 ? '13, 148, 136' : '6, 182, 212', life: 0, maxLife: 38 + Math.random() * 14 });
        }
        spawnSyntaxFlare(
          ['df.fit', 'np.dot', 'MAE', 'XGB', 'ROC', 'eda()', 'y_hat', 'pd'],
          ['13, 148, 136', '6, 182, 212'],
          12,
          0.46
        );
      } else if (tabId === 'tab-projects') {
        [0.18, 0.34, 0.5].forEach((scale, idx) => {
          addItem({ kind: 'ring', x: cx, y: cy, r: 8, maxR: Math.max(width, height) * scale, color: idx % 2 === 0 ? '99, 102, 241' : '14, 165, 233', life: 0, maxLife: 36 + idx * 8, lw: 2.6 });
        });
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const spd = 4 + Math.random() * 4;
          addItem({ kind: 'orb', x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, size: 4 + Math.random() * 3.5, color: '139, 92, 246', life: 0, maxLife: 38 });
        }
      } else if (tabId === 'tab-contact') {
        addItem({ kind: 'ring', x: cx, y: cy, r: 16, maxR: Math.max(width, height) * 0.44, color: '225, 29, 72', life: 0, maxLife: 44, lw: 3 });
        for (let i = 0; i < 22; i++) {
          const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.4;
          const spd = 2.6 + Math.random() * 4.8;
          addItem({ kind: 'diamond', x: cx + (Math.random() - 0.5) * 160, y: cy + 40, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.2, size: 5 + Math.random() * 5, color: i % 2 === 0 ? '225, 29, 72' : '244, 114, 182', life: 0, maxLife: 44 + Math.random() * 16, rot: Math.random() });
        }
      }
    }

    function drawFxItems() {
      for (let i = fxItems.length - 1; i >= 0; i--) {
        const it = fxItems[i];
        it.life++;
        const t = it.life / it.maxLife;
        if (t >= 1) {
          fxItems.splice(i, 1);
          continue;
        }
        const alpha = (1 - t) * (1 - t);
        ctx.save();
        if (it.kind === 'ring') {
          const curR = it.r + (it.maxR - it.r) * (1 - Math.pow(1 - t, 3));
          ctx.strokeStyle = `rgba(${it.color}, ${(alpha * 0.78).toFixed(2)})`;
          ctx.lineWidth = Math.max(0.8, it.lw * (1 - t * 0.6));
          ctx.beginPath();
          ctx.arc(it.x, it.y, curR, 0, Math.PI * 2);
          ctx.stroke();
        } else if (it.kind === 'diamond') {
          it.x += it.vx;
          it.y += it.vy;
          it.vx *= 0.96;
          it.vy *= 0.96;
          ctx.translate(it.x, it.y);
          ctx.rotate(it.rot + t * 2.2);
          const s = it.size * (1 - t * 0.35);
          ctx.fillStyle = `rgba(${it.color}, ${(alpha * 0.88).toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.38, -s * 0.38);
          ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.38, s * 0.38);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.38, s * 0.38);
          ctx.lineTo(-s, 0);
          ctx.lineTo(-s * 0.38, -s * 0.38);
          ctx.closePath();
          ctx.fill();
        } else if (it.kind === 'glyph' && typeof ctx.fillText === 'function') {
          it.x += it.vx;
          it.y += it.vy;
          it.vx *= 0.95;
          it.vy *= 0.95;
          const glyphAlpha = alpha * (typeof it.maxAlpha === 'number' ? it.maxAlpha : 0.42);
          ctx.font = `600 ${Math.round(it.size)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = `rgba(${it.color}, ${glyphAlpha.toFixed(2)})`;
          ctx.fillText(it.text, it.x, it.y);
        } else if (it.kind === 'bar' && typeof ctx.fillRect === 'function') {
          const rise = Math.sin(t * Math.PI);
          const bh = it.h * rise;
          ctx.fillStyle = `rgba(${it.color}, ${(alpha * 0.32).toFixed(2)})`;
          ctx.fillRect(it.x, it.y - bh, it.w, bh);
        } else if (it.kind === 'wave') {
          ctx.strokeStyle = `rgba(${it.color}, ${(alpha * 0.72).toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let x = 0; x <= width; x += 28) {
            const wy = it.y + Math.sin(x * 0.015 + t * 8) * it.amp * (1 - t * 0.4);
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        } else if (it.kind === 'orb') {
          it.x += it.vx;
          it.y += it.vy;
          it.vx *= 0.95;
          it.vy *= 0.95;
          ctx.fillStyle = `rgba(${it.color}, ${(alpha * 0.85).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(it.x, it.y, it.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    triggerPageTransitionFx = (tabId) => {
      if (prefersReducedMotion) return;
      spawnTransitionBurst(tabId);
      if (transitionOverlayEl) {
        if (fxOverlayTimer !== null) {
          clearTimeout(fxOverlayTimer);
          fxOverlayTimer = null;
        }
        transitionOverlayEl.classList.remove('is-playing');
        transitionOverlayEl.setAttribute('data-fx', tabId);
        if (typeof transitionOverlayEl.offsetWidth === 'number') void transitionOverlayEl.offsetWidth;
        transitionOverlayEl.classList.add('is-playing');
        fxOverlayTimer = setTimeout(() => {
          fxOverlayTimer = null;
          transitionOverlayEl.classList.remove('is-playing');
        }, 780);
      }
    };

    function step() {
      rafId = null;
      if (document.hidden) return;
      frameTime++;

      ctx.clearRect(0, 0, width, height);

      // Smoothly swirling cinematic winter storm wind (natural gusts + gentle curl)
      const isWinter = currentSeason === 'winter';
      const gustWave = 0.5 + 0.38 * Math.sin(frameTime * 0.013) + 0.24 * Math.sin(frameTime * 0.031 + 1.1);
      const stormFactor = isWinter ? (0.68 + Math.max(0, gustWave) * 0.55) : 1;
      const stormWind = isWinter ? (1.2 + Math.max(0, gustWave) * 3.1) : 0;

      if (isWinter && windStreaks.length > 0) {
        for (let w = 0; w < windStreaks.length; w++) {
          const s = windStreaks[w];
          s.x += s.speed * stormFactor;
          s.y += s.speed * s.tilt * stormFactor;
          if (s.x > width + s.len || s.y > height + s.len) {
            windStreaks[w] = createWindStreak(false);
            continue;
          }
          drawWindStreak(s, stormFactor);
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const sway = Math.sin(frameTime * p.swaySpeed + p.swayPhase) * p.swayAmp;

        // Gentle cursor wind deflection (pushes smoothly aside — never clumps!)
        if (isFinePointer && pointerX > -500) {
          const dx = p.x - pointerX;
          const dy = p.y - pointerY;
          const d = Math.hypot(dx, dy);
          if (d > 1 && d < 145) {
            const push = (1 - d / 145) * (isWinter ? 0.28 : 0.16);
            p.gustX += (dx / d) * push;
            p.gustY += (dy / d) * push * 0.6;
          }
        }

        // Smooth air drag decay on gust velocity
        p.gustX *= 0.93;
        p.gustY *= 0.93;

        const velX = p.baseVx + sway + p.gustX + (stormWind * (0.42 + p.depth * 1.15));
        const velY = p.baseVy * (isWinter ? (0.85 + Math.max(0, gustWave) * 0.28) : 1) + p.gustY;

        p.x += velX;
        p.y += velY;
        p.rot += p.rotSpeed + (isWinter ? velX * 0.008 : p.gustX * 0.015);
        p.flipPhase += p.flipSpeed;

        // Graceful wrap-around keeping full-viewport coverage
        const pad = p.size * 3.5;
        if (isWinter) {
          if (p.x > width + pad || p.y > height + pad) {
            particles[i] = createParticle(currentSeason, false);
            continue;
          }
          if (p.x < -pad) p.x = width + pad;
        } else {
          if (p.x < -pad) p.x = width + pad;
          else if (p.x > width + pad) p.x = -pad;

          if (currentSeason === 'summer') {
            if (p.y < -pad) {
              particles[i] = createParticle(currentSeason, false);
              continue;
            }
          } else if (p.y > height + pad) {
            particles[i] = createParticle(currentSeason, false);
            continue;
          }
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (currentSeason === 'winter') {
          drawSnowflake(p, velX, velY);
        } else if (currentSeason === 'spring') {
          drawSakuraPetal(p);
        } else if (currentSeason === 'summer') {
          drawSummerMote(p);
        } else {
          drawAutumnLeaf(p);
        }
        ctx.restore();
      }

      if (fxItems.length > 0) {
        drawFxItems();
      }

      rafId = requestAnimationFrame(step);
    }

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && rafId === null) {
        rafId = requestAnimationFrame(step);
      }
    });
    rafId = requestAnimationFrame(step);
  }

  setupCardPointerEffects();
  setupClickRipples();
  setupMagneticButtons();
  initSeasonalCanvas();
  if (canAnimateFrame) {
    requestAnimationFrame(updateAllSlidingPills);
  } else {
    updateAllSlidingPills();
  }

  /**
   * Preloaded exact submission activity dates for Rohit_Adhikari (241 active days)
   * Ensures instant loading even before the Codeforces API network call finishes
   */
  const CF_PRELOADED_DATES = {"2026-11-15": 3, "2026-11-13": 2, "2026-11-12": 5, "2026-11-02": 6, "2026-11-01": 1, "2026-10-31": 8, "2026-10-27": 1, "2026-10-26": 1, "2026-10-17": 1, "2026-10-11": 1, "2026-10-09": 2, "2026-09-25": 3, "2026-09-22": 2, "2026-09-20": 15, "2026-09-19": 10, "2026-09-18": 1, "2026-09-17": 3, "2026-09-16": 1, "2026-09-15": 6, "2026-09-14": 1, "2026-09-13": 2, "2026-09-12": 2, "2026-09-11": 12, "2026-09-10": 1, "2026-09-09": 3, "2026-09-08": 13, "2026-09-07": 4, "2026-09-06": 4, "2026-09-05": 8, "2026-09-04": 10, "2026-09-03": 5, "2026-09-02": 8, "2026-09-01": 4, "2026-08-31": 2, "2026-08-30": 2, "2026-08-29": 3, "2026-08-28": 7, "2026-08-27": 1, "2026-08-26": 1, "2026-08-25": 2, "2026-08-24": 4, "2026-08-23": 1, "2026-08-22": 7, "2026-08-21": 3, "2026-08-20": 9, "2026-08-19": 1, "2026-08-18": 2, "2026-08-17": 1, "2026-08-16": 4, "2026-08-15": 6, "2026-08-14": 5, "2026-08-13": 9, "2026-08-12": 10, "2026-08-11": 1, "2026-08-10": 7, "2026-08-09": 8, "2026-08-08": 9, "2026-08-07": 5, "2026-08-06": 8, "2026-08-05": 6, "2026-08-04": 2, "2026-08-03": 10, "2026-08-02": 23, "2026-08-01": 8, "2026-07-31": 9, "2026-07-30": 3, "2026-07-29": 9, "2026-07-28": 6, "2026-07-27": 3, "2026-07-26": 2, "2026-07-25": 1, "2026-07-24": 1, "2026-07-23": 1, "2026-07-22": 5, "2026-07-21": 1, "2026-07-20": 2, "2026-07-19": 1, "2026-07-18": 5, "2026-07-17": 7, "2026-07-16": 1, "2026-07-15": 1, "2026-07-14": 5, "2026-07-13": 14, "2026-07-12": 4, "2026-07-11": 1, "2026-07-10": 2, "2026-07-09": 6, "2026-07-08": 2, "2026-07-07": 1, "2026-07-06": 4, "2026-07-05": 1, "2026-07-02": 1, "2026-06-30": 2, "2026-06-29": 1, "2026-06-28": 1, "2026-06-27": 1, "2026-06-26": 1, "2026-06-25": 1, "2026-06-24": 1, "2026-06-22": 1, "2026-06-21": 4, "2026-06-20": 2, "2026-06-19": 1, "2026-06-18": 1, "2026-06-17": 1, "2026-06-16": 2, "2026-06-15": 1, "2026-06-14": 2, "2026-06-13": 1, "2026-06-12": 1, "2026-06-11": 1, "2026-06-10": 1, "2026-06-09": 4, "2026-06-08": 1, "2026-06-07": 4, "2026-06-06": 1, "2026-06-05": 1, "2026-06-04": 1, "2026-06-03": 1, "2026-06-02": 1, "2026-06-01": 1, "2026-05-30": 2, "2026-05-29": 1, "2026-05-28": 2, "2026-05-27": 1, "2026-05-26": 1, "2026-05-25": 1, "2026-05-24": 1, "2026-05-23": 1, "2026-05-22": 2, "2026-05-21": 2, "2026-05-20": 3, "2026-05-19": 3, "2026-05-17": 2, "2026-05-16": 3, "2026-05-15": 2, "2026-05-14": 1, "2026-05-13": 5, "2026-05-12": 1, "2026-05-11": 1, "2026-05-10": 1, "2026-05-09": 5, "2026-05-08": 4, "2026-05-07": 1, "2026-05-06": 1, "2026-05-05": 5, "2026-05-04": 1, "2026-05-03": 1, "2026-05-02": 2, "2026-05-01": 1, "2026-04-30": 1, "2026-04-29": 2, "2026-04-28": 3, "2026-04-27": 2, "2026-04-26": 1, "2026-04-25": 1, "2026-04-23": 1, "2026-04-22": 2, "2026-04-21": 2, "2026-04-20": 1, "2026-04-19": 2, "2026-04-18": 1, "2026-04-17": 5, "2026-04-16": 1, "2026-04-15": 1, "2026-04-14": 1, "2026-04-13": 1, "2026-04-12": 2, "2026-04-11": 3, "2026-04-10": 2, "2026-04-09": 1, "2026-04-08": 2, "2026-04-07": 2, "2026-04-06": 1, "2026-04-05": 3, "2026-04-04": 13, "2026-04-03": 4, "2026-04-02": 2, "2026-04-01": 3, "2026-03-31": 3, "2026-03-30": 2, "2026-03-29": 9, "2026-03-28": 2, "2026-03-27": 1, "2026-03-26": 5, "2026-03-25": 1, "2026-03-24": 1, "2026-03-23": 2, "2026-03-22": 4, "2026-03-21": 3, "2026-03-20": 1, "2026-03-19": 10, "2026-03-18": 5, "2026-03-17": 1, "2026-03-16": 8, "2026-03-15": 2, "2026-03-14": 3, "2026-03-13": 4, "2026-03-12": 8, "2026-03-11": 1, "2026-03-10": 4, "2026-03-09": 4, "2026-03-08": 12, "2026-03-07": 5, "2026-03-06": 12, "2026-03-05": 1, "2026-03-04": 6, "2026-03-03": 8, "2026-03-02": 9, "2026-03-01": 23, "2026-02-28": 17, "2026-02-27": 14, "2026-02-26": 11, "2026-02-25": 8, "2026-02-24": 4, "2026-02-23": 9, "2026-02-22": 2, "2026-02-21": 15, "2026-02-20": 1, "2026-02-19": 9, "2026-02-18": 5, "2026-02-17": 1, "2026-02-16": 3, "2026-02-15": 14, "2026-02-14": 9, "2026-02-13": 1, "2026-02-12": 1, "2026-02-11": 8, "2026-02-10": 2, "2026-02-09": 4, "2026-02-08": 1, "2026-02-07": 3, "2026-02-06": 16, "2026-02-05": 8, "2026-02-04": 7, "2026-02-03": 2, "2025-11-20": 13, "2025-10-26": 1, "2025-10-21": 2, "2025-10-16": 4, "2025-10-12": 3};

  function parseLocalIsoDate(dateInput) {
    if (dateInput instanceof Date) {
      return Number.isNaN(dateInput.getTime())
        ? null
        : new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate());
    }
    if (typeof dateInput !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInput.trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const parsed = new Date(year, month - 1, day);
    if (
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return null;
    }
    return parsed;
  }

  /**
   * Codeforces Submission Activity Heatmap Generator
   * Generates 52 columns (weeks) x 7 rows (days) representing 364 days of coding activity
   * Uses local date parsing to avoid UTC timezone off-by-one shifts
   */
  function buildSubmissionHeatmap(dateMap, referenceDate = null) {
    const heatmapContainer = document.getElementById('cf-heatmap');
    if (!heatmapContainer) return;

    heatmapContainer.replaceChildren();

    const safeMap = dateMap && typeof dateMap === 'object' ? dateMap : Object.create(null);

    // Determine reference date in local time: explicit referenceDate -> latest valid ISO date key -> today
    let today = parseLocalIsoDate(referenceDate);
    if (!today) {
      const validDates = Object.keys(safeMap)
        .filter(key => parseLocalIsoDate(key) !== null)
        .sort();
      if (validDates.length > 0) {
        today = parseLocalIsoDate(validDates[validDates.length - 1]);
      }
    }
    if (!today) {
      const now = new Date();
      today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }

    const totalWeeks = 52;
    const daysPerWeek = 7;
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let w = 0; w < totalWeeks; w++) {
      const col = document.createElement('div');
      col.className = prefersReducedMotion ? 'heat-col' : 'heat-col wave-in';
      if (col.style && typeof col.style.setProperty === 'function') {
        col.style.setProperty('--col-idx', String(w));
      }

      for (let d = 0; d < daysPerWeek; d++) {
        const cell = document.createElement('div');
        
        // Compute date for this cell (going back from reference date)
        const daysAgo = (totalWeeks - 1 - w) * 7 + (6 - d);
        const cellDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo);

        const y = cellDate.getFullYear();
        const m = String(cellDate.getMonth() + 1).padStart(2, '0');
        const dayNum = String(cellDate.getDate()).padStart(2, '0');
        const isoDateKey = `${y}-${m}-${dayNum}`;

        const readableDate = `${dayNames[cellDate.getDay()]}, ${monthNames[cellDate.getMonth()]} ${cellDate.getDate()}, ${cellDate.getFullYear()}`;

        // Look up actual count safely without matching prototype properties
        const rawCount = Object.prototype.hasOwnProperty.call(safeMap, isoDateKey)
          ? Number(safeMap[isoDateKey])
          : 0;
        const count = Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 0;
        let lvl = 0;

        if (count >= 9) {
          lvl = 4; // High contest/practice intensity (9+ submissions)
        } else if (count >= 6) {
          lvl = 3; // 6-8 submissions
        } else if (count >= 3) {
          lvl = 2; // 3-5 submissions
        } else if (count >= 1) {
          lvl = 1; // 1-2 submissions
        } else {
          lvl = 0; // rest day
        }

        cell.className = `heat-cell lvl-${lvl}`;
        cell.setAttribute('data-date', isoDateKey);
        cell.setAttribute('data-count', count);
        cell.setAttribute(
          'title',
          count > 0
            ? `${count} submission${count > 1 ? 's' : ''} on ${readableDate} (click to view)`
            : `No submissions on ${readableDate}`
        );
        if (count > 0) {
          cell.addEventListener('click', () => {
            openCalendarModalOnDate(isoDateKey, cell);
          });
        }

        col.appendChild(cell);
      }

      heatmapContainer.appendChild(col);
    }
  }

  // Render initial heatmap immediately using preloaded verified dates
  // Uses latest date in preloaded data as reference (2026-11-15)
  buildSubmissionHeatmap(CF_PRELOADED_DATES, '2026-11-15');

  /**
   * Group Codeforces language strings into clean display buckets and render bar/list
   */
  function categorizeLanguage(lang) {
    const normalized = String(lang || '').toLowerCase();
    if (normalized.includes('c++') || normalized.includes('g++') || normalized.includes('clang++')) {
      return { key: 'cpp', label: 'C++' };
    }
    if ((normalized.includes('gnu c') || normalized.startsWith('clang') || normalized === 'c') && !normalized.includes('c#')) {
      return { key: 'c', label: 'GNU C11' };
    }
    if (normalized.includes('java') && !normalized.includes('javascript')) {
      return { key: 'java', label: 'Java 21' };
    }
    if (normalized.includes('python') || normalized.includes('pypy')) {
      return { key: 'python', label: 'PyPy 3 / Python' };
    }
    return { key: 'other', label: 'Other Languages' };
  }

  const CF_LANGUAGE_LABELS = {
    cpp: 'C++',
    c: 'GNU C11',
    java: 'Java 21',
    python: 'PyPy 3 / Python',
    other: 'Other Languages'
  };

  const CF_TOPIC_BUCKETS = [
    { key: 'graphs', label: 'Graphs & Trees (BFS, DFS, Dijkstra)', tags: ['graphs', 'trees', 'dfs and similar', 'shortest paths', 'dsu'] },
    { key: 'dp', label: 'Dynamic Programming & Memoization', tags: ['dp'] },
    { key: 'number-theory', label: 'Number Theory & Combinatorics', tags: ['number theory', 'combinatorics'] },
    { key: 'greedy', label: 'Greedy Algorithms & Constructive', tags: ['greedy', 'constructive algorithms'] },
    { key: 'binary-search', label: 'Binary Search & Two Pointers', tags: ['binary search', 'two pointers'] }
  ];

  function matchesTopicBucket(problem, topicKey) {
    if (!topicKey || topicKey === 'all') return true;
    const bucket = CF_TOPIC_BUCKETS.find(b => b.key === topicKey);
    if (!bucket || !problem || !Array.isArray(problem.tags)) return false;
    return problem.tags.some(tag => bucket.tags.includes(String(tag).toLowerCase()));
  }

  function renderCodeforcesTopics(problems) {
    const container = document.getElementById('cf-topic-bars');
    if (!container || !Array.isArray(problems) || problems.length === 0) return;

    const counts = CF_TOPIC_BUCKETS.map(bucket => ({
      ...bucket,
      count: problems.filter(p => matchesTopicBucket(p, bucket.key)).length
    }));
    const maxCount = Math.max(1, ...counts.map(item => item.count));

    container.replaceChildren();
    counts.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-row topic-row-clickable';
      btn.setAttribute('data-topic-key', item.key);
      btn.setAttribute('title', `Click to view ${item.count} solved ${item.label} problem${item.count === 1 ? '' : 's'}`);

      const meta = document.createElement('span');
      meta.className = 'topic-meta';

      const labelEl = document.createElement('span');
      labelEl.textContent = item.label;

      const countEl = document.createElement('strong');
      countEl.textContent = `${item.count} Solved`;

      meta.appendChild(labelEl);
      meta.appendChild(countEl);

      const track = document.createElement('span');
      track.className = 'bar-track';

      const fill = document.createElement('span');
      const pct = item.count > 0 ? Math.max(6, Math.round((item.count / maxCount) * 90)) : 0;
      fill.className = prefersReducedMotion ? 'bar-fill' : 'bar-fill bar-animate-in';
      fill.style.width = `${pct}%`;
      if (fill.style && typeof fill.style.setProperty === 'function') {
        fill.style.setProperty('--bar-idx', String(idx));
      }

      track.appendChild(fill);
      btn.appendChild(meta);
      btn.appendChild(track);
      btn.addEventListener('click', () => {
        openProblemsForTopic(item.key, btn);
      });

      container.appendChild(btn);
    });
  }

  function renderCodeforcesLanguages(langMap, totalSubmissions) {
    const barContainer = document.getElementById('cf-lang-bar-container');
    const listContainer = document.getElementById('cf-lang-list');
    if (!barContainer || !listContainer || totalSubmissions <= 0) return;

    const grouped = Object.create(null);
    Object.entries(langMap).forEach(([rawLang, count]) => {
      const numericCount = Number(count);
      if (!Number.isFinite(numericCount) || numericCount <= 0) return;
      const cat = categorizeLanguage(rawLang);
      if (!grouped[cat.key]) {
        grouped[cat.key] = { key: cat.key, label: cat.label, count: 0 };
      }
      grouped[cat.key].count += numericCount;
    });

    const entries = Object.values(grouped)
      .filter(item => item.count > 0)
      .sort((a, b) => b.count - a.count);

    if (entries.length === 0) return;

    barContainer.replaceChildren();
    listContainer.replaceChildren();

    entries.forEach((item, idx) => {
      const pct = ((item.count / totalSubmissions) * 100).toFixed(1);
      const summary = `${pct}% (${item.count} submission${item.count === 1 ? '' : 's'})`;

      const barFill = document.createElement('div');
      barFill.className = prefersReducedMotion ? `lang-bar-fill ${item.key}` : `lang-bar-fill ${item.key} bar-animate-in`;
      barFill.setAttribute('data-lang-key', item.key);
      barFill.setAttribute('role', 'button');
      barFill.setAttribute('tabindex', '0');
      barFill.setAttribute('aria-label', `View ${item.label} submissions`);
      barFill.style.width = `${pct}%`;
      if (barFill.style && typeof barFill.style.setProperty === 'function') {
        barFill.style.setProperty('--bar-idx', String(idx));
      }
      barFill.title = `${item.label}: ${summary} — click to view`;
      barFill.addEventListener('click', () => {
        openSubmissionsForLanguage(item.key, barFill);
      });
      barFill.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openSubmissionsForLanguage(item.key, barFill);
        }
      });
      barContainer.appendChild(barFill);

      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'lang-item lang-item-clickable';
      row.setAttribute('data-lang-key', item.key);
      row.setAttribute('title', `Click to view ${item.count} ${item.label} submission${item.count === 1 ? '' : 's'}`);

      const info = document.createElement('span');
      info.className = 'lang-info';

      const dot = document.createElement('span');
      dot.className = `lang-dot ${item.key}`;

      const nameEl = document.createElement('strong');
      nameEl.textContent = item.label;

      info.appendChild(dot);
      info.appendChild(nameEl);

      const pctEl = document.createElement('span');
      pctEl.className = 'lang-percent';
      pctEl.textContent = summary;

      row.appendChild(info);
      row.appendChild(pctEl);
      row.addEventListener('click', () => {
        openSubmissionsForLanguage(item.key, row);
      });
      listContainer.appendChild(row);
    });
  }

  const CF_RANK_TIERS = [
    { min: 3000, cls: 'rank-legendary-grandmaster', hex: '#b91c1c' },
    { min: 2600, cls: 'rank-international-grandmaster', hex: '#b91c1c' },
    { min: 2400, cls: 'rank-grandmaster', hex: '#b91c1c' },
    { min: 2300, cls: 'rank-international-master', hex: '#c2410c' },
    { min: 2100, cls: 'rank-master', hex: '#c2410c' },
    { min: 1900, cls: 'rank-candidate-master', hex: '#7e22ce' },
    { min: 1600, cls: 'rank-expert', hex: '#1d4ed8' },
    { min: 1400, cls: 'rank-specialist', hex: '#0e7490' },
    { min: 1200, cls: 'rank-pupil', hex: '#15803d' },
    { min: -Infinity, cls: 'rank-newbie', hex: '#64748b' }
  ];

  function getCodeforcesRankTier(rating) {
    const r = Number(rating);
    if (!Number.isFinite(r)) return CF_RANK_TIERS[CF_RANK_TIERS.length - 1];
    return CF_RANK_TIERS.find(t => r >= t.min) || CF_RANK_TIERS[CF_RANK_TIERS.length - 1];
  }

  /**
   * Map a numeric Codeforces rating to its official rank color class
   */
  function getCodeforcesRankClass(rating) {
    return getCodeforcesRankTier(rating).cls;
  }

  const CF_HANDLE = 'Rohit_Adhikari';
  // Private group/mashup solves omitted from Codeforces' public user.status API (503 profile - 499 public)
  const CF_PRIVATE_SOLVED_OFFSET = 4;
  const CF_SOLVED_CACHE_KEY = 'cf_solved_count_' + CF_HANDLE;

  function updateCodeforcesSolvedCount(totalSolved) {
    if (!Number.isInteger(totalSolved) || totalSolved <= 0) return;

    const cfStatSolvedEl = document.getElementById('cf-stat-solved');
    if (cfStatSolvedEl) {
      cfStatSolvedEl.textContent = String(totalSolved);
    }

    document.querySelectorAll('.cf-solved-count-value').forEach(el => {
      el.textContent = String(totalSolved);
    });

    if (typeof document.querySelector === 'function') {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        const content = metaDesc.getAttribute('content') || '';
        if (content.includes('Codeforces solves')) {
          metaDesc.setAttribute('content', content.replace(/\d+\+\s*Codeforces solves/, `${totalSolved}+ Codeforces solves`));
        }
      }
    }
  }

  // Hydrate immediately from last synced count (never below static fallback)
  try {
    const cachedCount = Number(window.localStorage && window.localStorage.getItem(CF_SOLVED_CACHE_KEY));
    const initialEl = document.getElementById('cf-stat-solved');
    const htmlFallback = initialEl ? Number(initialEl.textContent) : 0;
    if (Number.isInteger(cachedCount) && cachedCount > 0 && cachedCount >= htmlFallback) {
      updateCodeforcesSolvedCount(cachedCount);
    }
  } catch {
    // Ignore storage access errors when browser storage is restricted
  }

  function sanitizeCodeforcesAvatarUrl(rawUrl) {
    if (typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    let candidate = trimmed;
    if (candidate.startsWith('//')) {
      candidate = `https:${candidate}`;
    } else if (candidate.startsWith('http://')) {
      candidate = `https://${candidate.slice(7)}`;
    }
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'https:') return null;
      const host = parsed.hostname.toLowerCase();
      const allowedHost =
        host === 'codeforces.org' ||
        host.endsWith('.codeforces.org') ||
        host === 'codeforces.com' ||
        host.endsWith('.codeforces.com');
      return allowedHost ? parsed.href : null;
    } catch {
      return null;
    }
  }

  function bindAvatarFallback(img) {
    if (!img) return;
    const fallback = img.nextElementSibling;
    const showFallback = () => {
      img.style.display = 'none';
      if (fallback) fallback.style.display = 'flex';
    };
    const showImage = () => {
      img.style.display = 'block';
      if (fallback) fallback.style.display = 'none';
    };
    img.addEventListener('error', showFallback);
    img.addEventListener('load', showImage);
    if (img.complete) {
      if (img.naturalWidth === 0) {
        showFallback();
      } else {
        showImage();
      }
    }
  }

  document.querySelectorAll('.cf-avatar-img').forEach(bindAvatarFallback);

  let solvedProblemsList = [];
  let allSubmissionsList = [];
  let submissionsByDate = new Map();
  let cfLiveDateMap = null;
  let cfActiveDaysTotal = 0;
  let contestHistoryList = [];
  let cfStatusSyncState = 'idle'; // 'idle' | 'loading' | 'loaded' | 'error'
  let cfRatingSyncState = 'idle'; // 'idle' | 'loading' | 'loaded' | 'error'
  let cfInfoLoaded = false;
  let cfSyncInFlight = null;
  const SUBMISSION_PAGE_SIZE = 150;
  let submissionRenderLimit = SUBMISSION_PAGE_SIZE;
  let submissionLanguageFilter = 'all';
  let problemTopicFilter = 'all';
  let calendarViewYear = 2026;
  let calendarViewMonth = 10; // 0-indexed (10 = November)
  let calendarSelectedDate = '2026-11-15';
  let calendarVerdictFilter = 'all';

  function getCodeforcesProblemCode(problem) {
    if (!problem) return '';
    const cid = Number(problem.contestId);
    const idx = typeof problem.index === 'string' ? problem.index.trim() : '';
    if (Number.isInteger(cid) && cid > 0) {
      return cid >= 100000 ? `Gym ${cid}${idx}` : `${cid}${idx}`;
    }
    const prefix = typeof problem.problemsetName === 'string' && problem.problemsetName.trim()
      ? problem.problemsetName.trim()
      : 'CF';
    return `${prefix} ${idx}`.trim();
  }

  function getCodeforcesContestUrl(contest) {
    if (!contest || typeof contest !== 'object') return 'https://codeforces.com/contests';
    const cid = Number(contest.contestId);
    if (Number.isInteger(cid) && cid > 0) {
      const section = cid >= 100000 ? 'gym' : 'contest';
      return `https://codeforces.com/${section}/${cid}`;
    }
    return 'https://codeforces.com/contests';
  }

  function getCodeforcesProblemUrl(problem) {
    if (!problem) return 'https://codeforces.com/problemset';
    const idx = typeof problem.index === 'string' ? problem.index.trim() : '';
    if (problem.problemsetName === 'acmsguru' && idx) {
      return `https://codeforces.com/problemsets/acmsguru/problem/99999/${encodeURIComponent(idx)}`;
    }
    const cid = Number(problem.contestId);
    if (Number.isInteger(cid) && cid > 0 && idx) {
      const section = cid >= 100000 ? 'gym' : 'contest';
      return `https://codeforces.com/${section}/${cid}/problem/${encodeURIComponent(idx)}`;
    }
    return 'https://codeforces.com/problemset';
  }

  function getCodeforcesSubmissionUrl(sub) {
    if (!sub || typeof sub !== 'object') return 'https://codeforces.com/problemset';
    const problem = sub.problem && typeof sub.problem === 'object' ? sub.problem : null;
    const cid = problem ? Number(problem.contestId) : 0;
    const sid = Number(sub.id);
    if (Number.isInteger(cid) && cid > 0 && Number.isInteger(sid) && sid > 0) {
      const section = cid >= 100000 ? 'gym' : 'contest';
      return `https://codeforces.com/${section}/${cid}/submission/${sid}`;
    }
    return getCodeforcesProblemUrl(problem);
  }

  function formatSubmissionVerdict(rawVerdict) {
    const v = typeof rawVerdict === 'string' ? rawVerdict.trim().toUpperCase() : '';
    switch (v) {
      case 'OK':
        return { label: 'Accepted', cls: 'verdict-ok', isOk: true, group: 'ok', raw: v };
      case 'WRONG_ANSWER':
        return { label: 'Wrong Answer', cls: 'verdict-wa', isOk: false, group: 'wa', raw: v };
      case 'TIME_LIMIT_EXCEEDED':
        return { label: 'TLE', cls: 'verdict-tle', isOk: false, group: 'tle', raw: v };
      case 'MEMORY_LIMIT_EXCEEDED':
        return { label: 'MLE', cls: 'verdict-mle', isOk: false, group: 'mle', raw: v };
      case 'RUNTIME_ERROR':
        return { label: 'Runtime Error', cls: 'verdict-re', isOk: false, group: 're', raw: v };
      case 'COMPILATION_ERROR':
        return { label: 'Compile Error', cls: 'verdict-ce', isOk: false, group: 'ce', raw: v };
      case 'CHALLENGED':
        return { label: 'Hacked', cls: 'verdict-wa', isOk: false, group: 'other', raw: v };
      case 'IDLENESS_LIMIT_EXCEEDED':
        return { label: 'Idleness Limit', cls: 'verdict-tle', isOk: false, group: 'other', raw: v };
      case 'SKIPPED':
        return { label: 'Skipped', cls: 'verdict-other', isOk: false, group: 'other', raw: v };
      case 'TESTING':
      case '':
        return { label: 'Testing', cls: 'verdict-other', isOk: false, group: 'other', raw: v || 'TESTING' };
      default: {
        const readable = v
          .toLowerCase()
          .replace(/_/g, ' ')
          .replace(/\b\w/g, c => c.toUpperCase());
        return { label: readable || 'Other', cls: 'verdict-other', isOk: false, group: 'other', raw: v };
      }
    }
  }

  function formatSolvedDate(unixSeconds) {
    const ts = Number(unixSeconds);
    if (!Number.isFinite(ts) || ts <= 0) return '';
    const d = new Date(ts * 1000);
    if (Number.isNaN(d.getTime())) return '';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }

  function formatSubmissionDateTime(unixSeconds) {
    const ts = Number(unixSeconds);
    if (!Number.isFinite(ts) || ts <= 0) return '';
    const d = new Date(ts * 1000);
    if (Number.isNaN(d.getTime())) return '';
    const datePart = formatSolvedDate(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${datePart} · ${hh}:${mm}`;
  }

  function matchesRatingBucket(rating, bucket) {
    if (bucket === 'all') return true;
    if (bucket === 'unrated') return rating === null;
    if (rating === null) return false;
    if (bucket === 'under1000') return rating < 1000;
    if (bucket === '1000-1199') return rating >= 1000 && rating <= 1199;
    if (bucket === '1200-1399') return rating >= 1200 && rating <= 1399;
    if (bucket === '1400-1599') return rating >= 1400 && rating <= 1599;
    if (bucket === '1600+') return rating >= 1600;
    return true;
  }

  function renderApiModalState({ syncState, hasData, listEl, countEl, loadingText, countLoadingText, emptyNoun, onRetry }) {
    if (syncState === 'loading' && !hasData) {
      if (countEl) countEl.textContent = countLoadingText;
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      empty.textContent = loadingText;
      listEl.appendChild(empty);
      return true;
    }

    if (syncState === 'error' && !hasData) {
      if (countEl) countEl.textContent = `Unable to load ${emptyNoun}`;
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      const msg = document.createElement('p');
      msg.textContent = 'Could not reach the Codeforces API right now.';
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'cf-retry-btn';
      retryBtn.textContent = 'Try Again';
      retryBtn.addEventListener('click', () => {
        if (typeof onRetry === 'function') onRetry();
      });
      empty.appendChild(msg);
      empty.appendChild(retryBtn);
      listEl.appendChild(empty);
      return true;
    }

    return false;
  }

  function renderSolvedProblemsList() {
    const listEl = document.getElementById('cf-problems-list');
    const countEl = document.getElementById('cf-problem-match-count');
    const subtitleEl = document.getElementById('cf-problems-subtitle');
    const titleEl = document.getElementById('cf-problems-modal-title');
    const topicBannerEl = document.getElementById('cf-prob-topic-banner');
    const topicChipEl = document.getElementById('cf-prob-topic-chip');
    if (!listEl) return;

    const activeTopic = problemTopicFilter !== 'all'
      ? CF_TOPIC_BUCKETS.find(b => b.key === problemTopicFilter) || null
      : null;

    if (titleEl) {
      titleEl.textContent = activeTopic
        ? `${activeTopic.label.split('(')[0].trim()} — Solved Problems`
        : 'Solved Codeforces Problems';
    }
    if (topicBannerEl && topicChipEl) {
      if (activeTopic) {
        topicChipEl.textContent = `Topic: ${activeTopic.label}`;
        topicBannerEl.removeAttribute('hidden');
      } else {
        topicBannerEl.setAttribute('hidden', '');
      }
    }

    listEl.replaceChildren();

    if (renderApiModalState({
      syncState: cfStatusSyncState,
      hasData: solvedProblemsList.length > 0,
      listEl,
      countEl,
      loadingText: 'Loading your solved problems from Codeforces...',
      countLoadingText: 'Fetching solved problems...',
      emptyNoun: 'problems',
      onRetry: () => {
        syncCodeforcesLive();
        renderSolvedProblemsList();
        const searchEl = document.getElementById('cf-problem-search');
        if (searchEl) searchEl.focus();
      }
    })) {
      return;
    }

    const searchInput = document.getElementById('cf-problem-search');
    const ratingSelect = document.getElementById('cf-problem-rating-filter');
    const sortSelect = document.getElementById('cf-problem-sort');

    const query = searchInput ? String(searchInput.value || '').trim().toLowerCase() : '';
    const ratingBucket = ratingSelect ? ratingSelect.value : 'all';
    const sortOrder = sortSelect ? sortSelect.value : 'recent';

    const topicScoped = activeTopic
      ? solvedProblemsList.filter(p => matchesTopicBucket(p, activeTopic.key))
      : solvedProblemsList;

    if (subtitleEl && solvedProblemsList.length > 0) {
      if (activeTopic) {
        subtitleEl.textContent = `${topicScoped.length} solved problem${topicScoped.length === 1 ? '' : 's'} in ${activeTopic.label} · Click any problem to view it on Codeforces`;
      } else {
        const publicTotal = solvedProblemsList.length;
        const grandTotal = publicTotal + CF_PRIVATE_SOLVED_OFFSET;
        subtitleEl.textContent = CF_PRIVATE_SOLVED_OFFSET > 0
          ? `${publicTotal} public solved problems (+${CF_PRIVATE_SOLVED_OFFSET} private group = ${grandTotal} total) · Click any problem to view it on Codeforces`
          : `${publicTotal} solved problems · Click any problem to view it on Codeforces`;
      }
    }

    const filtered = topicScoped.filter(p => {
      if (!matchesRatingBucket(p.rating, ratingBucket)) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.code.toLowerCase().includes(query) ||
        p.tags.some(t => t.toLowerCase().includes(query))
      );
    });

    filtered.sort((a, b) => {
      if (sortOrder === 'rating-desc') {
        return (b.rating ?? -1) - (a.rating ?? -1) || b.solvedAt - a.solvedAt;
      }
      if (sortOrder === 'rating-asc') {
        return (a.rating ?? 99999) - (b.rating ?? 99999) || b.solvedAt - a.solvedAt;
      }
      if (sortOrder === 'contest-desc') {
        return b.contestId - a.contestId || a.index.localeCompare(b.index);
      }
      return b.solvedAt - a.solvedAt;
    });

    if (countEl) {
      countEl.textContent = filtered.length === topicScoped.length
        ? `${filtered.length} problem${filtered.length === 1 ? '' : 's'}`
        : `Showing ${filtered.length} of ${topicScoped.length} problems`;
    }

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      empty.textContent = 'No solved problems match your filter.';
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach((p, idx) => {
      const row = document.createElement('a');
      row.className = !prefersReducedMotion && idx < 18 ? 'cf-problem-row cf-row-enter' : 'cf-problem-row';
      if (idx < 18 && row.style && typeof row.style.setProperty === 'function') {
        row.style.setProperty('--row-idx', String(idx));
      }
      row.href = p.url;
      row.target = '_blank';
      row.rel = 'noopener noreferrer';

      const main = document.createElement('div');
      main.className = 'cf-problem-main';

      const titleLine = document.createElement('div');
      titleLine.className = 'cf-problem-title-line';

      const codeBadge = document.createElement('span');
      codeBadge.className = 'cf-problem-code';
      codeBadge.textContent = p.code;

      const nameEl = document.createElement('span');
      nameEl.className = 'cf-problem-name';
      nameEl.textContent = p.name;

      titleLine.appendChild(codeBadge);
      titleLine.appendChild(nameEl);
      main.appendChild(titleLine);

      if (p.tags.length > 0) {
        const tagsWrap = document.createElement('div');
        tagsWrap.className = 'cf-problem-tags';
        p.tags.slice(0, 4).forEach(tag => {
          const tagEl = document.createElement('span');
          tagEl.className = 'cf-problem-tag';
          tagEl.textContent = tag;
          tagsWrap.appendChild(tagEl);
        });
        main.appendChild(tagsWrap);
      }

      const right = document.createElement('div');
      right.className = 'cf-problem-right';

      const ratingBadge = document.createElement('span');
      ratingBadge.className = p.rating !== null
        ? `cf-problem-rating ${getCodeforcesRankClass(p.rating)}`
        : 'cf-problem-rating';
      ratingBadge.textContent = p.rating !== null ? String(p.rating) : 'Unrated';

      const metaEl = document.createElement('span');
      metaEl.className = 'cf-problem-meta';
      const dateStr = formatSolvedDate(p.solvedAt);
      metaEl.textContent = dateStr ? `${p.language} · ${dateStr}` : p.language;

      right.appendChild(ratingBadge);
      right.appendChild(metaEl);

      row.appendChild(main);
      row.appendChild(right);
      listEl.appendChild(row);
    });
  }

  function renderSubmissionsModal(resetLimit = false) {
    const listEl = document.getElementById('cf-submissions-list');
    const countEl = document.getElementById('cf-submission-match-count');
    const subtitleEl = document.getElementById('cf-submissions-subtitle');
    const titleEl = document.getElementById('cf-submissions-modal-title');
    const langBannerEl = document.getElementById('cf-sub-lang-banner');
    const langChipEl = document.getElementById('cf-sub-lang-chip');
    const countAllEl = document.getElementById('cf-sub-count-all');
    const countOkEl = document.getElementById('cf-sub-count-ok');
    const countWrongEl = document.getElementById('cf-sub-count-wrong');
    const countDaysEl = document.getElementById('cf-sub-count-days');
    if (!listEl) return;

    if (resetLimit) {
      submissionRenderLimit = SUBMISSION_PAGE_SIZE;
    }

    const hasKnownLang = submissionLanguageFilter !== 'all'
      && Object.prototype.hasOwnProperty.call(CF_LANGUAGE_LABELS, submissionLanguageFilter);
    const activeLangLabel = hasKnownLang ? CF_LANGUAGE_LABELS[submissionLanguageFilter] : null;

    if (titleEl) {
      titleEl.textContent = activeLangLabel
        ? `${activeLangLabel} Submissions`
        : 'Codeforces Submissions';
    }
    if (langBannerEl && langChipEl) {
      if (activeLangLabel) {
        const dot = document.createElement('span');
        dot.className = `lang-dot ${submissionLanguageFilter}`;
        langChipEl.replaceChildren(dot, document.createTextNode(`Language: ${activeLangLabel}`));
        langBannerEl.removeAttribute('hidden');
      } else {
        langBannerEl.setAttribute('hidden', '');
      }
    }

    listEl.replaceChildren();

    if (renderApiModalState({
      syncState: cfStatusSyncState,
      hasData: allSubmissionsList.length > 0,
      listEl,
      countEl,
      loadingText: 'Loading your submissions from Codeforces...',
      countLoadingText: 'Fetching submissions...',
      emptyNoun: 'submissions',
      onRetry: () => {
        syncCodeforcesLive();
        renderSubmissionsModal(true);
        const searchEl = document.getElementById('cf-submission-search');
        if (searchEl) searchEl.focus();
      }
    })) {
      return;
    }

    const langScopedSubs = activeLangLabel
      ? allSubmissionsList.filter(s => s.languageKey === submissionLanguageFilter)
      : allSubmissionsList;

    const totalSubs = langScopedSubs.length;
    let okCount = 0;
    const scopedDays = new Set();
    for (const s of langScopedSubs) {
      if (s.isOk) okCount++;
      if (activeLangLabel && s.dateKey) scopedDays.add(s.dateKey);
    }
    const wrongCount = totalSubs - okCount;
    const activeDaysForScope = activeLangLabel ? scopedDays.size : cfActiveDaysTotal;

    if (countAllEl) countAllEl.textContent = String(totalSubs);
    if (countOkEl) countOkEl.textContent = String(okCount);
    if (countWrongEl) countWrongEl.textContent = String(wrongCount);
    if (countDaysEl) countDaysEl.textContent = String(activeDaysForScope);

    if (subtitleEl) {
      subtitleEl.textContent = activeLangLabel
        ? `${totalSubs} ${activeLangLabel} submission${totalSubs === 1 ? '' : 's'} · ${okCount} solved · ${wrongCount} wrong/other across ${activeDaysForScope} active day${activeDaysForScope === 1 ? '' : 's'}`
        : `${totalSubs} total submissions · ${okCount} solved · ${wrongCount} wrong/other across ${cfActiveDaysTotal} active days`;
    }

    const searchInput = document.getElementById('cf-submission-search');
    const filterSelect = document.getElementById('cf-submission-filter');
    const sortSelect = document.getElementById('cf-submission-sort');

    const query = searchInput ? String(searchInput.value || '').trim().toLowerCase() : '';
    const verdictFilter = filterSelect ? filterSelect.value : 'all';
    const sortOrder = sortSelect ? sortSelect.value : 'recent';

    // Sync active highlight on summary pills
    document.querySelectorAll('.cf-sub-pill[data-verdict]').forEach(pill => {
      const isActive = pill.getAttribute('data-verdict') === verdictFilter;
      pill.classList.toggle('is-active', isActive);
      pill.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    const filtered = langScopedSubs.filter(s => {
      if (verdictFilter === 'ok' && !s.isOk) return false;
      if (verdictFilter === 'wrong' && s.isOk) return false;
      if (
        verdictFilter !== 'all' &&
        verdictFilter !== 'ok' &&
        verdictFilter !== 'wrong' &&
        s.verdictGroup !== verdictFilter
      ) {
        return false;
      }
      if (!query) return true;
      return (
        s.name.toLowerCase().includes(query) ||
        s.code.toLowerCase().includes(query) ||
        s.language.toLowerCase().includes(query) ||
        s.verdictLabel.toLowerCase().includes(query) ||
        s.verdictRaw.toLowerCase().includes(query) ||
        String(s.id || '').includes(query)
      );
    });

    filtered.sort((a, b) => {
      if (sortOrder === 'oldest') {
        return a.submittedAt - b.submittedAt || a.id - b.id;
      }
      if (sortOrder === 'solved-first') {
        return (a.isOk === b.isOk ? 0 : (a.isOk ? -1 : 1)) || b.submittedAt - a.submittedAt;
      }
      if (sortOrder === 'wrong-first') {
        return (a.isOk === b.isOk ? 0 : (a.isOk ? 1 : -1)) || b.submittedAt - a.submittedAt;
      }
      if (sortOrder === 'rating-desc') {
        return (b.rating ?? -1) - (a.rating ?? -1) || b.submittedAt - a.submittedAt;
      }
      return b.submittedAt - a.submittedAt || b.id - a.id;
    });

    const visibleSlice = filtered.slice(0, submissionRenderLimit);

    if (countEl) {
      if (filtered.length === 0) {
        countEl.textContent = '0 submissions';
      } else if (visibleSlice.length < filtered.length) {
        countEl.textContent = `Showing ${visibleSlice.length} of ${filtered.length} matching submission${filtered.length === 1 ? '' : 's'}`;
      } else if (filtered.length === totalSubs) {
        countEl.textContent = `${filtered.length} submission${filtered.length === 1 ? '' : 's'}`;
      } else {
        countEl.textContent = `Showing ${filtered.length} of ${totalSubs} submissions`;
      }
    }

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      empty.textContent = 'No submissions match your filter.';
      listEl.appendChild(empty);
      return;
    }

    visibleSlice.forEach((s, idx) => {
      listEl.appendChild(buildSubmissionRowElement(s, idx));
    });

    const remaining = filtered.length - visibleSlice.length;
    if (remaining > 0) {
      const bar = document.createElement('div');
      bar.className = 'cf-load-more-bar';

      const nextCount = Math.min(remaining, SUBMISSION_PAGE_SIZE);
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'cf-load-more-btn';
      moreBtn.textContent = `Load ${nextCount} More (${remaining} remaining)`;
      moreBtn.addEventListener('click', () => {
        submissionRenderLimit += SUBMISSION_PAGE_SIZE;
        renderSubmissionsModal(false);
      });

      const showAllBtn = document.createElement('button');
      showAllBtn.type = 'button';
      showAllBtn.className = 'cf-load-more-btn secondary';
      showAllBtn.textContent = `Show All (${filtered.length})`;
      showAllBtn.addEventListener('click', () => {
        submissionRenderLimit = filtered.length;
        renderSubmissionsModal(false);
      });

      bar.appendChild(moreBtn);
      bar.appendChild(showAllBtn);
      listEl.appendChild(bar);
    }
  }

  function buildSubmissionRowElement(s, idx = 0) {
    const row = document.createElement('a');
    const stateClass = s.isOk ? 'is-ok' : 'is-wrong';
    row.className = !prefersReducedMotion && idx < 18
      ? `cf-submission-row ${stateClass} cf-row-enter`
      : `cf-submission-row ${stateClass}`;
    if (idx < 18 && row.style && typeof row.style.setProperty === 'function') {
      row.style.setProperty('--row-idx', String(idx));
    }
    row.href = s.url;
    row.target = '_blank';
    row.rel = 'noopener noreferrer';

    const main = document.createElement('div');
    main.className = 'cf-problem-main';

    const titleLine = document.createElement('div');
    titleLine.className = 'cf-problem-title-line';

    const codeBadge = document.createElement('span');
    codeBadge.className = 'cf-problem-code';
    codeBadge.textContent = s.code;

    const nameEl = document.createElement('span');
    nameEl.className = 'cf-problem-name';
    nameEl.textContent = s.name;

    titleLine.appendChild(codeBadge);
    titleLine.appendChild(nameEl);
    main.appendChild(titleLine);

    const subMeta = document.createElement('div');
    subMeta.className = 'cf-submission-submeta';
    const timeStr = formatSubmissionDateTime(s.submittedAt);
    const metaParts = [s.language];
    if (timeStr) metaParts.push(timeStr);
    if (s.id > 0) metaParts.push(`#${s.id}`);
    subMeta.textContent = metaParts.join(' · ');
    main.appendChild(subMeta);

    const right = document.createElement('div');
    right.className = 'cf-submission-right';

    const verdictBadge = document.createElement('span');
    verdictBadge.className = `cf-verdict-pill ${s.verdictCls}`;
    const icon = document.createElement('i');
    icon.className = s.isOk ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-xmark';
    icon.setAttribute('aria-hidden', 'true');
    verdictBadge.appendChild(icon);
    verdictBadge.appendChild(document.createTextNode(s.verdictLabel));

    const ratingBadge = document.createElement('span');
    ratingBadge.className = s.rating !== null
      ? `cf-problem-rating ${getCodeforcesRankClass(s.rating)}`
      : 'cf-problem-rating';
    ratingBadge.textContent = s.rating !== null ? String(s.rating) : 'Unrated';

    right.appendChild(verdictBadge);
    right.appendChild(ratingBadge);

    row.appendChild(main);
    row.appendChild(right);
    return row;
  }

  function getActiveCalendarDateMap() {
    return cfLiveDateMap && Object.keys(cfLiveDateMap).length > 0
      ? cfLiveDateMap
      : CF_PRELOADED_DATES;
  }

  function getLatestActiveDateKey(dateMap) {
    const validDates = Object.keys(dateMap || {})
      .filter(key => parseLocalIsoDate(key) !== null)
      .sort();
    return validDates.length > 0 ? validDates[validDates.length - 1] : null;
  }

  function getDateIntensityLevel(count) {
    if (count >= 9) return 4;
    if (count >= 6) return 3;
    if (count >= 3) return 2;
    if (count >= 1) return 1;
    return 0;
  }

  function formatReadableIsoDate(isoKey) {
    const d = parseLocalIsoDate(isoKey);
    if (!d) return isoKey || 'Select a date';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }

  function renderCalendarDaySubmissions() {
    const dateHeadingEl = document.getElementById('cf-cal-selected-date');
    const dateSubEl = document.getElementById('cf-cal-selected-sub');
    const listEl = document.getElementById('cf-cal-day-submissions');
    const countAllEl = document.getElementById('cf-cal-count-all');
    const countOkEl = document.getElementById('cf-cal-count-ok');
    const countWrongEl = document.getElementById('cf-cal-count-wrong');
    if (!listEl) return;

    listEl.replaceChildren();

    const dateMap = getActiveCalendarDateMap();
    const expectedCount = Object.prototype.hasOwnProperty.call(dateMap, calendarSelectedDate)
      ? Math.max(0, Math.floor(Number(dateMap[calendarSelectedDate]) || 0))
      : 0;

    if (dateHeadingEl) {
      dateHeadingEl.textContent = formatReadableIsoDate(calendarSelectedDate);
    }

    document.querySelectorAll('.cf-cal-filter-pill[data-cal-verdict]').forEach(pill => {
      const active = pill.getAttribute('data-cal-verdict') === calendarVerdictFilter;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (renderApiModalState({
      syncState: cfStatusSyncState,
      hasData: allSubmissionsList.length > 0,
      listEl,
      countEl: dateSubEl,
      loadingText: expectedCount > 0
        ? `Loading ${expectedCount} submission${expectedCount === 1 ? '' : 's'} for ${formatReadableIsoDate(calendarSelectedDate)}...`
        : 'Loading submissions from Codeforces...',
      countLoadingText: expectedCount > 0
        ? `${expectedCount} submission${expectedCount === 1 ? '' : 's'} recorded · Fetching details...`
        : 'Fetching submission history...',
      emptyNoun: 'submissions',
      onRetry: () => {
        syncCodeforcesLive();
        renderCalendarModal();
      }
    })) {
      if (countAllEl) countAllEl.textContent = String(expectedCount);
      if (countOkEl) countOkEl.textContent = '0';
      if (countWrongEl) countWrongEl.textContent = '0';
      return;
    }

    const daySubs = (submissionsByDate.get(calendarSelectedDate) || [])
      .slice()
      .sort((a, b) => b.submittedAt - a.submittedAt || b.id - a.id);

    let okCount = 0;
    for (const s of daySubs) {
      if (s.isOk) okCount++;
    }
    const wrongCount = daySubs.length - okCount;

    if (countAllEl) countAllEl.textContent = String(daySubs.length);
    if (countOkEl) countOkEl.textContent = String(okCount);
    if (countWrongEl) countWrongEl.textContent = String(wrongCount);

    if (dateSubEl) {
      dateSubEl.textContent = daySubs.length === 0
        ? 'No submissions recorded on this date.'
        : `${daySubs.length} submission${daySubs.length === 1 ? '' : 's'} · ${okCount} solved · ${wrongCount} wrong/other`;
    }

    if (daySubs.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      const msg = document.createElement('p');
      msg.textContent = 'No submissions on this date.';
      empty.appendChild(msg);
      const latestKey = getLatestActiveDateKey(dateMap);
      if (latestKey && latestKey !== calendarSelectedDate) {
        const jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'cf-retry-btn';
        jumpBtn.textContent = `Jump to ${formatReadableIsoDate(latestKey)}`;
        jumpBtn.addEventListener('click', () => {
          selectCalendarDate(latestKey);
        });
        empty.appendChild(jumpBtn);
      }
      listEl.appendChild(empty);
      return;
    }

    const filtered = daySubs.filter(s => {
      if (calendarVerdictFilter === 'ok') return s.isOk;
      if (calendarVerdictFilter === 'wrong') return !s.isOk;
      return true;
    });

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      empty.textContent = `No ${calendarVerdictFilter === 'ok' ? 'solved' : 'wrong'} submissions on this date.`;
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach((s, idx) => {
      listEl.appendChild(buildSubmissionRowElement(s, idx));
    });
  }

  function selectCalendarDate(isoKey) {
    const parsed = parseLocalIsoDate(isoKey);
    if (!parsed) return;
    calendarSelectedDate = isoKey;
    calendarViewYear = parsed.getFullYear();
    calendarViewMonth = parsed.getMonth();
    calendarVerdictFilter = 'all';
    renderCalendarModal();
  }

  function isAtOrAfterPresentMonth(year, month) {
    const now = new Date();
    return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth());
  }

  function updateCalendarNextButton() {
    const nextBtn = document.getElementById('cf-cal-next');
    if (!nextBtn) return;
    const hideNext = isAtOrAfterPresentMonth(calendarViewYear, calendarViewMonth);
    nextBtn.disabled = hideNext;
    nextBtn.style.visibility = hideNext ? 'hidden' : '';
    nextBtn.tabIndex = hideNext ? -1 : 0;
    if (hideNext) {
      nextBtn.setAttribute('aria-hidden', 'true');
      if (document.activeElement === nextBtn) {
        const prevBtn = document.getElementById('cf-cal-prev');
        if (prevBtn && typeof prevBtn.focus === 'function') prevBtn.focus();
      }
    } else {
      nextBtn.removeAttribute('aria-hidden');
    }
  }

  function renderCalendarModal() {
    const gridEl = document.getElementById('cf-cal-grid');
    const monthLabelEl = document.getElementById('cf-cal-month-label');
    const monthMetaEl = document.getElementById('cf-cal-month-meta');
    const subtitleEl = document.getElementById('cf-calendar-subtitle');
    if (!gridEl) return;

    const fullMonths = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const dateMap = getActiveCalendarDateMap();
    const totalActiveDays = Object.keys(dateMap).filter(k => parseLocalIsoDate(k) !== null && Number(dateMap[k]) > 0).length;
    if (subtitleEl) {
      subtitleEl.textContent = `${cfActiveDaysTotal || totalActiveDays} active coding days · Click any date to inspect its submissions`;
    }

    if (monthLabelEl) {
      monthLabelEl.textContent = `${fullMonths[calendarViewMonth]} ${calendarViewYear}`;
    }

    const firstOfMonth = new Date(calendarViewYear, calendarViewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(calendarViewYear, calendarViewMonth + 1, 0).getDate();

    gridEl.replaceChildren();

    for (let i = 0; i < startWeekday; i++) {
      const spacer = document.createElement('div');
      spacer.className = 'cf-cal-empty';
      spacer.setAttribute('aria-hidden', 'true');
      gridEl.appendChild(spacer);
    }

    let monthActiveDays = 0;
    let monthTotalSubs = 0;
    const mm = String(calendarViewMonth + 1).padStart(2, '0');

    for (let day = 1; day <= daysInMonth; day++) {
      const dd = String(day).padStart(2, '0');
      const isoKey = `${calendarViewYear}-${mm}-${dd}`;
      const rawCount = Object.prototype.hasOwnProperty.call(dateMap, isoKey)
        ? Number(dateMap[isoKey])
        : 0;
      const count = Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 0;
      if (count > 0) {
        monthActiveDays++;
        monthTotalSubs += count;
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      const lvl = getDateIntensityLevel(count);
      const isSelected = isoKey === calendarSelectedDate;
      btn.className = `cf-cal-day lvl-${lvl}${isSelected ? ' is-selected' : ''}`;
      btn.setAttribute('data-date', isoKey);
      btn.setAttribute('data-count', String(count));
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.setAttribute(
        'aria-label',
        `${formatReadableIsoDate(isoKey)}: ${count} submission${count === 1 ? '' : 's'}`
      );
      btn.setAttribute(
        'title',
        count > 0
          ? `${count} submission${count === 1 ? '' : 's'} on ${formatReadableIsoDate(isoKey)}`
          : `No submissions on ${formatReadableIsoDate(isoKey)}`
      );

      const numSpan = document.createElement('span');
      numSpan.className = 'cf-cal-day-num';
      numSpan.textContent = String(day);
      btn.appendChild(numSpan);

      if (count > 0) {
        const countSpan = document.createElement('span');
        countSpan.className = 'cf-cal-day-count';
        countSpan.textContent = String(count);
        btn.appendChild(countSpan);
      }

      btn.addEventListener('click', () => {
        calendarSelectedDate = isoKey;
        calendarVerdictFilter = 'all';
        gridEl.querySelectorAll('.cf-cal-day').forEach(cell => {
          const active = cell.getAttribute('data-date') === isoKey;
          cell.classList.toggle('is-selected', active);
          cell.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        renderCalendarDaySubmissions();
      });

      gridEl.appendChild(btn);
    }

    if (monthMetaEl) {
      monthMetaEl.textContent = `${monthActiveDays} active day${monthActiveDays === 1 ? '' : 's'} · ${monthTotalSubs} submission${monthTotalSubs === 1 ? '' : 's'}`;
    }

    updateCalendarNextButton();
    renderCalendarDaySubmissions();
  }

  function openCalendarModalOnDate(isoKey = null, triggerEl = null) {
    const calendarModalEl = document.getElementById('cf-calendar-modal');
    if (!calendarModalEl) return;
    const dateMap = getActiveCalendarDateMap();
    const targetKey = (isoKey && parseLocalIsoDate(isoKey))
      ? isoKey
      : (getLatestActiveDateKey(dateMap) || calendarSelectedDate);
    const parsed = parseLocalIsoDate(targetKey);
    if (parsed) {
      calendarSelectedDate = targetKey;
      calendarViewYear = parsed.getFullYear();
      calendarViewMonth = parsed.getMonth();
    }
    calendarVerdictFilter = 'all';
    openModalDialog(
      calendarModalEl,
      triggerEl || document.getElementById('cf-active-days-trigger'),
      document.getElementById('cf-cal-prev'),
      () => cfStatusSyncState,
      renderCalendarModal
    );
  }

  function createSvgElement(tag, attrs = {}) {
    const el = typeof document.createElementNS === 'function'
      ? document.createElementNS('http://www.w3.org/2000/svg', tag)
      : document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    return el;
  }

  function buildRatingChartCard(contestsChronological) {
    if (!Array.isArray(contestsChronological) || contestsChronological.length === 0) {
      return null;
    }
    const card = document.createElement('div');
    card.className = 'cf-chart-card';

    let minVal = Infinity;
    let maxVal = -Infinity;
    for (const c of contestsChronological) {
      if (c.newRating < minVal) minVal = c.newRating;
      if (c.newRating > maxVal) maxVal = c.newRating;
    }
    const yMin = Math.floor((minVal - 60) / 100) * 100;
    const yMax = Math.ceil((maxVal + 60) / 100) * 100;
    const spanY = Math.max(100, yMax - yMin);

    const head = document.createElement('div');
    head.className = 'cf-chart-head';
    const titleEl = document.createElement('span');
    titleEl.className = 'cf-chart-title';
    titleEl.textContent = 'Rating Progression';
    const rangeEl = document.createElement('span');
    rangeEl.className = 'cf-chart-range';
    rangeEl.textContent = `${minVal} – ${maxVal}`;
    head.appendChild(titleEl);
    head.appendChild(rangeEl);
    card.appendChild(head);

    const W = 640;
    const H = 146;
    const padLeft = 42;
    const padRight = 14;
    const padTop = 12;
    const padBottom = 12;
    const innerW = W - padLeft - padRight;
    const innerH = H - padTop - padBottom;
    const plotRight = W - padRight;
    const plotBottom = H - padBottom;

    const svg = createSvgElement('svg', {
      class: 'cf-rating-chart-svg',
      viewBox: `0 0 ${W} ${H}`,
      role: 'img',
      'aria-label': `Codeforces rating progression chart from ${minVal} to ${maxVal}`
    });

    const ratingToY = (val) => padTop + innerH - ((val - yMin) / spanY) * innerH;

    // Pick a clean rounded Y-axis step targeting ~4-6 readable labels
    const candidateSteps = [100, 200, 250, 300, 400, 500, 1000];
    const tickStep = candidateSteps.find(step => spanY / step <= 6) || 1000;
    const tierThresholds = new Set([1200, 1400, 1600, 1900, 2100, 2400, 2600, 3000]);

    const yTicks = [];
    const firstTick = Math.ceil(yMin / tickStep) * tickStep;
    for (let lvl = firstTick; lvl <= yMax; lvl += tickStep) {
      yTicks.push({ val: lvl, y: ratingToY(lvl), isTier: tierThresholds.has(lvl) });
    }

    // Ensure visible Codeforces rank thresholds appear when they won't overlap existing labels
    tierThresholds.forEach(lvl => {
      if (lvl <= yMin || lvl >= yMax) return;
      if (yTicks.some(t => t.val === lvl)) return;
      const y = ratingToY(lvl);
      const hasConflict = yTicks.some(t => Math.abs(t.y - y) < 16);
      if (!hasConflict) {
        yTicks.push({ val: lvl, y, isTier: true });
      } else {
        // Still draw the dashed tier threshold guide line even if its label is omitted
        svg.appendChild(createSvgElement('line', {
          x1: padLeft,
          y1: y.toFixed(1),
          x2: plotRight,
          y2: y.toFixed(1),
          stroke: '#cbd5e1',
          'stroke-width': '1',
          'stroke-dasharray': '4 4'
        }));
      }
    });

    yTicks.sort((a, b) => a.val - b.val);

    // Subtle Y-axis spine line
    svg.appendChild(createSvgElement('line', {
      x1: padLeft,
      y1: padTop,
      x2: padLeft,
      y2: plotBottom,
      stroke: '#cbd5e1',
      'stroke-width': '1'
    }));

    // Render horizontal gridlines and Y-axis rating labels
    yTicks.forEach(tick => {
      const yStr = tick.y.toFixed(1);
      svg.appendChild(createSvgElement('line', {
        x1: padLeft,
        y1: yStr,
        x2: plotRight,
        y2: yStr,
        stroke: tick.isTier ? '#cbd5e1' : '#e2e8f0',
        'stroke-width': '1',
        'stroke-dasharray': tick.isTier ? '4 4' : '2 4'
      }));

      const label = createSvgElement('text', {
        class: tick.isTier ? 'cf-chart-axis-label is-tier' : 'cf-chart-axis-label',
        x: padLeft - 7,
        y: yStr,
        dy: '0.35em',
        'text-anchor': 'end',
        fill: tick.isTier ? getCodeforcesRankTier(tick.val).hex : '#64748b'
      });
      label.textContent = String(tick.val);
      svg.appendChild(label);
    });

    const points = contestsChronological.map((c, idx) => {
      const x = contestsChronological.length === 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (contestsChronological.length - 1)) * innerW;
      const y = ratingToY(c.newRating);
      return { x, y, contest: c };
    });

    if (points.length >= 2) {
      const lineCoords = points.map(pt => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
      const areaCoords = `${points[0].x.toFixed(1)},${plotBottom} ${lineCoords} ${points[points.length - 1].x.toFixed(1)},${plotBottom}`;

      svg.appendChild(createSvgElement('polygon', {
        class: 'cf-chart-area',
        points: areaCoords,
        fill: 'rgba(2, 132, 199, 0.10)'
      }));
      const polyline = createSvgElement('polyline', {
        class: 'cf-chart-line',
        points: lineCoords,
        fill: 'none',
        stroke: '#0284c7',
        'stroke-width': '2.2',
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round'
      });
      let approxLen = 0;
      for (let i = 1; i < points.length; i++) {
        approxLen += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
      }
      if (polyline.style && typeof polyline.style.setProperty === 'function') {
        polyline.style.setProperty('--line-len', String(Math.max(120, Math.ceil(approxLen + 20))));
      }
      svg.appendChild(polyline);
    }

    points.forEach(({ x, y, contest }, idx) => {
      const deltaStr = contest.delta >= 0 ? `+${contest.delta}` : String(contest.delta);
      const contestUrl = getCodeforcesContestUrl(contest);
      const circle = createSvgElement('circle', {
        class: 'cf-chart-dot',
        cx: x.toFixed(1),
        cy: y.toFixed(1),
        r: '4',
        fill: getCodeforcesRankTier(contest.newRating).hex,
        stroke: '#ffffff',
        'stroke-width': '1.5',
        role: 'link',
        tabindex: '0',
        'aria-label': `Open ${contest.contestName} on Codeforces`
      });
      if (circle.style && typeof circle.style.setProperty === 'function') {
        circle.style.setProperty('--dot-idx', String(Math.min(idx, 30)));
      }
      const openContest = () => {
        if (typeof window.open === 'function') {
          window.open(contestUrl, '_blank', 'noopener,noreferrer');
        }
      };
      circle.addEventListener('click', openContest);
      circle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openContest();
        }
      });
      const tip = createSvgElement('title');
      const chartRankLabel = contest.rank > 0 ? `#${contest.rank}` : 'N/A';
      tip.textContent = `#${contest.index} ${contest.contestName} · Rank ${chartRankLabel} · ${contest.oldRating} → ${contest.newRating} (${deltaStr}) — click to open contest`;
      circle.appendChild(tip);
      svg.appendChild(circle);
    });

    card.appendChild(svg);
    return card;
  }

  const CONTEST_FILTERS = {
    all: () => true,
    positive: c => c.delta > 0,
    negative: c => c.delta < 0,
    div2: c => c.contestName.toLowerCase().includes('div. 2'),
    div3: c => c.contestName.toLowerCase().includes('div. 3'),
    div4: c => c.contestName.toLowerCase().includes('div. 4'),
    edu: c => c.contestName.toLowerCase().includes('educational')
  };

  function renderContestsModal() {
    const overviewEl = document.getElementById('cf-contest-overview');
    const listEl = document.getElementById('cf-contests-list');
    const countEl = document.getElementById('cf-contest-match-count');
    const subtitleEl = document.getElementById('cf-contests-subtitle');
    if (!listEl) return;

    if (overviewEl) overviewEl.replaceChildren();
    listEl.replaceChildren();

    if (renderApiModalState({
      syncState: cfRatingSyncState,
      hasData: contestHistoryList.length > 0,
      listEl,
      countEl,
      loadingText: 'Loading your contest history from Codeforces...',
      countLoadingText: 'Fetching contest history...',
      emptyNoun: 'contests',
      onRetry: () => {
        syncCodeforcesLive();
        renderContestsModal();
        const filterEl = document.getElementById('cf-contest-filter');
        if (filterEl) filterEl.focus();
      }
    })) {
      return;
    }

    if (contestHistoryList.length === 0) {
      if (countEl) countEl.textContent = '0 contests';
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      empty.textContent = 'No rated contests recorded yet.';
      listEl.appendChild(empty);
      return;
    }

    const totalContests = contestHistoryList.length;
    let bestRank = Infinity;
    let bestDelta = -Infinity;
    let peakRating = -Infinity;
    for (const c of contestHistoryList) {
      if (c.rank > 0 && c.rank < bestRank) bestRank = c.rank;
      if (c.delta > bestDelta) bestDelta = c.delta;
      if (c.newRating > peakRating) peakRating = c.newRating;
    }
    const bestRankLabel = Number.isFinite(bestRank) ? `#${bestRank}` : 'N/A';
    const bestDeltaVal = Number.isFinite(bestDelta) ? bestDelta : 0;
    const peakRatingVal = Number.isFinite(peakRating) ? peakRating : 0;

    if (subtitleEl) {
      subtitleEl.textContent = `${totalContests} rated contests · Best rank ${bestRankLabel} · Peak rating ${peakRatingVal} · Click any contest to open on Codeforces`;
    }

    if (overviewEl) {
      const statsRow = document.createElement('div');
      statsRow.className = 'cf-contest-stats-row';

      const summaryCards = [
        { val: String(totalContests), lbl: 'Contests', cls: '' },
        { val: bestRankLabel, lbl: 'Best Rank', cls: '' },
        { val: bestDeltaVal >= 0 ? `+${bestDeltaVal}` : String(bestDeltaVal), lbl: 'Best Gain', cls: bestDeltaVal > 0 ? 'positive' : '' },
        { val: String(peakRatingVal), lbl: 'Peak Rating', cls: 'rank', rankClass: getCodeforcesRankClass(peakRatingVal) }
      ];

      summaryCards.forEach(item => {
        const box = document.createElement('div');
        box.className = item.rankClass
          ? `cf-contest-stat-box rank-styled ${item.rankClass}`
          : 'cf-contest-stat-box';
        const valEl = document.createElement('span');
        valEl.className = `cf-contest-stat-val${item.cls && item.cls !== 'rank' ? ` ${item.cls}` : ''}`;
        valEl.textContent = item.val;
        const lblEl = document.createElement('span');
        lblEl.className = 'cf-contest-stat-lbl';
        lblEl.textContent = item.lbl;
        box.appendChild(valEl);
        box.appendChild(lblEl);
        statsRow.appendChild(box);
      });

      overviewEl.appendChild(statsRow);
      const chartCard = buildRatingChartCard(contestHistoryList);
      if (chartCard) overviewEl.appendChild(chartCard);
    }

    const filterSelect = document.getElementById('cf-contest-filter');
    const sortSelect = document.getElementById('cf-contest-sort');

    const filterKey = filterSelect ? filterSelect.value : 'all';
    const sortOrder = sortSelect ? sortSelect.value : 'recent';
    const filterFn = CONTEST_FILTERS[filterKey] || CONTEST_FILTERS.all;

    const filtered = contestHistoryList.filter(c => filterFn(c));

    filtered.sort((a, b) => {
      if (sortOrder === 'rank-asc') return (a.rank || Infinity) - (b.rank || Infinity) || b.updatedAt - a.updatedAt;
      if (sortOrder === 'delta-desc') return b.delta - a.delta || b.updatedAt - a.updatedAt;
      if (sortOrder === 'rating-desc') return b.newRating - a.newRating || b.updatedAt - a.updatedAt;
      return b.updatedAt - a.updatedAt || b.index - a.index;
    });

    if (countEl) {
      countEl.textContent = filtered.length === totalContests
        ? `${filtered.length} contest${filtered.length === 1 ? '' : 's'}`
        : `Showing ${filtered.length} of ${totalContests} contests`;
    }

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      empty.textContent = 'No contests match your filter.';
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach((c, idx) => {
      const row = document.createElement('a');
      row.className = !prefersReducedMotion && idx < 18 ? 'cf-contest-row cf-row-enter' : 'cf-contest-row';
      row.href = getCodeforcesContestUrl(c);
      row.target = '_blank';
      row.rel = 'noopener noreferrer';
      row.setAttribute('aria-label', `Open ${c.contestName} on Codeforces`);
      if (idx < 18 && row.style && typeof row.style.setProperty === 'function') {
        row.style.setProperty('--row-idx', String(idx));
      }

      const main = document.createElement('div');
      main.className = 'cf-contest-main';

      const titleLine = document.createElement('div');
      titleLine.className = 'cf-contest-title-line';

      const seqEl = document.createElement('span');
      seqEl.className = 'cf-contest-seq';
      seqEl.textContent = `#${c.index}`;

      const nameEl = document.createElement('span');
      nameEl.className = 'cf-contest-name';
      nameEl.textContent = c.contestName;

      titleLine.appendChild(seqEl);
      titleLine.appendChild(nameEl);
      main.appendChild(titleLine);

      const dateEl = document.createElement('div');
      dateEl.className = 'cf-contest-date';
      const dateStr = formatSolvedDate(c.updatedAt);
      dateEl.textContent = dateStr ? `${dateStr} · Round ${c.contestId}` : `Round ${c.contestId}`;
      main.appendChild(dateEl);

      const right = document.createElement('div');
      right.className = 'cf-contest-right';

      const rankPill = document.createElement('span');
      rankPill.className = 'cf-contest-rank-pill';
      rankPill.textContent = c.rank > 0 ? `Rank #${c.rank}` : 'Rank N/A';

      const deltaPill = document.createElement('span');
      const deltaClass = c.delta > 0 ? 'pos' : c.delta < 0 ? 'neg' : 'flat';
      deltaPill.className = `cf-contest-delta ${deltaClass}`;
      deltaPill.textContent = c.delta > 0 ? `+${c.delta}` : String(c.delta);

      const ratingPill = document.createElement('span');
      ratingPill.className = `cf-contest-rating-flow ${getCodeforcesRankClass(c.newRating)}`;
      const oldSpan = document.createElement('span');
      oldSpan.className = 'cf-contest-old-rating';
      oldSpan.textContent = String(c.oldRating);
      const arrowSpan = document.createElement('span');
      arrowSpan.textContent = '→';
      const newSpan = document.createElement('span');
      newSpan.textContent = String(c.newRating);
      ratingPill.appendChild(oldSpan);
      ratingPill.appendChild(arrowSpan);
      ratingPill.appendChild(newSpan);

      const extIcon = document.createElement('i');
      extIcon.className = 'fa-solid fa-arrow-up-right-from-square cf-contest-ext-icon';
      extIcon.setAttribute('aria-hidden', 'true');

      right.appendChild(rankPill);
      right.appendChild(deltaPill);
      right.appendChild(ratingPill);
      right.appendChild(extIcon);

      row.appendChild(main);
      row.appendChild(right);
      listEl.appendChild(row);
    });
  }

  /**
   * Fetch JSON with a request timeout so hung connections cannot wedge loading state
   */
  async function fetchJsonWithTimeout(url, timeoutMs = 10000) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timerId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const resp = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      return await resp.json();
    } finally {
      if (timerId !== null) clearTimeout(timerId);
    }
  }

  function setStrongPrefixText(el, boldText, suffixText) {
    if (!el) return;
    const strong = document.createElement('strong');
    strong.textContent = boldText;
    el.replaceChildren(strong, document.createTextNode(suffixText));
  }

  const CF_CORS_PROXY = 'https://api.allorigins.win/raw?url=';
  let cfProxyQueue = Promise.resolve();

  function enqueueProxyFetch(apiUrl, timeoutMs = 10000) {
    const task = cfProxyQueue.then(
      () => fetchJsonWithTimeout(`${CF_CORS_PROXY}${encodeURIComponent(apiUrl)}`, timeoutMs)
    );
    // Space out fallback calls to reduce Codeforces rate-limiting on shared proxy IPs
    cfProxyQueue = task
      .catch(() => {})
      .then(() => new Promise(resolve => setTimeout(resolve, 400)));
    return task;
  }

  /**
   * Prefer direct Codeforces API fetch (no third-party proxy exposure or shared rate-limit).
   * Fall back to CORS proxy only if the direct browser request fails.
   */
  async function fetchCodeforcesJson(apiUrl, timeoutMs = 10000) {
    try {
      const directData = await fetchJsonWithTimeout(apiUrl, Math.min(timeoutMs, 8000));
      if (directData && typeof directData === 'object') {
        return directData;
      }
    } catch {
      // Fall through to CORS proxy fallback when direct request is blocked or fails
    }
    return enqueueProxyFetch(apiUrl, timeoutMs);
  }

  /**
   * Live Codeforces API Sync
   * Fetches real-time stats and submissions for handle Rohit_Adhikari
   */
  function syncCodeforcesLive({ force = false } = {}) {
    if (cfSyncInFlight) return cfSyncInFlight;

    const handle = encodeURIComponent(CF_HANDLE);
    const needInfo = force || !cfInfoLoaded;
    const needRating = force || cfRatingSyncState !== 'loaded';
    const needStatus = force || cfStatusSyncState !== 'loaded';

    if (!needInfo && !needRating && !needStatus) {
      return Promise.resolve();
    }

    if (needRating && contestHistoryList.length === 0) {
      cfRatingSyncState = 'loading';
    }
    if (needStatus && solvedProblemsList.length === 0) {
      cfStatusSyncState = 'loading';
    }

    cfSyncInFlight = (async () => {
      try {
        const [infoRes, ratingRes, statusRes] = await Promise.allSettled([
          needInfo ? fetchCodeforcesJson(`https://codeforces.com/api/user.info?handles=${handle}`) : Promise.resolve(null),
          needRating ? fetchCodeforcesJson(`https://codeforces.com/api/user.rating?handle=${handle}`) : Promise.resolve(null),
          needStatus ? fetchCodeforcesJson(`https://codeforces.com/api/user.status?handle=${handle}&from=1&count=10000`) : Promise.resolve(null)
        ]);

        // 1. User Info
        if (needInfo && infoRes.status === 'fulfilled' && infoRes.value) {
          const infoData = infoRes.value;
          if (infoData.status === 'OK' && Array.isArray(infoData.result) && infoData.result.length > 0) {
            const u = infoData.result[0];
            cfInfoLoaded = true;

            // Avatar (strict HTTPS Codeforces domain check)
            const avatarImg = document.getElementById('cf-avatar-img');
            const safeAvatarUrl = sanitizeCodeforcesAvatarUrl(u.avatar);
            if (avatarImg && safeAvatarUrl && avatarImg.src !== safeAvatarUrl) {
              avatarImg.src = safeAvatarUrl;
            }

            // Rating & official CF color tier per rating box
            const maxRatingEl = document.getElementById('cf-max-rating');
            const maxRatingBox = document.getElementById('cf-max-rating-box');
            const maxRatingNum = Number(u.maxRating);
            if (maxRatingEl && u.maxRating !== undefined && Number.isFinite(maxRatingNum)) {
              maxRatingEl.textContent = String(maxRatingNum);
              if (maxRatingBox) {
                maxRatingBox.className = `cf-rating-box is-max ${getCodeforcesRankClass(maxRatingNum)}`;
              }
            }

            const currRatingEl = document.getElementById('cf-current-rating');
            const currRatingBox = document.getElementById('cf-current-rating-box');
            const currRatingNum = Number(u.rating);
            if (currRatingEl && u.rating !== undefined && Number.isFinite(currRatingNum)) {
              currRatingEl.textContent = String(currRatingNum);
              if (currRatingBox) {
                currRatingBox.className = `cf-rating-box is-current ${getCodeforcesRankClass(currRatingNum)}`;
              }
            }

            // Rank
            const rankTitleEl = document.getElementById('cf-rank-title');
            const rankBadgeEl = document.getElementById('cf-rank-badge');
            if (rankTitleEl && typeof u.rank === 'string' && u.rank.trim()) {
              const cleanRank = u.rank.trim();
              const formattedRank = cleanRank.replace(/\b\w/g, c => c.toUpperCase());
              rankTitleEl.textContent = formattedRank;
              if (rankBadgeEl) {
                const rankSlug = cleanRank.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                rankBadgeEl.className = rankSlug ? `cf-rank-badge rank-${rankSlug}` : 'cf-rank-badge';
              }
            }

            // Org
            const orgEl = document.getElementById('cf-org-badge');
            if (orgEl && typeof u.organization === 'string' && u.organization.trim()) {
              const rawOrg = u.organization.trim();
              const orgText = rawOrg.toUpperCase().includes('GSTU')
                ? rawOrg
                : `${rawOrg} / GSTU`;
              const orgIcon = document.createElement('i');
              orgIcon.className = 'fa-solid fa-building-columns';
              orgIcon.setAttribute('aria-hidden', 'true');
              orgEl.replaceChildren(orgIcon, document.createTextNode(` ${orgText}`));
            }
          }
        }

        // 2. User Rating History (Contests Participated)
        if (needRating) {
          let ratingOk = false;
          if (ratingRes.status === 'fulfilled' && ratingRes.value) {
            const ratingData = ratingRes.value;
            if (ratingData.status === 'OK' && Array.isArray(ratingData.result)) {
              ratingOk = true;
              contestHistoryList = ratingData.result
                .slice()
                .sort((a, b) => (Number(a.ratingUpdateTimeSeconds) || 0) - (Number(b.ratingUpdateTimeSeconds) || 0))
                .map((item, idx) => {
                  const oldR = Number.isFinite(Number(item.oldRating)) ? Number(item.oldRating) : 0;
                  const newR = Number.isFinite(Number(item.newRating)) ? Number(item.newRating) : 0;
                  const rawRank = Number(item.rank);
                  const rawCid = Number(item.contestId);
                  const rawUpdated = Number(item.ratingUpdateTimeSeconds);
                  return {
                    index: idx + 1,
                    contestId: Number.isInteger(rawCid) && rawCid > 0 ? rawCid : 0,
                    contestName: typeof item.contestName === 'string' && item.contestName ? item.contestName : 'Codeforces Contest',
                    rank: Number.isInteger(rawRank) && rawRank > 0 ? rawRank : 0,
                    oldRating: oldR,
                    newRating: newR,
                    delta: newR - oldR,
                    updatedAt: Number.isFinite(rawUpdated) && rawUpdated > 0 && !Number.isNaN(new Date(rawUpdated * 1000).getTime()) ? rawUpdated : 0
                  };
                });
              cfRatingSyncState = 'loaded';

              const contestsEl = document.getElementById('cf-stat-contests');
              if (contestsEl) {
                contestsEl.textContent = String(contestHistoryList.length);
              }
            }
          }
          if (!ratingOk) {
            cfRatingSyncState = contestHistoryList.length > 0 ? 'loaded' : 'error';
          }
        }

        // 3. User Submissions (Status)
        if (needStatus) {
          let statusOk = false;
          if (statusRes.status === 'fulfilled' && statusRes.value) {
            const statusData = statusRes.value;
            if (statusData.status === 'OK' && Array.isArray(statusData.result)) {
              statusOk = true;
              const submissions = statusData.result;
              const liveDateMap = Object.create(null);
              const solvedMap = new Map();
              const langMap = Object.create(null);
              const parsedSubmissions = [];

              submissions.forEach(sub => {
                if (!sub || typeof sub !== 'object') return;
                const ts = Number(sub.creationTimeSeconds);
                const validDate = Number.isFinite(ts) && ts > 0 ? new Date(ts * 1000) : null;
                const hasValidTimestamp = validDate !== null && !Number.isNaN(validDate.getTime());
                let dateKey = '';
                if (hasValidTimestamp) {
                  const y = validDate.getFullYear();
                  const m = String(validDate.getMonth() + 1).padStart(2, '0');
                  const dayNum = String(validDate.getDate()).padStart(2, '0');
                  dateKey = `${y}-${m}-${dayNum}`;
                  liveDateMap[dateKey] = (liveDateMap[dateKey] || 0) + 1;
                }

                const lang = typeof sub.programmingLanguage === 'string' && sub.programmingLanguage
                  ? sub.programmingLanguage
                  : 'Other';
                langMap[lang] = (langMap[lang] || 0) + 1;

                const safeTs = hasValidTimestamp ? ts : 0;
                const problemObj = sub.problem && typeof sub.problem === 'object' ? sub.problem : null;
                const cid = problemObj ? Number(problemObj.contestId) : 0;
                const idx = problemObj && typeof problemObj.index === 'string' ? problemObj.index : '';
                const safeId = Number.isInteger(Number(sub.id)) && Number(sub.id) > 0 ? Number(sub.id) : 0;
                const verdictInfo = formatSubmissionVerdict(sub.verdict);
                const safeName = problemObj && typeof problemObj.name === 'string' && problemObj.name
                  ? problemObj.name
                  : 'Untitled Problem';
                const safeRating = problemObj && typeof problemObj.rating === 'number' && Number.isFinite(problemObj.rating)
                  ? problemObj.rating
                  : null;
                const catInfo = categorizeLanguage(lang);
                const catLang = catInfo.label;

                parsedSubmissions.push({
                  id: safeId,
                  code: getCodeforcesProblemCode(problemObj),
                  name: safeName,
                  contestId: Number.isInteger(cid) && cid > 0 ? cid : 0,
                  index: idx,
                  rating: safeRating,
                  language: catLang,
                  languageKey: catInfo.key,
                  submittedAt: safeTs,
                  dateKey,
                  isOk: verdictInfo.isOk,
                  verdictGroup: verdictInfo.group,
                  verdictLabel: verdictInfo.label,
                  verdictCls: verdictInfo.cls,
                  verdictRaw: verdictInfo.raw,
                  url: getCodeforcesSubmissionUrl(sub)
                });

                if (sub.verdict === 'OK' && problemObj) {
                  const probKey = Number.isInteger(cid) && cid > 0
                    ? `${cid}_${idx}`
                    : `${problemObj.problemsetName || 'gym'}_${problemObj.name || ''}_${idx}`;

                  const existing = solvedMap.get(probKey);
                  if (!existing || safeTs > existing.solvedAt) {
                    solvedMap.set(probKey, {
                      key: probKey,
                      code: getCodeforcesProblemCode(problemObj),
                      name: safeName,
                      contestId: Number.isInteger(cid) && cid > 0 ? cid : 0,
                      index: idx,
                      rating: safeRating,
                      tags: Array.isArray(problemObj.tags) ? problemObj.tags.filter(t => typeof t === 'string') : [],
                      language: catLang,
                      solvedAt: safeTs,
                      url: getCodeforcesProblemUrl(problemObj)
                    });
                  }
                }
              });

              allSubmissionsList = parsedSubmissions.sort((a, b) => b.submittedAt - a.submittedAt || b.id - a.id);
              const byDateMap = new Map();
              allSubmissionsList.forEach(item => {
                if (!item.dateKey) return;
                if (!byDateMap.has(item.dateKey)) {
                  byDateMap.set(item.dateKey, []);
                }
                byDateMap.get(item.dateKey).push(item);
              });
              submissionsByDate = byDateMap;
              cfLiveDateMap = liveDateMap;
              solvedProblemsList = Array.from(solvedMap.values()).sort((a, b) => b.solvedAt - a.solvedAt);
              cfStatusSyncState = 'loaded';

              // Update Exact Solved Count (public API solves + private group offset) across Home & CF tabs
              if (solvedMap.size > 0) {
                const totalSolvedCount = solvedMap.size + CF_PRIVATE_SOLVED_OFFSET;
                updateCodeforcesSolvedCount(totalSolvedCount);
                try {
                  if (window.localStorage) {
                    window.localStorage.setItem(CF_SOLVED_CACHE_KEY, String(totalSolvedCount));
                  }
                } catch {
                  // Ignore storage write errors when browser storage is restricted
                }
              }

              // Update Total Submissions
              const subsEl = document.getElementById('cf-stat-submissions');
              if (subsEl) {
                subsEl.textContent = String(submissions.length);
              }

              // Update Active Days
              const activeDaysCount = Object.keys(liveDateMap).length;
              cfActiveDaysTotal = activeDaysCount;
              const streakEl = document.getElementById('cf-stat-streak');
              if (streakEl) {
                streakEl.textContent = `${activeDaysCount} Days`;
              }

              setStrongPrefixText(
                document.getElementById('cf-footer-submissions'),
                `${submissions.length} total submissions`,
                ' across all problem sets'
              );

              const footerDaysEl = document.getElementById('cf-footer-active-days');
              if (footerDaysEl) {
                const daysStrong = document.createElement('strong');
                daysStrong.textContent = `${activeDaysCount} days`;
                footerDaysEl.replaceChildren(
                  document.createTextNode('Active on '),
                  daysStrong,
                  document.createTextNode(' overall')
                );
              }

              // Re-render Language Breakdown, Topics & Heatmap with freshly fetched live data
              renderCodeforcesLanguages(langMap, submissions.length);
              renderCodeforcesTopics(solvedProblemsList);
              buildSubmissionHeatmap(liveDateMap);
            }
          }
          if (!statusOk) {
            cfStatusSyncState = solvedProblemsList.length > 0 ? 'loaded' : 'error';
          }
        }
      } catch (e) {
        cfStatusSyncState = solvedProblemsList.length > 0 ? 'loaded' : 'error';
        cfRatingSyncState = contestHistoryList.length > 0 ? 'loaded' : 'error';
        console.log('CF live sync notice:', e);
      } finally {
        cfSyncInFlight = null;
      }

      const problemsModalEl = document.getElementById('cf-problems-modal');
      if (problemsModalEl && problemsModalEl.getAttribute('hidden') === null) {
        renderSolvedProblemsList();
      }
      const contestsModalEl = document.getElementById('cf-contests-modal');
      if (contestsModalEl && contestsModalEl.getAttribute('hidden') === null) {
        renderContestsModal();
      }
      const submissionsModalEl = document.getElementById('cf-submissions-modal');
      if (submissionsModalEl && submissionsModalEl.getAttribute('hidden') === null) {
        renderSubmissionsModal(false);
      }
      const calendarModalEl = document.getElementById('cf-calendar-modal');
      if (calendarModalEl && calendarModalEl.getAttribute('hidden') === null) {
        renderCalendarModal();
      }
    })();

    return cfSyncInFlight;
  }

  /**
   * Live LeetCode API Sync
   * Fetches real-time stats for handle RohitAdhikary via public CORS proxy
   */
  async function syncLeetCodeLive() {
    const handle = encodeURIComponent('RohitAdhikary');

    try {
      const data = await fetchJsonWithTimeout(`https://leetcode-api-faisalshohag.vercel.app/${handle}`);
      if (!data || typeof data !== 'object' || Array.isArray(data.errors) || data.status === 'error') return;

      const totalSolved = Number(data.totalSolved);
      const easySolved = Number(data.easySolved);
      const mediumSolved = Number(data.mediumSolved);
      const hardSolved = Number(data.hardSolved);
      const totalEasy = Number(data.totalEasy);
      const totalMedium = Number(data.totalMedium);
      const totalHard = Number(data.totalHard);

      const isValidTotal = Number.isInteger(totalSolved) && totalSolved >= 0;
      const hasValidDataset = totalSolved > 0 || (Number.isFinite(totalEasy) && totalEasy > 0);
      if (!isValidTotal || !hasValidDataset) return;

      // Update total solved count
      const totalSolvedEl = document.getElementById('lc-stat-total');
      if (totalSolvedEl) {
        totalSolvedEl.textContent = String(totalSolved);
      }

      const resolvedTotalEasy = Number.isInteger(totalEasy) && totalEasy > 0 ? totalEasy : 976;
      const resolvedTotalMedium = Number.isInteger(totalMedium) && totalMedium > 0 ? totalMedium : 2148;
      const resolvedTotalHard = Number.isInteger(totalHard) && totalHard > 0 ? totalHard : 991;

      // Update easy solved
      const easyEl = document.getElementById('lc-stat-easy');
      if (easyEl && Number.isInteger(easySolved) && easySolved >= 0) {
        easyEl.textContent = `${easySolved} / ${resolvedTotalEasy}`;
      }

      // Update medium solved
      const medEl = document.getElementById('lc-stat-medium');
      if (medEl && Number.isInteger(mediumSolved) && mediumSolved >= 0) {
        medEl.textContent = `${mediumSolved} / ${resolvedTotalMedium}`;
      }

      // Update hard solved
      const hardEl = document.getElementById('lc-stat-hard');
      if (hardEl && Number.isInteger(hardSolved) && hardSolved >= 0) {
        hardEl.textContent = `${hardSolved} / ${resolvedTotalHard}`;
      }

      // Update progress bars with actual percentages using matching denominators
      const easyBar = document.getElementById('lc-bar-easy');
      if (easyBar && Number.isInteger(easySolved) && easySolved >= 0) {
        const pct = (easySolved / resolvedTotalEasy) * 100;
        easyBar.style.width = (easySolved > 0 ? Math.max(2, Math.min(100, pct)) : 0) + '%';
      }
      const medBar = document.getElementById('lc-bar-medium');
      if (medBar && Number.isInteger(mediumSolved) && mediumSolved >= 0) {
        const pct = (mediumSolved / resolvedTotalMedium) * 100;
        medBar.style.width = (mediumSolved > 0 ? Math.max(2, Math.min(100, pct)) : 0) + '%';
      }
      const hardBar = document.getElementById('lc-bar-hard');
      if (hardBar && Number.isInteger(hardSolved) && hardSolved >= 0) {
        const pct = (hardSolved / resolvedTotalHard) * 100;
        hardBar.style.width = (hardSolved > 0 ? Math.max(2, Math.min(100, pct)) : 0) + '%';
      }
    } catch (e) {
      console.log('LeetCode live sync notice:', e);
    }
  }

  function openModalDialog(modalEl, triggerEl, focusEl, getSyncState, renderFn) {
    if (!modalEl) return;
    const prevTimer = modalCloseTimers.get(modalEl);
    if (prevTimer) {
      clearTimeout(prevTimer);
      modalCloseTimers.delete(modalEl);
    }
    if (modalEl.classList) modalEl.classList.remove('is-closing');
    closeMobileMenu();
    modalEl.removeAttribute('hidden');
    if (document.body && document.body.style) {
      document.body.style.overflow = 'hidden';
    }
    if (!activeModals.some(m => m.modalEl === modalEl)) {
      activeModals.push({ modalEl, triggerEl });
    }
    const syncState = getSyncState();
    if (syncState === 'idle' || syncState === 'error') {
      syncCodeforcesLive();
    }
    renderFn();
    if (focusEl && typeof focusEl.focus === 'function') {
      focusEl.focus();
    }
  }

  function bindModalDialog({ triggerEl, modalEl, closeEl, focusEl, getSyncState, renderFn }) {
    if (triggerEl && modalEl) {
      triggerEl.addEventListener('click', () => {
        openModalDialog(modalEl, triggerEl, focusEl, getSyncState, renderFn);
      });
      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl) {
          closeModalDialog(modalEl);
        }
      });
    }
    if (closeEl && modalEl) {
      closeEl.addEventListener('click', () => closeModalDialog(modalEl));
    }
  }

  const problemSearchInput = document.getElementById('cf-problem-search');
  const problemRatingFilter = document.getElementById('cf-problem-rating-filter');
  const problemSortSelect = document.getElementById('cf-problem-sort');

  const problemsModalEl = document.getElementById('cf-problems-modal');
  const openProblemsForTopic = (topicKey, triggerEl) => {
    problemTopicFilter = topicKey || 'all';
    if (problemSearchInput) problemSearchInput.value = '';
    if (problemRatingFilter) problemRatingFilter.value = 'all';
    if (problemSortSelect) problemSortSelect.value = 'recent';
    openModalDialog(
      problemsModalEl,
      triggerEl || document.getElementById('cf-solved-trigger'),
      problemSearchInput,
      () => cfStatusSyncState,
      renderSolvedProblemsList
    );
  };

  bindModalDialog({
    triggerEl: document.getElementById('cf-solved-trigger'),
    modalEl: problemsModalEl,
    closeEl: document.getElementById('cf-problems-close'),
    focusEl: problemSearchInput,
    getSyncState: () => cfStatusSyncState,
    renderFn: () => {
      problemTopicFilter = 'all';
      renderSolvedProblemsList();
    }
  });
  const probTopicClearBtn = document.getElementById('cf-prob-topic-clear');
  if (probTopicClearBtn) {
    probTopicClearBtn.addEventListener('click', () => {
      problemTopicFilter = 'all';
      renderSolvedProblemsList();
      if (problemSearchInput && typeof problemSearchInput.focus === 'function') {
        problemSearchInput.focus();
      }
    });
  }
  document.querySelectorAll('#cf-topic-bars .topic-row-clickable[data-topic-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      openProblemsForTopic(btn.getAttribute('data-topic-key') || 'all', btn);
    });
  });
  if (problemSearchInput) problemSearchInput.addEventListener('input', renderSolvedProblemsList);
  if (problemRatingFilter) problemRatingFilter.addEventListener('change', renderSolvedProblemsList);
  if (problemSortSelect) problemSortSelect.addEventListener('change', renderSolvedProblemsList);

  const contestFilterSelect = document.getElementById('cf-contest-filter');
  const contestSortSelect = document.getElementById('cf-contest-sort');

  bindModalDialog({
    triggerEl: document.getElementById('cf-contests-trigger'),
    modalEl: document.getElementById('cf-contests-modal'),
    closeEl: document.getElementById('cf-contests-close'),
    focusEl: contestFilterSelect,
    getSyncState: () => cfRatingSyncState,
    renderFn: renderContestsModal
  });
  if (contestFilterSelect) contestFilterSelect.addEventListener('change', renderContestsModal);
  if (contestSortSelect) contestSortSelect.addEventListener('change', renderContestsModal);

  const submissionSearchInput = document.getElementById('cf-submission-search');
  const submissionFilterSelect = document.getElementById('cf-submission-filter');
  const submissionSortSelect = document.getElementById('cf-submission-sort');
  const submissionsModalEl = document.getElementById('cf-submissions-modal');
  const submissionsCloseBtn = document.getElementById('cf-submissions-close');

  const openSubmissions = (triggerEl, langKey = 'all') => {
    submissionLanguageFilter = langKey || 'all';
    if (langKey !== 'all') {
      if (submissionSearchInput) submissionSearchInput.value = '';
      if (submissionFilterSelect) submissionFilterSelect.value = 'all';
      if (submissionSortSelect) submissionSortSelect.value = 'recent';
    }
    openModalDialog(
      submissionsModalEl,
      triggerEl,
      submissionSearchInput,
      () => cfStatusSyncState,
      () => renderSubmissionsModal(true)
    );
  };

  function openSubmissionsForLanguage(langKey, triggerEl) {
    openSubmissions(triggerEl || document.getElementById('cf-submissions-trigger'), langKey);
  }

  const subLangClearBtn = document.getElementById('cf-sub-lang-clear');
  if (subLangClearBtn) {
    subLangClearBtn.addEventListener('click', () => {
      submissionLanguageFilter = 'all';
      renderSubmissionsModal(true);
      if (submissionSearchInput && typeof submissionSearchInput.focus === 'function') {
        submissionSearchInput.focus();
      }
    });
  }

  document.querySelectorAll('#cf-lang-list .lang-item-clickable[data-lang-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      openSubmissionsForLanguage(btn.getAttribute('data-lang-key') || 'all', btn);
    });
  });
  document.querySelectorAll('#cf-lang-bar-container .lang-bar-fill[data-lang-key]').forEach(bar => {
    bar.addEventListener('click', () => {
      openSubmissionsForLanguage(bar.getAttribute('data-lang-key') || 'all', bar);
    });
    bar.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openSubmissionsForLanguage(bar.getAttribute('data-lang-key') || 'all', bar);
      }
    });
  });

  const submissionsTrigger = document.getElementById('cf-submissions-trigger');
  const activeDaysTrigger = document.getElementById('cf-active-days-trigger');
  const calendarModalEl = document.getElementById('cf-calendar-modal');
  const calendarCloseBtn = document.getElementById('cf-calendar-close');
  const calPrevBtn = document.getElementById('cf-cal-prev');
  const calNextBtn = document.getElementById('cf-cal-next');
  const calLatestBtn = document.getElementById('cf-cal-latest');

  if (submissionsTrigger && submissionsModalEl) {
    submissionsTrigger.addEventListener('click', () => openSubmissions(submissionsTrigger));
  }
  if (activeDaysTrigger && calendarModalEl) {
    activeDaysTrigger.addEventListener('click', () => openCalendarModalOnDate(null, activeDaysTrigger));
  }
  if (calendarModalEl) {
    calendarModalEl.addEventListener('click', (e) => {
      if (e.target === calendarModalEl) {
        closeModalDialog(calendarModalEl);
      }
    });
  }
  if (calendarCloseBtn && calendarModalEl) {
    calendarCloseBtn.addEventListener('click', () => closeModalDialog(calendarModalEl));
  }
  if (calPrevBtn) {
    calPrevBtn.addEventListener('click', () => {
      calendarViewMonth -= 1;
      if (calendarViewMonth < 0) {
        calendarViewMonth = 11;
        calendarViewYear -= 1;
      }
      renderCalendarModal();
    });
  }
  if (calNextBtn) {
    calNextBtn.addEventListener('click', () => {
      if (isAtOrAfterPresentMonth(calendarViewYear, calendarViewMonth)) return;
      calendarViewMonth += 1;
      if (calendarViewMonth > 11) {
        calendarViewMonth = 0;
        calendarViewYear += 1;
      }
      renderCalendarModal();
    });
  }
  if (calLatestBtn) {
    calLatestBtn.addEventListener('click', () => {
      const latestKey = getLatestActiveDateKey(getActiveCalendarDateMap());
      if (latestKey) selectCalendarDate(latestKey);
    });
  }
  document.querySelectorAll('.cf-cal-filter-pill[data-cal-verdict]').forEach(pill => {
    pill.addEventListener('click', () => {
      calendarVerdictFilter = pill.getAttribute('data-cal-verdict') || 'all';
      renderCalendarDaySubmissions();
    });
  });
  if (submissionsModalEl) {
    submissionsModalEl.addEventListener('click', (e) => {
      if (e.target === submissionsModalEl) {
        closeModalDialog(submissionsModalEl);
      }
    });
  }
  if (submissionsCloseBtn && submissionsModalEl) {
    submissionsCloseBtn.addEventListener('click', () => closeModalDialog(submissionsModalEl));
  }
  if (submissionSearchInput) submissionSearchInput.addEventListener('input', () => renderSubmissionsModal(true));
  if (submissionFilterSelect) submissionFilterSelect.addEventListener('change', () => renderSubmissionsModal(true));
  if (submissionSortSelect) submissionSortSelect.addEventListener('change', () => renderSubmissionsModal(true));

  document.querySelectorAll('.cf-sub-pill[data-verdict]').forEach(pill => {
    pill.addEventListener('click', () => {
      const targetVerdict = pill.getAttribute('data-verdict') || 'all';
      if (submissionFilterSelect) {
        submissionFilterSelect.value = targetVerdict;
      }
      renderSubmissionsModal(true);
    });
  });

  // Trigger live sync in background
  syncCodeforcesLive();
  syncLeetCodeLive();

  // Outside-click close for mobile menu
  document.addEventListener('click', (e) => {
    if (navMenu && navMenu.classList.contains('open') && headerEl && !headerEl.contains(e.target)) {
      closeMobileMenu();
    }
  });

  function getFocusableElements(container) {
    if (!container) return [];
    const selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(container.querySelectorAll(selector)).filter(el => el.offsetParent !== null);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (activeModals.length > 0) {
        closeModalDialog(activeModals[activeModals.length - 1].modalEl);
      } else if (amaterasuIsOpen && typeof amaterasuFinishFn === 'function') {
        amaterasuFinishFn();
      } else {
        closeMobileMenu();
      }
      return;
    }

    if (e.key === 'Tab' && activeModals.length > 0) {
      const topModal = activeModals[activeModals.length - 1].modalEl;
      const focusable = getFocusableElements(topModal);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !topModal.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !topModal.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
  });
});
