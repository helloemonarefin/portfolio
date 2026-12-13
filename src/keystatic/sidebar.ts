/**
 * Collapsible Keystatic sidebar (Emon, 2026-12-13). Loaded only on /keystatic (Vite plugin
 * `keystaticSidebar` in astro.config.mjs adds it to Keystatic's page module).
 *
 * Keystatic renders the sidebar as  nav > ul > li (h3 group title + ul of links)  and has no option for
 * nesting or collapsing. This script, without touching Keystatic's own code:
 *   1. adds a folder heading (Pages / CMS / Settings, from src/keystatic/nav.ts) before each folder's first group;
 *   2. turns each folder heading and group title into a toggle with an arrow;
 *   3. remembers what is open in localStorage, and always opens the group of the page you are on.
 * React keeps re-rendering the sidebar, so a MutationObserver re-applies everything (idempotent).
 */
import { navTree } from './nav';

const STORE = 'ks-sidebar-closed';
const folderOf = new Map<string, string>();
for (const [folder, groups] of Object.entries(navTree)) for (const g of Object.keys(groups)) folderOf.set(g, folder);

// Default: every folder and group closed except what the current page needs (opened below).
const allKeys = () => [...Object.keys(navTree).map((f) => `f:${f}`), ...[...folderOf.keys()].map((g) => `g:${g}`)];
function load(): Set<string> {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    return new Set(Array.isArray(saved) ? saved : allKeys());
  } catch {
    return new Set(allKeys());
  }
}
const closed = load();
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify([...closed]));
  } catch {
    /* private mode: state just isn't remembered */
  }
};

const FONT = 'Inter, -apple-system, system-ui, "Segoe UI", Roboto, sans-serif'; // Keystatic's own stack
const css = `
  nav li[data-ks-hidden] { display: none !important; }
  nav li[data-ks-closed] > ul { display: none !important; }
  /* Groups inside a folder: tight list (Keystatic spaces groups 16px apart), title indented under the folder. */
  nav li[data-ks-folder] { margin-block: 0 !important; }
  nav li[data-ks-folder]:not([data-ks-closed]) { margin-bottom: 8px !important; }
  nav h3[data-ks-toggle] { cursor: pointer; user-select: none; display: flex !important; justify-content: flex-start !important; align-items: center !important; gap: 8px; border-radius: 6px; }
  nav li[data-ks-folder] > h3[data-ks-toggle] { padding-left: 24px !important; }
  /* Entries inside a folder group (Hero, Testimonials…): text 32px right of the group title (Emon, 2026-12-13).
     Group title text starts at 32px, so entries start at 64px: 12 (nav) + 52 (Keystatic's 12px link padding, raised). */
  nav li[data-ks-folder] > ul a > div { padding-left: 52px !important; }
  nav h3[data-ks-toggle]:hover, .ks-folder__btn:hover { background: rgba(128,128,128,.10); }
  nav h3[data-ks-toggle]::after, .ks-folder__btn::after {
    content: ''; flex: none; margin-left: auto; width: 6px; height: 6px;
    border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor;
    transform: rotate(45deg) translate(-2px, -2px); transition: transform .2s ease; opacity: .7;
  }
  nav li[data-ks-closed] > h3[data-ks-toggle]::after, .ks-folder__btn[aria-expanded="false"]::after { transform: rotate(-45deg); }
  nav h3[data-ks-toggle]:focus-visible, .ks-folder__btn:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
  .ks-folder { list-style: none; margin: 12px 0 4px; padding-top: 8px; border-top: 1px solid rgba(128,128,128,.22); }
  .ks-folder__btn {
    all: unset; box-sizing: border-box; width: 100%; cursor: pointer; display: flex; align-items: center; gap: 8px;
    padding: 8px 12px; border-radius: 6px; font-family: ${FONT}; font-size: 13px; line-height: 18px; font-weight: 600;
    letter-spacing: .04em; text-transform: uppercase; color: inherit;
  }
`;

let lastPath = '';

function enhance() {
  const list = document.querySelector('nav > ul');
  if (!list) return;
  if (!document.getElementById('ks-sidebar-css')) {
    const style = document.createElement('style');
    style.id = 'ks-sidebar-css';
    style.textContent = css;
    document.head.append(style);
  }

  // Open the group (and folder) of the page being edited, once per address.
  if (location.pathname !== lastPath) {
    lastPath = location.pathname;
    const active = list.querySelector<HTMLAnchorElement>('a[aria-current="page"]:not([href="/keystatic"])');
    const group = active?.closest('li:has(> h3)')?.querySelector(':scope > h3')?.textContent?.trim();
    if (group && folderOf.has(group)) {
      closed.delete(`g:${group}`);
      closed.delete(`f:${folderOf.get(group)}`);
      save();
    }
  }

  const seenFolders = new Set<string>();
  for (const li of Array.from(list.children) as HTMLElement[]) {
    if (li.classList.contains('ks-folder')) continue;
    const h3 = li.querySelector<HTMLElement>(':scope > h3');
    if (!h3) continue;
    const group = h3.textContent?.trim() ?? '';
    const folder = folderOf.get(group);

    if (!h3.dataset.ksToggle) {
      h3.dataset.ksToggle = group;
      h3.setAttribute('role', 'button');
      h3.tabIndex = 0;
    }
    const groupClosed = closed.has(`g:${group}`);
    li.toggleAttribute('data-ks-closed', groupClosed);
    h3.setAttribute('aria-expanded', String(!groupClosed));

    if (!folder) continue;
    li.dataset.ksFolder = folder;
    li.toggleAttribute('data-ks-hidden', closed.has(`f:${folder}`));

    // Folder heading right before the folder's first group.
    if (!seenFolders.has(folder)) {
      seenFolders.add(folder);
      const prev = li.previousElementSibling as HTMLElement | null;
      let head = prev?.classList.contains('ks-folder') && prev.dataset.folder === folder ? prev : null;
      if (!head) {
        head = document.createElement('li');
        head.className = 'ks-folder';
        head.dataset.folder = folder;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ks-folder__btn';
        btn.textContent = folder;
        head.append(btn);
        list.insertBefore(head, li);
      }
      head.querySelector('button')?.setAttribute('aria-expanded', String(!closed.has(`f:${folder}`)));
    }
  }
}

function toggle(key: string) {
  if (closed.has(key)) closed.delete(key);
  else closed.add(key);
  save();
  enhance();
}

document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const folderBtn = t.closest<HTMLElement>('.ks-folder__btn');
  if (folderBtn) return toggle(`f:${folderBtn.textContent}`);
  const h3 = t.closest<HTMLElement>('nav h3[data-ks-toggle]');
  if (h3) toggle(`g:${h3.dataset.ksToggle}`);
});
document.addEventListener('keydown', (e) => {
  const h3 = (e.target as HTMLElement).closest?.<HTMLElement>('nav h3[data-ks-toggle]');
  if (h3 && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    toggle(`g:${h3.dataset.ksToggle}`);
  }
});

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
