/* MADE BY G® — main.js
   GSAP-driven interactions: preloader, smooth scroll, reveals,
   marquee, menu, cursor, magnetic elements, parallax. */

(() => {
  'use strict';

  gsap.registerPlugin(ScrollTrigger);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const EASE = 'expo.out';

  /* ---------- Smooth scroll (Lenis) ---------- */

  let lenis = null;
  if (!reduceMotion) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
  };

  /* ---------- Split text into chars ---------- */

  document.querySelectorAll('[data-split]').forEach((el) => {
    const nodes = [...el.childNodes];
    el.textContent = '';
    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split('').forEach((ch) => {
          const span = document.createElement('span');
          span.className = 'char';
          span.innerHTML = ch === ' ' ? '&nbsp;' : ch;
          el.appendChild(span);
        });
      } else {
        node.classList?.add('char');
        el.appendChild(node);
      }
    });
  });

  /* ---------- Split about statement into words ---------- */

  document.querySelectorAll('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
  });

  /* ---------- Preloader + hero intro ---------- */

  const preloader = document.getElementById('preloader');
  const countEl = document.getElementById('preloaderCount');
  const heroChars = document.querySelectorAll('.hero__title .char');

  const heroIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    tl.to(heroChars, { y: 0, duration: 1.3, stagger: 0.035 })
      .to('.hero [data-reveal]', { opacity: 1, y: 0, duration: 1, stagger: 0.12 }, '-=0.9');
    return tl;
  };

  if (reduceMotion) {
    preloader.remove();
    gsap.set(heroChars, { y: 0 });
    gsap.set('.hero [data-reveal]', { opacity: 1, y: 0 });
  } else {
    const progress = { v: 0 };
    const tl = gsap.timeline();
    tl.to('.preloader__word', { y: 0, duration: 0.9, ease: EASE })
      .to(progress, {
        v: 100,
        duration: 1.6,
        ease: 'power2.inOut',
        onUpdate: () => {
          countEl.textContent = Math.round(progress.v);
          document.getElementById('preloaderBar').style.width = progress.v + '%';
        },
      }, '-=0.4')
      .to('.preloader__inner, .preloader__bar', { opacity: 0, duration: 0.4, ease: 'power2.out' })
      .to(preloader, {
        yPercent: -100,
        duration: 1,
        ease: 'expo.inOut',
        onComplete: () => preloader.remove(),
      }, '-=0.1')
      .add(heroIntro(), '-=0.45');
  }

  /* ---------- Scroll reveals ---------- */

  if (!reduceMotion) {
    document.querySelectorAll('section [data-reveal], .contact [data-reveal]').forEach((el) => {
      if (el.closest('.hero')) return;
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 1.1,
        ease: EASE,
        scrollTrigger: { trigger: el, start: 'top 88%' },
      });
    });

    document.querySelectorAll('.section-title [data-split], .contact__line [data-split]').forEach((el) => {
      gsap.to(el.querySelectorAll('.char'), {
        y: 0,
        duration: 1.1,
        ease: EASE,
        stagger: 0.025,
        scrollTrigger: { trigger: el, start: 'top 90%' },
      });
    });

    /* About statement: words light up as you scroll */
    document.querySelectorAll('[data-words]').forEach((el) => {
      gsap.to(el.querySelectorAll('.w'), {
        opacity: 1,
        stagger: 0.06,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
    });

    /* Parallax on imagery */
    document.querySelectorAll('.work-card__media img, [data-parallax] img').forEach((img) => {
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  } else {
    gsap.set('[data-reveal]', { opacity: 1, y: 0 });
    gsap.set('.char', { y: 0 });
    gsap.set('[data-words] .w', { opacity: 1 });
  }

  /* ---------- Stat counters ---------- */

  document.querySelectorAll('[data-counter]').forEach((el) => {
    const end = +el.dataset.counter;
    if (reduceMotion) { el.textContent = end; return; }
    const obj = { v: 0 };
    gsap.to(obj, {
      v: end,
      duration: 1.8,
      ease: 'power3.out',
      onUpdate: () => { el.textContent = Math.round(obj.v); },
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });

  /* ---------- Marquee ---------- */

  const track = document.getElementById('marqueeTrack');
  if (track) {
    const group = track.querySelector('.marquee__group');
    for (let i = 0; i < 3; i++) track.appendChild(group.cloneNode(true));
    if (!reduceMotion) {
      const loop = gsap.to(track, {
        x: () => -group.offsetWidth,
        duration: 22,
        ease: 'none',
        repeat: -1,
        modifiers: { x: (x) => (parseFloat(x) % group.offsetWidth) + 'px' },
      });
      ScrollTrigger.create({
        trigger: '.marquee',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => loop.timeScale(self.direction >= 0 ? 1 : -1),
      });
    }
  }

  /* ---------- Header: hide on scroll down ---------- */

  const header = document.getElementById('header');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 40);
      if (y > 140 && y > lastY && !menuOpen) header.classList.add('is-hidden');
      else header.classList.remove('is-hidden');
      lastY = y;
    },
  });

  /* ---------- Fullscreen menu ---------- */

  const menu = document.getElementById('menu');
  const burger = document.getElementById('burger');
  let menuOpen = false;

  gsap.set('.menu__bg', { y: '-100%' });
  gsap.set('.menu__nav', { opacity: 0 });

  const menuTl = gsap.timeline({
    paused: true,
    defaults: { ease: 'expo.inOut' },
    onReverseComplete: () => {
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
    },
  })
    .to('.menu__bg', { y: '0%', duration: 0.8 })
    .to('.menu__nav', { opacity: 1, duration: 0.4, ease: 'power2.out' }, '-=0.45')
    .to('.menu__word', { y: 0, duration: 0.9, ease: EASE, stagger: 0.07 }, '<')
    .to('.menu__footer', { opacity: 1, duration: 0.5, ease: 'power2.out' }, '-=0.5');

  const toggleMenu = (open) => {
    menuOpen = open;
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    if (open) {
      menu.classList.add('is-open');
      menu.setAttribute('aria-hidden', 'false');
      menuTl.timeScale(1).play();
      lenis?.stop();
    } else {
      menuTl.timeScale(1.5).reverse(); // .is-open is removed in onReverseComplete
      lenis?.start();
    }
  };

  burger.addEventListener('click', () => toggleMenu(!menuOpen));

  /* ---------- Anchor navigation ---------- */

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = a.getAttribute('href');
      if (target.length < 2) return;
      e.preventDefault();
      const wasOpen = menuOpen;
      if (wasOpen) toggleMenu(false);
      setTimeout(() => scrollTo(target), wasOpen ? 500 : 0);
    });
  });
  document.getElementById('backToTop').addEventListener('click', () => scrollTo('#top'));

  /* ---------- Custom cursor ---------- */

  if (!isTouch && !reduceMotion) {
    const cursor = document.getElementById('cursor');
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
    window.addEventListener('mousemove', (e) => { xTo(e.clientX); yTo(e.clientY); });

    document.querySelectorAll('[data-cursor="view"]').forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-view'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-view'));
    });
    document.querySelectorAll('a:not([data-cursor]), button').forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
    });
  } else {
    document.getElementById('cursor').remove();
  }

  /* ---------- Magnetic elements ---------- */

  if (!isTouch && !reduceMotion) {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.35);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- Local time ---------- */

  const timeEl = document.getElementById('localTime');
  const tick = () => {
    timeEl.textContent = new Date().toLocaleTimeString('en-US', {
      timeZone: 'America/Los_Angeles',
      hour12: false,
    });
  };
  tick();
  setInterval(tick, 1000);
})();
