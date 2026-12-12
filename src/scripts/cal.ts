/**
 * Cal.com inline embed — based on the official snippet from Cal.com (Embed → Inline).
 * https://cal.com/docs/core-features/embed
 * Shared by the Book a call section (BookCall.astro) and the booking modal (BookModal.astro).
 * Each calendar gets its own namespace, so two can live on one page.
 * A successful booking sends the visitor to /thank-you.
 */
type CalApi = (...args: unknown[]) => void;
type CalFn = CalApi & { ns: Record<string, CalApi> };

function loadCal() {
  /* eslint-disable */
  (function (C: any, A: string, L: string) {
    const p = function (a: any, ar: any) { a.q.push(ar); };
    const d = C.document;
    C.Cal = C.Cal || function () {
      const cal = C.Cal; const ar = arguments;
      if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement('script')).src = A; cal.loaded = true; }
      if (ar[0] === L) {
        const api: any = function () { p(api, arguments); };
        const namespace = ar[1]; api.q = api.q || [];
        if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); }
        else p(cal, ar);
        return;
      }
      p(cal, ar);
    };
  })(window, 'https://app.cal.com/embed/embed.js', 'init');
  /* eslint-enable */
}

/**
 * Put the calendar into `box` (an element with data-cal-link, holding a [data-cal-target] child).
 * Safe to call more than once: only the first call does anything.
 */
export function mountCal(box: HTMLElement, ns: string) {
  if (box.dataset.calMounted) return;
  const calLink = box.dataset.calLink;
  const target = box.querySelector<HTMLElement>('[data-cal-target]');
  if (!calLink || !target) return;
  box.dataset.calMounted = '';

  loadCal();
  const Cal = (window as unknown as { Cal: CalFn }).Cal;
  Cal('init', ns, { origin: 'https://app.cal.com' });
  const api = Cal.ns[ns]!;
  api('inline', {
    elementOrSelector: target,
    calLink,
    config: { layout: 'month_view', useSlotsViewOnSmallScreen: 'true', theme: 'light' },
  });
  api('ui', {
    theme: 'light',
    hideEventTypeDetails: false,
    layout: 'month_view',
    cssVarsPerTheme: { light: { 'cal-brand': '#162026' } },
  });
  api('on', {
    action: 'linkReady',
    callback: () => box.classList.add('is-loaded'),
  });
  // After a booking, go to the Thank you page (src/pages/thank-you.astro).
  const done = () => {
    if (redirected) return;
    redirected = true;
    window.setTimeout(() => location.assign('/thank-you'), 600);
  };
  api('on', { action: 'bookingSuccessfulV2', callback: done });
  api('on', { action: 'bookingSuccessful', callback: done }); // older event name, same moment
}
let redirected = false;
