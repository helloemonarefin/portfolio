/**
 * Collapsible sections on Keystatic pages (Emon, 2026-12-22). Loaded only on /keystatic, next to sidebar.ts
 * (Vite plugin `keystaticSidebar` in astro.config.mjs).
 *
 * Keystatic renders a labelled fields.object as  div[role=group][aria-labelledby=<label id>]  with the label first,
 * then the description, a spacer and the fields. It has no option to collapse a group, so this script, on the
 * pages listed in PAGES, turns each group's label into a toggle (click / Enter / Space) and hides the rest of
 * the group while it is closed. Groups listed under `open` are never collapsible (e.g. Global).
 * State is remembered in localStorage; React re-renders, so a MutationObserver re-applies it (idempotent).
 */
const PAGES: Record<string, { open: string[] }> = {
  designRadius: { open: ['Global'] }, // Design → Corner radius
};

const STORE = 'ks-collapse-open'; // keys of groups the user opened; everything else starts closed
function load(): Set<string> {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}
const opened = load();
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify([...opened]));
  } catch {
    /* private mode: state just isn't remembered */
  }
};

const css = `
  [data-ks-collapsible] > [data-ks-collapse-label] {
    cursor: pointer; user-select: none; display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; margin-inline: -12px; border-radius: 6px;
  }
  [data-ks-collapsible] > [data-ks-collapse-label]:hover { background: rgba(128,128,128,.10); }
  [data-ks-collapsible] > [data-ks-collapse-label]:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
  [data-ks-collapsible] > [data-ks-collapse-label]::after {
    content: ''; flex: none; margin-left: auto; width: 7px; height: 7px;
    border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor;
    transform: rotate(45deg) translate(-2px, -2px); transition: transform .2s ease; opacity: .7;
  }
  [data-ks-collapsible][data-ks-closed] > [data-ks-collapse-label]::after { transform: rotate(-45deg); }
  [data-ks-collapsible][data-ks-closed] > :not([data-ks-collapse-label]) { display: none !important; }
  /* A thin line between sections so the closed list reads as a list. */
  [data-ks-collapsible] { border-top: 1px solid rgba(128,128,128,.22); padding-top: 8px; margin-block: 8px !important; }
`;

function currentPage(): string | null {
  const m = location.pathname.match(/\/keystatic\/(?:branch\/[^/]+\/)?singleton\/([^/]+)/);
  return m && PAGES[m[1]] ? m[1] : null;
}

function enhance() {
  const page = currentPage();
  if (!page) return;
  if (!document.getElementById('ks-collapse-css')) {
    const style = document.createElement('style');
    style.id = 'ks-collapse-css';
    style.textContent = css;
    document.head.append(style);
  }
  const keepOpen = new Set(PAGES[page].open);

  for (const group of Array.from(document.querySelectorAll<HTMLElement>('[role="group"][aria-labelledby]'))) {
    const label = document.getElementById(group.getAttribute('aria-labelledby') ?? '');
    if (!label || label.parentElement !== group) continue;
    const name = label.textContent?.trim() ?? '';
    if (!name || keepOpen.has(name)) continue;
    const key = `${page}:${name}`;

    group.dataset.ksCollapsible = '';
    label.dataset.ksCollapseLabel = '';
    if (!label.dataset.ksBound) {
      label.dataset.ksBound = '1';
      label.setAttribute('role', 'button');
      label.tabIndex = 0;
      const toggle = () => {
        if (opened.has(key)) opened.delete(key);
        else opened.add(key);
        save();
        enhance();
      };
      label.addEventListener('click', toggle);
      label.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    }
    const isOpen = opened.has(key);
    group.toggleAttribute('data-ks-closed', !isOpen);
    label.setAttribute('aria-expanded', String(isOpen));
  }
}

let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    enhance();
  });
}).observe(document.documentElement, { childList: true, subtree: true });
enhance();
