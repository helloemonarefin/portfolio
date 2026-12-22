// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import netlify from '@astrojs/netlify';
import sitemap from '@astrojs/sitemap';

/**
 * Collapsible Keystatic sidebar (Pages / CMS / Settings folders, see src/keystatic/nav.ts + sidebar.ts).
 * Keystatic has no option for this, so this plugin adds one import to Keystatic's own page module.
 * Runs in dev and in the build (so the live /keystatic gets it too); public pages are not affected.
 * @returns {import('vite').Plugin}
 */
function keystaticSidebar() {
  // project-root paths: Vite resolves them in dev and build. collapse.ts = collapsible sections (Design → Corner radius).
  const scripts = ['/src/keystatic/sidebar.ts', '/src/keystatic/collapse.ts'];
  return {
    name: 'keystatic-sidebar',
    transform(code, id) {
      if (!id.split('?')[0].replace(/\\/g, '/').endsWith('@keystatic/astro/internal/keystatic-page.js')) return null;
      return { code: `${code}\n${scripts.map((s) => `import ${JSON.stringify(s)};`).join('\n')}\n`, map: null };
    },
  };
}

/**
 * Dev-only fix for an Astro bug: Astro keeps a generated list of every image used by your content
 * (.astro/content-assets.mjs) but never removes an entry when the content stops using that image.
 * So when Keystatic deletes an image (e.g. you switch a Showcase item from Image to Video), every page
 * shows "ImageNotFound" until the dev server is restarted.
 * This plugin watches for deleted files in src/assets/, removes the list entries whose image file no
 * longer exists, and reloads the page. Has no effect on `npm run build` or the live site.
 * @returns {import('vite').Plugin}
 */
function cleanStaleContentAssets() {
  return {
    name: 'clean-stale-content-assets',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root;
      const listFile = path.join(root, '.astro', 'content-assets.mjs');
      /** @type {ReturnType<typeof setTimeout> | undefined} */
      let timer;

      const clean = () => {
        if (!fs.existsSync(listFile)) return;
        let src = fs.readFileSync(listFile, 'utf8');
        let removed = 0;
        // import __ASTRO_IMAGE_IMPORT_7 from "../../../assets/x.png?astroContentImageFlag=&importer=src%2F...yaml";
        const importRe = /^import (__ASTRO_IMAGE_IMPORT_\d+) from "([^"?]+)\?[^"]*importer=([^"&]+)[^"]*";\n?/gm;
        for (const [line, name, rel, importer] of [...src.matchAll(importRe)]) {
          const file = path.resolve(root, path.dirname(decodeURIComponent(importer)), rel);
          if (fs.existsSync(file)) continue;
          src = src.replace(line, '');
          src = src.replace(new RegExp(`\\["[^"]*", ${name}\\],? ?`), '');
          removed++;
        }
        if (!removed) return;
        src = src.replace(/, \]\);/, ']);');
        fs.writeFileSync(listFile, src);
        for (const mod of server.moduleGraph.getModulesByFile(listFile) ?? []) server.moduleGraph.invalidateModule(mod);
        server.config.logger.info(`[clean-stale-content-assets] removed ${removed} deleted image(s) from Astro's list — reloading`);
        server.ws.send({ type: 'full-reload' });
      };

      server.watcher.on('unlink', (file) => {
        if (!file.replaceAll('\\', '/').includes('/src/assets/')) return;
        clearTimeout(timer);
        timer = setTimeout(clean, 300);
      });
    },
  };
}

/**
 * Dev-only: keeps Keystatic → Content → Project order in step with the Projects section (Emon, 2026-11-23).
 * Every project folder (hidden ones too) appears exactly once in src/content/order/projects.yaml:
 * new projects are added at the bottom, deleted ones and duplicates are removed, the rest keep their order.
 * Runs when the dev server starts and whenever a project or the order file changes. No effect on builds.
 * @returns {import('vite').Plugin}
 */
function syncProjectOrder() {
  return {
    name: 'sync-project-order',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root;
      const projectsDir = path.join(root, 'src', 'content', 'projects');
      const orderFile = path.join(root, 'src', 'content', 'order', 'projects.yaml');
      /** @type {ReturnType<typeof setTimeout> | undefined} */
      let timer;

      const sync = () => {
        if (!fs.existsSync(projectsDir)) return;
        const existing = fs
          .readdirSync(projectsDir, { withFileTypes: true })
          .filter((d) => d.isDirectory() && fs.existsSync(path.join(projectsDir, d.name, 'index.yaml')))
          .map((d) => d.name)
          .sort();
        const current = fs.existsSync(orderFile) ? fs.readFileSync(orderFile, 'utf8') : '';
        // Keystatic writes a plain list: "projects:\n  - slug\n  - slug\n" (or "projects: []").
        const listed = [...current.matchAll(/^\s*-\s*['"]?([^'"\s#]+)['"]?\s*$/gm)].map((m) => m[1]);
        const keep = [...new Set(listed)].filter((slug) => existing.includes(slug));
        const next = [...keep, ...existing.filter((slug) => !keep.includes(slug))];
        const text = next.length ? `projects:\n${next.map((s) => `  - ${s}`).join('\n')}\n` : 'projects: []\n';
        if (text === current) return;
        fs.mkdirSync(path.dirname(orderFile), { recursive: true });
        fs.writeFileSync(orderFile, text);
        server.config.logger.info('[sync-project-order] Project order updated to match the Projects list');
      };

      sync();
      const onChange = (/** @type {string} */ file) => {
        const f = file.replaceAll('\\', '/');
        if (!f.includes('/src/content/projects/') && !f.endsWith('/src/content/order/projects.yaml')) return;
        clearTimeout(timer);
        timer = setTimeout(sync, 400);
      };
      for (const ev of ['add', 'unlink', 'addDir', 'unlinkDir', 'change']) server.watcher.on(ev, onChange);
    },
  };
}

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://emonarefin.com',

  // Put the (small) CSS inside each page instead of separate files: no extra requests before the first paint.
  build: { inlineStylesheets: 'always' },

  // Inter, self-hosted: downloaded at build time and served from this site.
  // https://docs.astro.build/en/guides/fonts/
  fonts: [
    {
      name: 'Inter',
      cssVariable: '--font-inter',
      provider: fontProviders.fontsource(),
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      display: 'swap',
    },
    {
      // Small mono caption under the hero button ("20 MINUTES · NO PITCH") — Figma "Agency Approach".
      name: 'DM Mono',
      cssVariable: '--font-dm-mono',
      provider: fontProviders.fontsource(),
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      display: 'swap',
    },
  ],

  // Netlify: every page is still pre-built as static HTML. Only the Keystatic admin (/keystatic and its
  // /api/keystatic routes) runs on demand as a Netlify Function, so you can edit content on the live site.
  adapter: netlify(),

  // React + Markdoc are only used by the Keystatic admin, never on public pages.
  // Sitemap (/sitemap-index.xml) for search engines; the private /styleguide and /thank-you are left out.
  integrations: [
    react(),
    markdoc(),
    keystatic(),
    sitemap({ filter: (page) => !page.includes('/styleguide') && !page.includes('/thank-you') }),
  ],

  vite: {
    plugins: [cleanStaleContentAssets(), syncProjectOrder(), keystaticSidebar()],
    // Dev: pre-bundle the page libraries at start-up. Otherwise Vite can re-bundle them mid-session and an open tab
    // gets "504 Outdated Optimize Dep" — the Showcase script then never runs (no loop, arrows, autoplay or drag).
    optimizeDeps: { include: ['embla-carousel', 'embla-carousel-autoplay', 'lenis'] },
  },
});
