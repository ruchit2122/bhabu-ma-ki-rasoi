'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

// Scroll animations for the home page. The markup says what moves:
//   data-reveal      rises into view, once
//   data-drift       the photo inside moves a little slower than the page
//   data-hero-photo  lags slightly while the hero scrolls away
//   data-nani        moves by itself (CSS), and rests while it is away from the screen to save battery
// GSAP downloads after the page is usable, and never for visitors who ask for less motion.
export default function HomeMotion() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let gone = false;
    let stop: (() => void) | undefined;

    const rest = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute('data-away', !e.isIntersecting)),
      { rootMargin: '200px' },
    );
    document.querySelectorAll('[data-nani]').forEach((el) => rest.observe(el));

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (gone) return;
        gsap.registerPlugin(ScrollTrigger);
        const unsync = Lenis.get(document.documentElement)?.on('scroll', ScrollTrigger.update);

        const ctx = gsap.context(() => {
          // Hide only what is still below the screen, so nothing already on view blinks.
          const below = gsap.utils
            .toArray<HTMLElement>('[data-reveal]')
            .filter((el) => el.getBoundingClientRect().top > innerHeight);
          gsap.set(below, { opacity: 0, y: 32 });
          ScrollTrigger.batch(below, {
            start: 'top 88%',
            once: true,
            onEnter: (els) =>
              gsap.to(els, {
                opacity: 1,
                y: 0,
                duration: 0.9,
                ease: 'power3.out',
                stagger: (i) => Math.min(i * 0.08, 0.3), // capped: a jump down the page reveals many at once
                clearProps: 'opacity,transform',
              }),
          });

          gsap.fromTo(
            '[data-drift] img',
            { yPercent: -5, scale: 1.12 },
            { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '[data-drift]', scrub: true } },
          );

          gsap.to('[data-hero-photo]', {
            y: 40,
            ease: 'none',
            scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true },
          });
        });

        stop = () => {
          unsync?.();
          ctx.revert();
        };
      })
      .catch(() => {}); // GSAP didn't download: the page simply stays still

    return () => {
      gone = true;
      rest.disconnect();
      stop?.();
    };
  }, []);

  return null;
}
