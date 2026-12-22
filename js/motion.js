/* ==========================================================================
   motion.js — GSAP 3.12 + ScrollTrigger 9-World Cinematic Scroll Choreography
   Zero-build, GPU-composited, prefers-reduced-motion aware
   ========================================================================== */

export function initMotion({ worlds3d, activateWorld }) {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return null;
  if (window.innerWidth <= 1024) return null;

  gsap.registerPlugin(ScrollTrigger);

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Top Luminous Scroll Progress Bar (scrubbed 60 FPS across all 9 worlds)
  const progBar = document.querySelector('#scroll-progress');
  if (progBar) {
    gsap.fromTo(
      progBar,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2,
        },
      }
    );
  }

  // 2. Hero World 01 — Buttery GSAP-scrubbed 3-Stage Monitor Push-In + Dock Entrance
  const heroSec = document.querySelector('[data-world="hero"]');
  if (heroSec) {
    ScrollTrigger.create({
      trigger: heroSec,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reduced ? false : 0.45,
      onUpdate: (self) => {
        if (typeof worlds3d.setHeroScrollProgress === 'function') {
          worlds3d.setHeroScrollProgress(self.progress);
        }
      },
    });

    if (!reduced) {
      const hudPills = document.querySelectorAll('.hud-top .pill');
      const heroDock = heroSec.querySelectorAll('.hero-pure-dock .pill');
      gsap.from(hudPills, {
        y: -14,
        opacity: 0,
        duration: 0.55,
        stagger: 0.035,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      if (heroDock.length) {
        gsap.from(heroDock, {
          y: 18,
          opacity: 0,
          duration: 0.65,
          delay: 0.18,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }
    }
  }

  // 3. Per-World ScrollTrigger: Active World Switching + 3D Camera Micro-Dolly + Staggered Card Choreography
  const sections = Array.from(document.querySelectorAll('[data-world]'));
  sections.forEach((sec) => {
    const worldKey = sec.dataset.world;
    if (!worldKey) return;

    ScrollTrigger.create({
      trigger: sec,
      start: 'top 52%',
      end: 'bottom 48%',
      onEnter: () => activateWorld(worldKey),
      onEnterBack: () => activateWorld(worldKey),
    });

    // Smooth camera dolly parallax as user scrolls through each 3D stage (Worlds 02-09)
    if (!reduced && worldKey !== 'hero' && typeof worlds3d.setScrollParallax === 'function') {
      const proxy = { v: -1 };
      gsap.fromTo(
        proxy,
        { v: -1 },
        {
          v: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sec,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
            onUpdate: () => {
              if (worlds3d.activeKey === worldKey) {
                worlds3d.setScrollParallax(proxy.v);
              }
            },
          },
        }
      );
    }

    // Staggered glass-card & inner-element entrance animation (triggers on card itself, never stalls faded on mobile/tablet)
    const card = sec.querySelector('.frame-card:not(.hero-mobile-card)');
    if (card && !reduced) {
      gsap.fromTo(
        card,
        { y: 26, opacity: 0.2, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.58,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 92%',
            once: true,
          },
        }
      );

      const children = card.querySelectorAll('.kicker, .h2, .desc, .tl-entry, .kpi, .box, .chip-row');
      if (children.length) {
        gsap.fromTo(
          children,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.035,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 90%',
              once: true,
            },
          }
        );
      }
    }
  });


  // 3b. Kinetic Inter-World Transition Bridges (opposite-direction scrubbed typography + SVG conduit + 3D dive)
  if (!reduced) {
    document.querySelectorAll('.world-bridge').forEach((br) => {
      const lineA = br.querySelector('.bridge-line--a');
      const lineB = br.querySelector('.bridge-line--b');
      const beam  = br.querySelector('.bridge-beam');
      const node  = br.querySelector('.bridge-node');
      const meta  = br.querySelector('.bridge-meta');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: br,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.45,
          onUpdate: (self) => {
            if (typeof worlds3d.setBridgeDive === 'function') {
              worlds3d.setBridgeDive(self.progress);
            }
          },
          onLeave: () => { if (typeof worlds3d.setBridgeDive === 'function') worlds3d.setBridgeDive(0); },
          onLeaveBack: () => { if (typeof worlds3d.setBridgeDive === 'function') worlds3d.setBridgeDive(0); },
        },
      });

      if (beam)  tl.fromTo(beam,  { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 1 }, 0);
      if (node)  tl.fromTo(node,  { rotation: 45, scale: 0.35, opacity: 0.2 }, { rotation: 225, scale: 1.25, opacity: 1, ease: 'none', duration: 0.5 }, 0)
                   .to(node,      { rotation: 405, scale: 0.4, opacity: 0.15, ease: 'none', duration: 0.5 }, 0.5);
      if (meta)  tl.fromTo(meta,  { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 }, 0.12)
                   .to(meta,      { y: -18, opacity: 0, duration: 0.35 }, 0.62);
      if (lineA) tl.fromTo(lineA, { xPercent: -14, opacity: 0.1 }, { xPercent: 14, opacity: 0.95, ease: 'none', duration: 1 }, 0);
      if (lineB) tl.fromTo(lineB, { xPercent: 14, opacity: 0.1 }, { xPercent: -14, opacity: 0.95, ease: 'none', duration: 1 }, 0);
    });
  }

  // 4. Animated Numeric KPI Counters (rolls up verified metrics cleanly on first view)
  if (!reduced) {
    document.querySelectorAll('.kpi strong').forEach((el) => {
      const raw = (el.textContent || '').trim();
      const m = raw.match(/^([^0-9]*)([0-9][0-9.,]*)(.*)$/);
      if (!m) return;
      const prefix = m[1];
      const numStr = m[2];
      const suffix = m[3];
      const hasComma = numStr.includes(',');
      const decMatch = numStr.match(/\.([0-9]+)$/);
      const decimals = decMatch ? decMatch[1].length : 0;
      const target = parseFloat(numStr.replace(/,/g, ''));
      if (!Number.isFinite(target) || target === 0) return;

      const counter = { val: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: 'top 86%',
        once: true,
        onEnter: () => {
          gsap.to(counter, {
            val: target,
            duration: 1.15,
            ease: 'power2.out',
            onUpdate: () => {
              let formatted = decimals > 0 ? counter.val.toFixed(decimals) : String(Math.round(counter.val));
              if (hasComma) {
                const parts = formatted.split('.');
                parts[0] = Number(parts[0]).toLocaleString('en-US');
                formatted = parts.join('.');
              }
              el.textContent = `${prefix}${formatted}${suffix}`;
            },
            onComplete: () => {
              el.textContent = raw;
            },
          });
        },
      });
    });
  }

  // 5. Subtle Magnetic Hover Feedback on Primary CTA Pills (desktop fine pointers only)
  if (!reduced && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.pill--hi, .hero-pure-dock .pill').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.28, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.28, ease: 'power3.out' });
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        xTo(dx);
        yTo(dy);
      });
      btn.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  window.addEventListener('resize', () => ScrollTrigger.refresh());
  return { gsap, ScrollTrigger };
}
