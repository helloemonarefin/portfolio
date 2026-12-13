/**
 * Helpers for reading CMS content in pages and components.
 * Derived values from BUILD_PROMPT.md §4.5 live here so every component agrees.
 */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Photo = CollectionEntry<'photos'>;

/**
 * Non-hidden projects in the order set in Keystatic → Content → Project order (drag list, top = 1st).
 * Projects that aren't in that list come after, A → Z.
 */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects', ({ data }) => !data.draft);
  const order = (await getEntry('projectOrder', 'projects'))?.data.projects ?? [];
  const rank = new Map(order.filter(Boolean).map((slug, i) => [slug!, i] as const));
  const pos = (p: Project) => rank.get(p.id) ?? Infinity;
  return all.sort((a, b) => pos(a) - pos(b) || a.data.title.localeCompare(b.data.title));
}

/** Photos for Through My Lens, sorted by `order`. */
export async function getPhotos(): Promise<Photo[]> {
  const all = await getCollection('photos');
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Showcase gallery items (not hidden), split into the top and bottom rows, sorted by `order`. */
export async function getShowcase() {
  const all = (await getCollection('showcase', ({ data }) => !data.draft)).sort((a, b) => a.data.order - b.data.order);
  return { top: all.filter((s) => s.data.row === 'top'), bottom: all.filter((s) => s.data.row === 'bottom') };
}
export type ShowcaseItem = CollectionEntry<'showcase'>;

export async function getSettings() {
  const entry = await getEntry('settings', 'settings');
  if (!entry) throw new Error('Missing settings — open /keystatic → Settings and save once.');
  return entry.data;
}

export async function getPricing() {
  const entry = await getEntry('pricing', 'pricing');
  if (!entry) throw new Error('Missing pricing — open /keystatic → Pricing and save once.');
  return entry.data;
}

/** "Works 08" / "View Projects 08": count zero-padded to 2 digits. */
export const padCount = (n: number) => String(n).padStart(2, '0');

/**
 * Work filter categories (Keystatic → Content → Categories), sorted by `order`, each with how many of the
 * given projects use it. Categories no project uses are left out, so no filter chip ever shows an empty grid.
 * A project whose category was deleted still shows under "All"; the build prints a warning naming it.
 */
export async function getCategories(projects: Project[]) {
  const all = (await getCollection('categories')).sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
  const ids = new Set(all.map((c) => c.id));
  for (const p of projects) {
    if (!ids.has(p.data.category)) {
      console.warn(`[categories] Project "${p.data.title}" uses category "${p.data.category || '(none)'}", which doesn't exist — it only shows under "All". Pick a category in Keystatic → Projects.`);
    }
  }
  return all
    .map((c) => ({ value: c.id, label: c.data.name, count: projects.filter((p) => p.data.category === c.id).length }))
    .filter((c) => c.count > 0);
}

/** Home page sections (Keystatic → Home page). Each lives in src/content/home/<file>.yaml. */
type HomeSection = 'homeHero' | 'homeTestimonials' | 'homeHow' | 'homeFaq' | 'homeBook';
type PpfSection = 'ppfHero' | 'ppfProblems' | 'ppfFeatures' | 'ppfPages' | 'ppfAudience' | 'ppfExamples' | 'ppfSeo' | 'ppfFaq';
/** One page-section singleton (Keystatic → Home page / PPF Studios page). */
type OtherSection =
  | 'workHero' | 'aboutHero' | 'aboutStats' | 'aboutTimeline' | 'aboutLens' | 'thanksPage' | 'notFoundPage'
  | 'privacyPage' | 'termsPage' | 'aiPage' | 'servicesHero' | 'servicesCards' | 'auditPage' | 'resourcesPage';
export async function getHomeSection<C extends HomeSection | PpfSection | OtherSection>(collection: C) {
  const [entry] = await getCollection(collection);
  if (!entry) throw new Error(`Missing ${collection} — open /keystatic and save that section once.`);
  return entry.data as CollectionEntry<C>['data'];
}

/** Testimonials (not hidden), sorted by `order`. */
export type Testimonial = CollectionEntry<'testimonials'>;
export async function getTestimonials(): Promise<Testimonial[]> {
  const all = await getCollection('testimonials', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
}

/** Resources guides (not hidden), sorted by `order`. */
export type Guide = CollectionEntry<'guides'>;
export async function getGuides(): Promise<Guide[]> {
  const all = await getCollection('guides', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

/**
 * Where a guide card links to: its own page (/resources/<slug>) when the Article has content,
 * otherwise the outside link (if any). '' = not clickable.
 */
export const guideHref = (g: Guide) => (g.data.body.length > 0 ? `/resources/${g.id}` : g.data.url);

/** "Pricing · 6 min read" (optionally prefixed, e.g. "Featured · …"). */
export const guideMeta = (g: Guide, prefix?: string) => [prefix, g.data.category, g.data.readTime].filter(Boolean).join(' · ');

/** Service detail pages (Keystatic → Services page → Service pages), not hidden. */
export type ServicePage = CollectionEntry<'servicePages'>;
export async function getServicePages(): Promise<ServicePage[]> {
  return getCollection('servicePages', ({ data }) => !data.draft);
}
