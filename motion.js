/* Kinetic type and photography for Anton Zhu. The no-JS layout stays readable. */
(() => {
  'use strict';
  const html = document.documentElement;
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const dismiss = () => {
    clearTimeout(window.openingBailout);
    html.classList.remove('open-film', 'film-live');
  };
  if (!window.gsap || !window.ScrollTrigger) return dismiss();
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const playButton = $('.replay-intro');
  const film = $('.overture');
  const ease = 'power4.out';
  const standard = 'power3.out';
  const wipe = 'power3.inOut';
  const open = 'inset(0% 0% 0% 0%)';
  const below = 'inset(0% 0% 100% 0%)';
  const left = 'inset(0% 100% 0% 0%)';
  const full = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
  const folded = 'polygon(0% -13%, 100% 0%, 100% 0%, 0% -13%)';

  // The intact accessible heading lives on the parent. Only its painted letters move.
  function split(element) {
    if ($('.glyph', element)) return;
    const letters = [...element.textContent].map(char => {
      const node = document.createElement('span');
      node.className = 'glyph' + (char === ' ' ? ' space' : char === '.' ? ' dot' : '');
      node.setAttribute('aria-hidden', 'true');
      node.textContent = char === ' ' ? '\u00a0' : char;
      return node;
    });
    element.replaceChildren(...letters);
  }

  const topEntry = html.classList.contains('open-film') && !location.hash && scrollY < 3;
  // On a direct chapter URL, restore the anchor if a font or trigger refresh
  // returned the viewport to the top. Leave user scrolling and Back/Forward alone.
  const initialHash = location.hash;
  if (initialHash && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    const target = document.getElementById(initialHash.slice(1));
    if (target) window.addEventListener('load', () => requestAnimationFrame(() => {
      if (location.hash === initialHash && scrollY < 2 && target.getBoundingClientRect().top > innerHeight / 2) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
        ScrollTrigger.update();
      }
    }), { once: true });
  }
  const media = gsap.matchMedia();
  let first = true;
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const mobile = () => window.innerWidth <= 700;
    const hero = $('.hero');
    const lines = all('.name-line', hero);
    const mark = $('.opening-logo');
    const corners = all('.viewfinder i');
    const heroParts = [
      ...all('.glyph, .photo-stage, .backtype, .light, .line-content, .hero-actions > *, .slide-info, .slide-controls', hero),
      ...all('.main-nav a, .nav-actions > *, .metric, .metric-divider, .overture *, .topbar .brand')
    ];
    let intro = null;
    let safety = 0;
    let replayRequest = 0;
    let initialWidth = innerWidth;
    const liveTweens = new Set();
    const descendants = new WeakMap();
    const chapterTimes = new WeakMap();
    const abort = new AbortController();
    const { signal } = abort;
    const on = (target, event, handler) => target.addEventListener(event, handler, { signal, passive: true });
    const wipeProps = 'clipPath,transform,transformOrigin';
    const track = (node, tl) => {
      liveTweens.add(tl);
      descendants.set(node, tl);
      tl.eventCallback('onComplete', () => {
        liveTweens.delete(tl);
        descendants.delete(node);
      });
      return tl;
    };
    const rise = { yPercent: 118, skewY: 4, transformOrigin: '0 0' };
    const upright = { yPercent: 0, skewY: 0, ease, clearProps: wipeProps };

    function finishIntro() {
      clearTimeout(safety);
      if (intro) {
        intro.kill();
        intro = null;
        gsap.set([...heroParts, ...all('.name-line .glyph')], { clearProps: wipeProps });
      }
      dismiss();
    }

    function rollMetrics(tl, at) {
      tl.fromTo('.metric', { yPercent: 55, clipPath: below }, {
        yPercent: 0, clipPath: open, duration: 1.08, ease, stagger: .12
      }, at);
      tl.fromTo('.metric-divider', { scale: 0, rotation: -90 }, {
        scale: 1, rotation: 0, duration: 1.12, ease, stagger: .12
      }, at + .08);
    }

    function playIntro() {
      if (intro) finishIntro();
      clearTimeout(window.openingBailout);
      html.classList.add('open-film', 'film-live');
      const start = mark.getBoundingClientRect();
      const end = $('.brand svg').getBoundingClientRect();
      const navItems = all('.main-nav a, .nav-actions > *').filter(n => n.offsetWidth);
      const focus = mobile() ? .15 : .21;
      const tl = intro = gsap.timeline({ defaults: { ease }, onComplete: finishIntro });
      // Viewfinder locks onto the wordmark. The mark then travels to the actual logo.
      tl.fromTo(corners, {
        x: i => (i === 0 || i === 3 ? 1 : -1) * innerWidth * focus,
        y: i => (i < 2 ? 1 : -1) * innerHeight * .20
      }, { x: 0, y: 0, ease: 'power3.inOut', duration: 1.05 }, 0)
        .fromTo('.opening-logo path', { yPercent: 135, skewX: -17, scaleY: .48, transformOrigin: '50% 100%' },
          { yPercent: 0, skewX: 0, scaleY: 1, duration: .81, stagger: .09 }, .015)
        .fromTo('.slate-label span', { yPercent: 110 }, { yPercent: 0, duration: .66, stagger: .08 }, .14)
        .to('.slate-label span', { yPercent: -110, duration: .44, ease: 'power2.in' }, .76)
        .to(corners, { y: i => (i < 2 ? -1 : 1) * innerHeight * .2, duration: .52, ease: 'power3.in' }, .84)
        .to(mark, { x: end.x - start.x, y: end.y - start.y, scale: end.width / start.width,
          duration: 1.26, ease: 'power3.inOut' }, .72)
        .to('.shutter-ink', { yPercent: i => i ? 9 : -9, duration: .64, ease: wipe }, .98)
        .to('.shutter', { yPercent: i => i ? 102 : -102, duration: 1.12, ease: wipe }, .99)
        .call(dismiss, null, 2.12);

      // The photograph opens from the lens. The resting portrait keeps its CSS framing.
      tl.fromTo('.photo-stage', {
        scale: 1.31, xPercent: 4, transformOrigin: '66% 42%'
      }, { scale: 1, xPercent: 0, duration: 2.26, ease: 'power3.out' }, 1.22)
        .fromTo('.backtype', { clipPath: left }, { clipPath: open, duration: 1.85, ease: wipe }, 1.29)
        .fromTo('.light', { scale: .2, yPercent: 62 }, { scale: 1, yPercent: 0, duration: 1.72, stagger: .08 }, 1.38);

      lines.forEach((line, index) => {
        tl.fromTo(all('.glyph:not(.dot)', line), {
          yPercent: 128, xPercent: index ? 44 : -38, scaleY: .25, scaleX: 1.18, skewX: -10, rotation: 7,
          transformOrigin: '10% 100%'
        }, { yPercent: 0, xPercent: 0, scaleX: 1, scaleY: 1, skewX: 0, rotation: 0,
          duration: 1.37, stagger: .075 }, 1.34 + index * .24);
      });
      tl.fromTo('.name-line .dot', { yPercent: 46, xPercent: 52, scaleX: 3.2, scaleY: .08, transformOrigin: '100% 94%' },
        { yPercent: 0, xPercent: 0, scaleX: 1, scaleY: 1, duration: 1.1 }, 2.02)
        .fromTo(navItems, { yPercent: -150 }, { yPercent: 0, duration: 1, stagger: .069 }, 1.62)
        .fromTo('.hero-content .line-content', rise, { ...upright, duration: 1.09, stagger: .125 }, 2.06)
        .fromTo('.hero-actions > *', { x: -28, clipPath: left },
          { x: 0, clipPath: open, duration: 1.11, stagger: .16, ease: 'power3.out' }, 2.4)
        .fromTo('.slide-info, .slide-controls', { y: 46, clipPath: below },
          { y: 0, clipPath: open, duration: 1.03, stagger: .15 }, 2.24);
      rollMetrics(tl, 2.48);
      safety = setTimeout(finishIntro, 5600);
    }

    function replay() {
      $('.menu-toggle').click();
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (location.hash) history.replaceState(history.state, '', '#top');
      $('.brand').focus({ preventScroll: true });
      cancelAnimationFrame(replayRequest);
      replayRequest = requestAnimationFrame(playIntro);
    }

    function chapters() {
      const headings = all('.section-heading, .footer-inner');
      for (const heading of headings) {
        const title = $('.chapter-name', heading);
        const letters = all('.glyph', title);
        const label = $('.chapter-label', heading);
        const caption = $('.section-description', heading);
        const contacts = all('.contact-item', heading);
        const section = heading.closest('section, footer');
        const timing = { started: null };
        chapterTimes.set(section, timing);
        const tl = gsap.timeline({ paused: true });
        // The first movement is the large type; the ordinal, rule and caption follow it.
        tl.fromTo(letters, {
          yPercent: 120, xPercent: -57, skewX: -11, scaleY: .42, rotation: 5, transformOrigin: '0 100%'
        }, {
          yPercent: 0, xPercent: 0, skewX: 0, scaleY: 1, rotation: 0, ease, duration: 1.26,
          stagger: { amount: .43, from: 'start' }, clearProps: wipeProps
        }, 0)
          .fromTo($('.chapter-id', label), { clipPath: below, y: 12 },
            { clipPath: open, y: 0, duration: .75, ease, clearProps: wipeProps }, .18)
          .fromTo($('i', label), { scaleX: 0 }, { scaleX: 1, duration: .84, ease, clearProps: wipeProps }, .19)
          .fromTo($('.line-content', label), rise, { ...upright, duration: .86 }, .32);
        if (caption) tl.fromTo(caption, { y: 30, clipPath: below },
          { y: 0, clipPath: open, duration: 1.02, ease: standard, clearProps: wipeProps }, .43);
        if (contacts.length) tl.fromTo(contacts, { clipPath: left, x: -46 },
          { clipPath: open, x: 0, duration: 1.1, stagger: .14, ease, clearProps: wipeProps }, .62);
        ScrollTrigger.create({
          trigger: heading, start: 'top 94%', once: true,
          onEnter: () => {
            if (timing.started !== null) return;
            timing.started = performance.now();
            if (heading.getBoundingClientRect().bottom < 0) tl.progress(1);
            else tl.play();
          }
        });
      }
    }

    // Keep separate batches for each grid. Later rows begin as they reach the viewport.
    function batch(selector, kind) {
      const items = all(selector);
      const graphic = kind === 'video' || kind === 'personal';
      const hidden = graphic ? folded : below;
      gsap.set(items, { clipPath: hidden });
      ScrollTrigger.batch(items, {
        start: 'top 96%', once: true, batchMax: 3, interval: .09,
        onEnter: nodes => {
          const stamp = performance.now();
          const elapsed = section => {
            const entry = chapterTimes.get(section);
            return entry?.started != null ? (stamp - entry.started) / 1000 : 2;
          };
          nodes.forEach((node, index) => {
            if (node.getBoundingClientRect().bottom < 0 || node.contains(document.activeElement)) {
              gsap.set(node, { clearProps: wipeProps });
              return;
            }
            const wait = Math.max(0, .61 - elapsed(node.closest('section'))) + index * .165;
            const tl = track(node, gsap.timeline({ delay: wait }));
            if (graphic) {
              const image = $('.video-image, .personal-screenshot', node);
              const copy = $('.video-card-copy, .personal-copy', node);
              const button = $('.video-play', node);
              tl.fromTo(node, { y: mobile() ? 44 : 90, clipPath: folded },
                { y: 0, clipPath: full, ease: 'power3.out', duration: 1.24, clearProps: wipeProps }, 0)
                .fromTo(image, { scale: 1.23, yPercent: -6, transformOrigin: '50% 44%' },
                  { scale: 1, yPercent: 0, ease, duration: 1.82, clearProps: wipeProps }, 0)
                .fromTo(copy, { yPercent: 68 }, { yPercent: 0, duration: 1.06, ease, clearProps: wipeProps }, .3);
              if (button) tl.fromTo(button, { clipPath: 'circle(0% at 50% 50%)' },
                { clipPath: 'circle(72% at 50% 50%)', ease, duration: .79, clearProps: 'clipPath' }, .47);
            } else {
              tl.fromTo(node, { clipPath: below, y: 54 },
                { clipPath: open, y: 0, duration: 1.18, ease: standard, clearProps: wipeProps }, 0);
              if (kind === 'project') {
                tl.fromTo($('summary', node), { x: -62 },
                  { x: 0, ease, duration: 1.08, clearProps: wipeProps }, 0);
                if (node.open) projectBody(tl, node, .26);
              }
            }
          });
        }
      });
    }

    function projectBody(tl, node, t) {
      tl.fromTo($('.case-art', node), { clipPath: left },
        { clipPath: open, duration: 1.08, ease: standard, clearProps: wipeProps }, t)
        .fromTo($('.art-title', node), { yPercent: 62, scaleY: .62, transformOrigin: '0 100%' },
          { yPercent: 0, scaleY: 1, duration: 1.23, ease, clearProps: wipeProps }, t + .09)
        .fromTo(all('.case-content > *', node), { clipPath: below, y: 26 },
          { clipPath: open, y: 0, stagger: .085, duration: .9, ease, clearProps: wipeProps }, t + .08);
    }

    try {
      [...lines, ...all('.chapter-name')].forEach(split);
      playButton.hidden = false;
      on(playButton, 'click', replay);
      on(window, 'scroll', () => { if (intro && scrollY > 6) finishIntro(); });
      on(document, 'keydown', e => { if (intro && ['Escape', 'Tab', 'PageDown', ' '].includes(e.key)) finishIntro(); });
      on(document, 'pointerdown', () => { if (intro) finishIntro(); });
      on(window, 'pagehide', finishIntro);
      on(window, 'resize', () => {
        if (intro && Math.abs(innerWidth - initialWidth) > 15) finishIntro();
        initialWidth = innerWidth;
      });
      on(window, 'hashchange', () => { if (intro && location.hash !== '#top') finishIntro(); });
      on(document, 'focusin', event => {
        const parent = event.target.closest('.video-card,.project,.personal-card,.capabilities > div,.timeline article');
        if (parent) {
          descendants.get(parent)?.progress(1);
          gsap.set(parent, { clearProps: wipeProps });
        }
      });
      if (topEntry && first) playIntro();
      else dismiss();
      first = false;
      chapters();
      batch('.project', 'project');
      batch('.video-card', 'video');
      batch('.personal-card', 'personal');
      batch('.timeline article, .capabilities > div', 'info');

      // Separate the portrait and text planes on exit, with native scroll and no pinning.
      const depth = gsap.timeline({ scrollTrigger: {
        trigger: hero, start: 'top top', end: 'bottom top', scrub: .64, invalidateOnRefresh: true
      }});
      depth.to('.hero-art', { yPercent: 10, ease: 'none' }, 0)
        .to('.hero-content', { yPercent: -8, ease: 'none' }, 0);

      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(refresh);
        refresh = requestAnimationFrame(() => ScrollTrigger.refresh());
      });
      let refresh = 0;
      observer.observe($('.projects'));
      if (document.fonts) on(document.fonts, 'loadingdone', () => ScrollTrigger.refresh());
      all('.project').forEach(project => {
        on(project, 'toggle', () => {
          if (project.open && !descendants.has(project) && project.getBoundingClientRect().top < innerHeight) {
            const body = $('.project-body', project);
            descendants.get(body)?.progress(1);
            projectBody(track(body, gsap.timeline()), project, 0);
          }
        });
      });
      return () => {
        abort.abort();
        cancelAnimationFrame(refresh);
        cancelAnimationFrame(replayRequest);
        observer.disconnect();
        for (const tl of liveTweens) tl.progress(1).kill();
        finishIntro();
        playButton.hidden = true;
      };
    } catch (error) {
      finishIntro();
      console.error('Motion initialization failed', error);
    }
  });
  if (!topEntry) dismiss();
})();
