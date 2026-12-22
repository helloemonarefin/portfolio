/**
 * Keystatic sidebar tree (Emon, 2026-12-13): three top-level folders, each holding page / content groups.
 *
 *   Pages    → one group per page (Home page, Work page, …)
 *   CMS      → Blog, Projects, Showcase, reviews & photos
 *   Settings → General, Design, Motion
 *
 * keystatic.config.ts uses `navigation` (the flat list Keystatic understands). The sidebar script
 * (src/keystatic/sidebar.ts) uses `navTree` to add the folder headings and make everything collapsible.
 * To move an entry: change it here only. Every key in a group must be a collection/singleton in keystatic.config.ts.
 */
export const navTree: Record<string, Record<string, string[]>> = {
  Pages: {
    'Home page': ['homeHero', 'homeTestimonials', 'homeHow', 'pricing', 'homeFaq', 'homeBook'],
    'Work page': ['workHero'],
    'About page': ['aboutHero', 'aboutStats', 'aboutTimeline', 'aboutLens'],
    'Services page': ['servicesHero', 'servicesCards', 'servicePages'],
    'PPF Studios page': ['ppfHero', 'ppfProblems', 'ppfFeatures', 'ppfPages', 'ppfAudience', 'ppfExamples', 'ppfSeo', 'ppfFaq'],
    'Free audit page': ['auditPage'],
    'Resources page': ['resourcesPage'],
    'Legal pages': ['privacyPage', 'termsPage', 'aiPage'],
    'Thank you page': ['thanksPage'],
    '404 page': ['notFoundPage'],
  },
  CMS: {
    Blog: ['guides'],
    Projects: ['projects', 'projectOrder', 'categories'],
    'Showcase, reviews & photos': ['showcase', 'testimonials', 'photos'],
  },
  Settings: {
    General: ['settings'],
    Design: ['designColors', 'designBorders', 'designRadius', 'designHero', 'designCards'],
    Motion: ['motionHero', 'motionParallax', 'motionNav', 'motionReveal', 'motionButtons', 'motionCards', 'motionTextRoll', 'motionModal', 'motionMenu'],
  },
};

/** The flat `ui.navigation` object for keystatic.config.ts (group label → entries), in tree order. */
export const navigation: Record<string, string[]> = Object.assign({}, ...Object.values(navTree));
