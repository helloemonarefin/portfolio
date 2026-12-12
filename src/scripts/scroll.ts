/**
 * Smooth scrolling (Lenis) + scroll lock shared by the project modal and the mobile menu.
 * https://github.com/darkroomengineering/lenis
 * Lenis respects prefers-reduced-motion by itself (no smoothing, instant jumps).
 */
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

let lenis: Lenis | null = null;

const navHeight = () => (window.matchMedia('(min-width: 1024px)').matches ? 85 : 64);

export function initScroll() {
  if (lenis) return lenis;
  lenis = new Lenis({
    autoRaf: true,
    // In-page links (#work, #pricing, #top) are handled below instead of by Lenis.
    allowNestedScroll: true,
    stopInertiaOnNavigate: true,
  });

  // Same-page anchor links → smooth scroll with scrollToTarget.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || a.target === '_blank') return;
    const url = new URL(a.href);
    if (url.pathname !== location.pathname || url.hash.length < 2) return;
    if (url.hash === '#book') return; // opens the booking modal (BookModal.astro)
    const el = document.querySelector(url.hash);
    if (!el || el.closest('dialog')) return;
    e.preventDefault();
    scrollToTarget(url.hash);
  });

  // Arriving from another page with a hash (e.g. /about → /#pricing): settle on it once everything has loaded.
  const hash = location.hash;
  if (hash.length > 1 && !hash.startsWith('#project-') && hash !== '#book' && document.querySelector(hash)) {
    window.addEventListener('load', () => scrollToTarget(hash, true), { once: true });
  }
  return lenis;
}

/** Lock / unlock page scrolling (modal, mobile menu). */
export function lockScroll(locked: boolean) {
  document.documentElement.classList.toggle('is-locked', locked);
  if (locked) lenis?.stop();
  else lenis?.start();
}

/**
 * Smooth-scroll to an element (e.g. '#book'), landing below the sticky nav.
 * Lenis already keeps html's scroll-padding-top (= nav height) free. On desktop the section's own 128px top
 * padding is trimmed by 16, so the heading sits ~112px under the nav (Emon asked for ~100–120, 2026-11-23).
 * Media above the target (Showcase videos/images) can still be loading while we scroll and push the target
 * down, so when the scroll ends we check again and correct (up to twice).
 */
export function scrollToTarget(selector: string, immediate = false) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;
  if (!lenis) return el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
  const trim = () => (el.matches('section') && window.matchMedia('(min-width: 1024px)').matches ? 16 : 0);
  const go = (tries: number, fast: boolean) =>
    lenis!.scrollTo(el, {
      offset: trim(),
      immediate: fast && immediate,
      duration: fast ? 0.4 : undefined,
      onComplete: () => {
        if (tries > 0) requestAnimationFrame(() => go(tries - 1, true)); // no-op if it's already in place
      },
    });
  go(2, immediate);
}
