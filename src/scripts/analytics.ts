/**
 * Analytics (Google Analytics 4 + Microsoft Clarity) behind the cookie banner.
 * - IDs come from Keystatic → Settings → Analytics (passed in by CookieBanner.astro as data attributes).
 * - Nothing loads until the visitor clicks "Accept". The choice is kept in localStorage ("cookie-consent").
 * - "Cookie settings" (footer) reopens the banner; declining after accepting reloads the page so the
 *   tags are gone.
 * - track(name, params) sends an event to both tools (only once consent is given). Events used on the site:
 *   book_call_open (booking modal opened), generate_lead {method: 'booking' | 'audit'}, whatsapp_click,
 *   email_click.
 */

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

const KEY = 'cookie-consent';
export type Consent = 'granted' | 'denied' | null;

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

function setConsent(v: 'granted' | 'denied') {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
}

let loaded = false;

function loadTags(gaId: string, clarityId: string) {
  if (loaded) return;
  loaded = true;
  if (gaId) {
    window.dataLayer = window.dataLayer || [];
    // gtag must push the real `arguments` object.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(s);
  }
  if (clarityId) {
    const c = function clarity(...args: unknown[]) {
      (c.q = c.q || []).push(args);
    } as NonNullable<Window['clarity']>;
    window.clarity = window.clarity || c;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
    document.head.appendChild(s);
    // The visitor accepted cookies: tell Clarity it may use them.
    window.clarity('consent');
  }
}

/** Send an event to GA4 + Clarity. Does nothing without consent or when no tool is set up. */
export function track(name: string, params: Record<string, string> = {}) {
  if (!loaded) return;
  window.gtag?.('event', name, params);
  window.clarity?.('event', name);
}

export function initAnalytics() {
  const banner = document.querySelector<HTMLElement>('[data-cookie-banner]');
  if (!banner) return; // no analytics IDs set → no banner, no tags
  const gaId = banner.dataset.ga ?? '';
  const clarityId = banner.dataset.clarity ?? '';

  const show = () => {
    banner.hidden = false;
    requestAnimationFrame(() => banner.classList.add('is-visible'));
  };
  const hide = () => {
    banner.classList.remove('is-visible');
    window.setTimeout(() => (banner.hidden = true), 300);
  };

  // Events a page sends as soon as it opens, e.g. /thank-you: <div data-track-load="generate_lead" data-track-method="booking">.
  const fireLoadEvents = () =>
    document.querySelectorAll<HTMLElement>('[data-track-load]').forEach((el) => {
      track(el.dataset.trackLoad!, el.dataset.trackMethod ? { method: el.dataset.trackMethod } : {});
    });

  const consent = getConsent();
  if (consent === 'granted') {
    loadTags(gaId, clarityId);
    fireLoadEvents();
  } else if (consent === null) show();

  banner.querySelector('[data-cookie-accept]')?.addEventListener('click', () => {
    setConsent('granted');
    loadTags(gaId, clarityId);
    fireLoadEvents();
    hide();
  });
  banner.querySelector('[data-cookie-decline]')?.addEventListener('click', () => {
    const wasLoaded = loaded;
    setConsent('denied');
    hide();
    if (wasLoaded) window.location.reload();
  });
  document.querySelectorAll('[data-cookie-settings]').forEach((b) => {
    (b as HTMLElement).hidden = false;
    b.addEventListener('click', show);
  });

  // Contact clicks, anywhere on the page (nav, FAQ card, footer, modals …).
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a');
    const href = a?.getAttribute('href') ?? '';
    if (href.startsWith('https://wa.me/')) track('whatsapp_click');
    else if (href.startsWith('mailto:')) track('email_click');
  });
}
