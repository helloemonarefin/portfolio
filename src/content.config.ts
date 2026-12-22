/**
 * Content collections — how Astro reads what Keystatic saves.
 *
 * ⚠️ Keep this file EXACTLY in sync with `keystatic.config.ts`
 *    (same collections, same field names). Change one → change the other.
 *
 * Content model: DESIGN_SYSTEM.md §10 / BUILD_PROMPT.md §4.
 */
import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Each entry lives in its own folder: <slug>/index.yaml → id = <slug>. */
const folderId = ({ entry }: { entry: string }) => entry.split('/')[0]!;

// Keystatic leaves empty optional fields out (or saves null) — treat both as "".
const optionalText = z.string().nullish().transform((v) => v ?? '');
const optionalUrl = z.url().nullish().transform((v) => v ?? '');
// A full address (https://…) or a page on this site (/ppf-studios). Empty → ''.
const optionalLink = z.union([z.url(), z.string().regex(/^\/(?!\/)/, 'Use a full address (https://…) or a site path starting with /')]).nullish().transform((v) => v ?? '');

/**
 * Media = Image or Video (matches `media()` in keystatic.config.ts).
 * Image → optimised by Astro. Video → a URL under /media/…, plus an optional poster image.
 */
const media = (image: SchemaContext['image']) =>
  z.discriminatedUnion('discriminant', [
    z.object({ discriminant: z.literal('image'), value: image() }),
    z.object({
      discriminant: z.literal('video'),
      value: z.object({ file: z.string().min(1), poster: image().nullish() }),
    }),
  ]);

// ─── Projects: Work grid, Showcase Gallery, Project Modal ───────────────────
const projects = defineCollection({
  loader: glob({ pattern: '*/index.yaml', base: './src/content/projects', generateId: folderId }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // Slug of an entry in the categories collection (it may point to a deleted one — see getCategories).
      category: z.string().nullish().transform((v) => v ?? ''),
      tags: z.array(z.string()).max(3).default([]),
      summary: z.string(),
      thumbnail: media(image),
      thumbnailInModal: z.boolean().default(true),
      gallery: z.array(media(image)).max(9).default([]),
      liveSite: z
        .object({
          show: z.boolean().default(true),
          label: z.string().nullish().transform((v) => v || 'View live site'),
          url: optionalUrl,
          newTab: z.boolean().default(true),
        })
        .default({ show: true, label: 'View live site', url: '', newTab: true }),
      showPriceRange: z.boolean().default(true),
      priceRange: optionalText,
      duration: optionalText,
      scope: optionalText,
      year: z.number().int().nullish(),
      draft: z.boolean().default(false),
    }),
});

// ─── Project order (singleton): the Work grid order, top = 1st ───────────────
const projectOrder = defineCollection({
  loader: glob({ pattern: 'projects.yaml', base: './src/content/order' }),
  schema: z.object({ projects: z.array(z.string().nullish()).default([]) }),
});

// ─── Categories: Work filter chips ──────────────────────────────────────────
const categories = defineCollection({
  loader: glob({ pattern: '*/index.yaml', base: './src/content/categories', generateId: folderId }),
  schema: z.object({
    name: z.string().min(1),
    order: z.number().int().nullish().transform((v) => v ?? 0),
  }),
});

// ─── Photos: About → Through My Lens ────────────────────────────────────────
const photos = defineCollection({
  loader: glob({ pattern: '*/index.yaml', base: './src/content/photos', generateId: folderId }),
  schema: ({ image }) =>
    z.object({
      alt: z.string().min(1),
      image: media(image),
      order: z.number().int().nullish().transform((v) => v ?? 0),
    }),
});

// ─── Settings (singleton) ───────────────────────────────────────────────────
const settings = defineCollection({
  loader: glob({ pattern: 'settings.yaml', base: './src/content/settings' }),
  schema: ({ image }) => z.object({
    email: optionalText,
    whatsapp: optionalText,
    calLink: optionalText,
    homeTitle: optionalText,
    siteDescription: optionalText,
    analytics: z
      .object({ gaId: optionalText, clarityId: optionalText })
      .nullish()
      .transform((v) => ({ gaId: v?.gaId ?? '', clarityId: v?.clarityId ?? '' })),
    socialLinks: z
      .array(z.object({ label: z.string(), url: optionalUrl, showInMenu: z.boolean().default(true) }))
      .default([]),
    industries: z
      .object({
        heading: z.string().nullish().transform((v) => v?.trim() || 'Services'),
        items: z.array(z.object({ label: z.string(), url: optionalLink })).default([]),
      })
      .default({ heading: 'Services', items: [] }),
    aiSummary: z
      .array(z.object({ name: optionalText, icon: image().nullish(), url: optionalUrl }))
      .default([]),
  }),
});

// ─── Pricing (singleton) — Home page → Pricing ──────────────────────────────
const pricing = defineCollection({
  loader: glob({ pattern: 'pricing.yaml', base: './src/content/pricing' }),
  schema: z.object({
    eyebrow: z.string().nullish().transform((v) => v ?? 'Pricing'),
    title: z.string().nullish().transform((v) => v || 'Simple pricing. No surprises.'),
    plans: z
      .array(
        z.object({
          name: z.string(),
          badge: optionalText,
          description: optionalText,
          price: optionalText,
          unit: optionalText,
          note: optionalText,
          ctaLabel: z.string().nullish().transform((v) => v || 'Book a free call'),
          featuresHeading: optionalText,
          featuresHeadingStrong: z.boolean().default(false),
          features: z.array(z.string()).default([]),
          // Mini testimonial at the bottom of the card: a person from Testimonials + an optional own quote.
          testimonial: z.string().nullish().transform((v) => v ?? ''),
          quote: optionalText,
        }),
      )
      .length(2),
    custom: z
      .object({ title: optionalText, text: optionalText, ctaLabel: z.string().nullish().transform((v) => v || 'Book a Free Call') })
      .default({ title: '', text: '', ctaLabel: 'Book a Free Call' }),
  }),
});

// ─── Home page sections (one file each in src/content/home/) — Keystatic → Home page ─
const homeHero = defineCollection({
  loader: glob({ pattern: 'hero.yaml', base: './src/content/home' }),
  schema: ({ image }) =>
    z.object({
      titleMuted: optionalText,
      title: z.string(),
      subtitle: optionalText,
      ctaLabel: z.string().nullish().transform((v) => v || 'Book a Free Call'),
      ctaNote: z.array(z.string()).default([]),
      logosLabel: optionalText,
      logos: z.array(z.object({ name: z.string(), logo: image(), url: optionalText })).default([]),
    }),
});

const homeTestimonials = defineCollection({
  loader: glob({ pattern: 'testimonials.yaml', base: './src/content/home' }),
  schema: z.object({ eyebrow: optionalText, title: optionalText }),
});

const homeHow = defineCollection({
  loader: glob({ pattern: 'how-it-works.yaml', base: './src/content/home' }),
  schema: z.object({
    eyebrow: optionalText,
    title: optionalText,
    subtitle: optionalText,
    steps: z.array(z.object({ title: z.string(), text: optionalText, tag: optionalText })).default([]),
  }),
});

const homeFaq = defineCollection({
  loader: glob({ pattern: 'faq.yaml', base: './src/content/home' }),
  schema: z.object({
    eyebrow: optionalText,
    title: optionalText,
    items: z.array(z.object({ question: z.string(), answer: optionalText })).default([]),
    card: z
      .object({ title: optionalText, text: optionalText, ctaLabel: z.string().nullish().transform((v) => v || 'Book a Free Call') })
      .default({ title: '', text: '', ctaLabel: 'Book a Free Call' }),
  }),
});

const homeBook = defineCollection({
  loader: glob({ pattern: 'book.yaml', base: './src/content/home' }),
  schema: z.object({
    eyebrow: optionalText,
    title: optionalText,
    subtitle: optionalText,
    meta: z.array(z.string()).default([]),
  }),
});

// ─── PPF Studios page (/ppf-studios) — Figma "Agency Approach" → PPF Studios (2026-12-12) ───
const ppfDir = './src/content/ppf';
const ppfSingleton = <T extends z.ZodTypeAny>(file: string, schema: T) =>
  defineCollection({ loader: glob({ pattern: `${file}.yaml`, base: ppfDir }), schema });
const cardItems = z.array(z.object({ title: z.string(), text: optionalText })).default([]);

const ppfHero = ppfSingleton('hero', z.object({
  tag: optionalText,
  label: optionalText,
  titleMuted: optionalText,
  title: z.string(),
  subtitle: optionalText,
  ctaLabel: z.string().nullish().transform((v) => v || 'Book a Free Call'),
  note: optionalText,
}));
const ppfProblems = ppfSingleton('problems', z.object({
  eyebrow: optionalText, title: optionalText,
  items: z.array(z.string()).default([]),
  note: optionalText,
}));
const ppfFeatures = ppfSingleton('features', z.object({
  eyebrow: optionalText, title: optionalText, subtitle: optionalText, items: cardItems,
}));
const ppfPages = ppfSingleton('pages', z.object({
  eyebrow: optionalText, title: optionalText, subtitle: optionalText, items: cardItems,
}));
const ppfAudience = ppfSingleton('audience', z.object({
  eyebrow: optionalText, title: optionalText,
  chips: z.array(z.string()).default([]),
  note: optionalText,
}));
const ppfExamples = ppfSingleton('examples', z.object({
  eyebrow: optionalText, title: optionalText, subtitle: optionalText,
  // Project slugs, shown as the same Work cards as the Home "Real work" grid (Emon, 2026-12-12).
  projects: z.array(z.string().nullish()).default([]).transform((a) => a.filter((v): v is string => Boolean(v))),
}));
const ppfSeo = ppfSingleton('seo', z.object({
  eyebrow: optionalText, title: optionalText, text: optionalText,
  items: z.array(z.string()).default([]),
}));
const ppfFaq = ppfSingleton('faq', z.object({
  eyebrow: optionalText,
  title: optionalText,
  items: z.array(z.object({ question: z.string(), answer: optionalText })).default([]),
  card: z
    .object({ title: optionalText, text: optionalText, ctaLabel: z.string().nullish().transform((v) => v || 'Book a Free Call') })
    .default({ title: '', text: '', ctaLabel: 'Book a Free Call' }),
}));

// ─── Work page (/work) — Figma 693:31932 ────────────────────────────────────
const workHero = defineCollection({
  loader: glob({ pattern: 'hero.yaml', base: './src/content/work' }),
  schema: z.object({ tag: optionalText, label: optionalText, title: z.string(), subtitle: optionalText }),
});

// ─── About page (/about) — Figma 693:32075 ───────────────────────────────────
const aboutHero = defineCollection({
  loader: glob({ pattern: 'hero.yaml', base: './src/content/about' }),
  schema: ({ image }) =>
    z.object({
      tag: optionalText,
      label: optionalText,
      title: z.string(),
      lead: optionalText,
      paragraphs: z.array(z.string()).default([]),
      photo: image().nullish(),
      photoAlt: optionalText,
    }),
});
const aboutStats = defineCollection({
  loader: glob({ pattern: 'stats.yaml', base: './src/content/about' }),
  schema: z.object({ items: z.array(z.object({ value: z.string(), label: optionalText })).default([]) }),
});
const aboutTimeline = defineCollection({
  loader: glob({ pattern: 'timeline.yaml', base: './src/content/about' }),
  schema: z.object({
    eyebrow: optionalText,
    title: z.string(),
    rows: z.array(z.object({ year: z.string(), text: optionalText })).default([]),
  }),
});
const aboutLens = defineCollection({
  loader: glob({ pattern: 'lens.yaml', base: './src/content/about' }),
  schema: z.object({ eyebrow: optionalText, title: z.string(), subtitle: optionalText }),
});

// ─── Thank you page (/thank-you) — Figma 693:32180 ──────────────────────────
const thanksPage = defineCollection({
  loader: glob({ pattern: 'thank-you.yaml', base: './src/content/pages' }),
  schema: z.object({
    tag: optionalText,
    label: optionalText,
    title: z.string(),
    intro: optionalText,
    steps: z.array(z.string()).default([]),
    callTitle: optionalText,
    callText: optionalText,
    ctaLabel: optionalText,
    ctaUrl: optionalLink,
  }),
});

// ─── 404 page — Figma 693:32206 ─────────────────────────────────────────────
const notFoundPage = defineCollection({
  loader: glob({ pattern: 'not-found.yaml', base: './src/content/pages' }),
  schema: z.object({
    tag: optionalText,
    title: z.string(),
    text: optionalText,
    primaryLabel: optionalText,
    primaryUrl: optionalLink,
    secondaryLabel: optionalText,
    secondaryUrl: optionalLink,
  }),
});

// ─── Privacy page (/privacy) — Figma 693:32218 ──────────────────────────────
/** Legal pages (Privacy, Terms): heading, then sections of paragraphs + bullet lists, then Contact. */
const legalBlock = z.discriminatedUnion('discriminant', [
  z.object({ discriminant: z.literal('paragraph'), value: z.string().nullish().transform((v) => v ?? '') }),
  z.object({ discriminant: z.literal('list'), value: z.array(z.string()).default([]) }),
]);
const legalSchema = z.object({
  tag: optionalText,
  label: optionalText,
  title: z.string(),
  updated: optionalText,
  metaDescription: optionalText,
  sections: z.array(z.object({ heading: z.string(), content: z.array(legalBlock).default([]) })).default([]),
  contactHeading: optionalText,
  contactNote: optionalText,
});
const privacyPage = defineCollection({
  loader: glob({ pattern: 'privacy.yaml', base: './src/content/pages' }),
  schema: legalSchema,
});
const termsPage = defineCollection({
  loader: glob({ pattern: 'terms.yaml', base: './src/content/pages' }),
  schema: legalSchema,
});

const aiPage = defineCollection({
  loader: glob({ pattern: 'ai-crawlers.yaml', base: './src/content/pages' }),
  schema: z.object({
    tag: optionalText,
    label: optionalText,
    title: z.string(),
    intro: optionalText,
    filesTitle: optionalText,
    filesText: optionalText,
    metaDescription: optionalText,
  }),
});

// ─── Services page (/services) — Figma 693:32632 ────────────────────────────
const servicesHero = defineCollection({
  loader: glob({ pattern: 'hero.yaml', base: './src/content/services' }),
  schema: z.object({ tag: optionalText, label: optionalText, title: z.string(), subtitle: optionalText }),
});
const servicesCards = defineCollection({
  loader: glob({ pattern: 'cards.yaml', base: './src/content/services' }),
  schema: z.object({
    linkLabel: z.string().nullish().transform((v) => v || 'Learn more →'),
    otherTitle: z.string().nullish().transform((v) => v || 'Other services'),
    items: z.array(z.object({ title: z.string(), text: optionalText, url: optionalLink })).default([]),
  }),
});

// ─── Service pages (/services/<slug>) — Figma 693:32245 · 693:32719 · 693:32951 · 693:33102 ─
// One folder per service; the folder name is the address (website-design → /services/website-design).
const servicePages = defineCollection({
  loader: glob({ pattern: '*/index.yaml', base: './src/content/service-pages', generateId: folderId }),
  schema: z.object({
    name: z.string(),
    metaDescription: optionalText,
    hero: z.object({
      tag: optionalText,
      label: optionalText,
      titleMuted: optionalText,
      title: z.string(),
      subtitle: optionalText,
      ctaLabel: z.string().nullish().transform((v) => v || 'Book a Free Call'),
      note: optionalText,
      titleWidth: z.number().nullish().transform((v) => v ?? 900),
    }),
    who: z.object({ eyebrow: optionalText, title: optionalText, items: z.array(z.string()).default([]) }),
    included: z.object({
      eyebrow: optionalText,
      title: optionalText,
      items: z.array(z.object({ title: z.string(), text: optionalText })).default([]),
    }),
    showPricing: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

// ─── Free audit page (/audit) — Figma 693:32477 ─────────────────────────────
const field = z.object({ label: z.string(), placeholder: optionalText });
const auditPage = defineCollection({
  loader: glob({ pattern: 'audit.yaml', base: './src/content/pages' }),
  schema: z.object({
    tag: optionalText,
    label: optionalText,
    title: z.string(),
    subtitle: optionalText,
    points: z.array(z.string()).default([]),
    formTitle: optionalText,
    fields: z.object({ name: field, email: field, website: field, sell: field, goal: field }),
    buttonLabel: z.string().nullish().transform((v) => v || 'Send my free audit'),
    note: optionalText,
    successTitle: optionalText,
    successText: optionalText,
  }),
});

// ─── Resources page (/resources) — Figma 693:32532 ──────────────────────────
const resourcesPage = defineCollection({
  loader: glob({ pattern: 'page.yaml', base: './src/content/resources' }),
  schema: z.object({
    tag: optionalText,
    label: optionalText,
    title: z.string(),
    subtitle: optionalText,
    filters: z.array(z.string()).default([]),
    readLabel: z.string().nullish().transform((v) => v || 'Read guide →'),
    ctaTitle: optionalText,
    ctaText: optionalText,
    ctaLabel: optionalText,
    ctaUrl: optionalLink,
    // Guide pages (/resources/<slug>) — Figma 693:32582
    guideTag: z.string().nullish().transform((v) => v || 'GUIDE'),
    byline: optionalText,
    relatedTitle: z.string().nullish().transform((v) => v || 'Keep reading'),
  }),
});
/** A guide's article, block by block (matches `body` in keystatic.config.ts). */
const guideBlock = z.discriminatedUnion('discriminant', [
  z.object({ discriminant: z.literal('heading'), value: z.string().nullish().transform((v) => v ?? '') }),
  z.object({ discriminant: z.literal('paragraph'), value: z.string().nullish().transform((v) => v ?? '') }),
  z.object({ discriminant: z.literal('subheading'), value: z.string().nullish().transform((v) => v ?? '') }),
  z.object({ discriminant: z.literal('list'), value: z.array(z.string()).default([]) }),
  z.object({ discriminant: z.literal('numberedList'), value: z.array(z.string()).default([]) }),
  z.object({ discriminant: z.literal('note'), value: z.string().nullish().transform((v) => v ?? '') }),
  z.object({
    discriminant: z.literal('cta'),
    value: z.object({ title: optionalText, text: optionalText, buttonLabel: z.string().nullish().transform((v) => v || 'Book a Free Call') }),
  }),
]);
const guides = defineCollection({
  loader: glob({ pattern: '*/index.yaml', base: './src/content/guides', generateId: folderId }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      cardTitle: optionalText,
      category: optionalText,
      readTime: optionalText,
      excerpt: optionalText,
      thumbnail: image().nullish(),
      featured: z.boolean().default(false),
      url: optionalLink,
      date: optionalText,
      related: z.array(z.string().nullish()).default([]).transform((a) => a.filter((v): v is string => !!v)),
      body: z.array(guideBlock).default([]),
      order: z.number().int().nullish().transform((v) => v ?? 0),
      draft: z.boolean().default(false),
    }),
});

// ─── Testimonials (collection) — slider + pricing mini quotes ───────────────
const testimonials = defineCollection({
  loader: glob({ pattern: '*/index.yaml', base: './src/content/testimonials', generateId: folderId }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      role: optionalText,
      tag: optionalText,
      quote: z.string(),
      avatar: image().nullish(),
      order: z.number().int().nullish().transform((v) => v ?? 0),
      draft: z.boolean().default(false),
    }),
});

// ─── Motion (singleton) — matches `motion` in keystatic.config.ts ───────────
const easingSchema = z.discriminatedUnion('discriminant', [
  z.object({
    discriminant: z.literal('ease'),
    value: z.object({ preset: z.string().default('custom'), bezier: z.string().default('') }),
  }),
  z.object({
    discriminant: z.literal('spring'),
    value: z.object({
      stiffness: z.number().nullish().transform((v) => v ?? 300),
      damping: z.number().nullish().transform((v) => v ?? 30),
      mass: z.number().nullish().transform((v) => v ?? 1),
    }),
  }),
]);
const num = (fallback: number) => z.number().nullish().transform((v) => v ?? fallback);
const anim = (time: number, delay?: number) =>
  z.object({
    easing: easingSchema,
    time: num(time),
    ...(delay !== undefined ? { delay: num(delay) } : {}),
  });

// One file per Motion page (hero, nav, reveal, buttons, cards, text-roll, modal).
// Every block is an animation; extra numbers (distance, stagger…) are optional.
const motion = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/motion' }),
  schema: z.record(
    z.string(),
    z.union([
      anim(0.5).extend({
        delay: z.number().nullish(),
        distance: z.number().nullish(),
        linkStagger: z.number().nullish(),
        buttonGap: z.number().nullish(),
        stagger: z.number().nullish(),
      }),
      // Hero parallax (no easing — the movement follows the scroll directly)
      z.object({
        contentSpeed: num(10.85),
        contentScale: num(1.6),
        portraitSpeed: num(1.6),
        portraitScale: num(3.2),
      }),
    ]),
  ),
});

// ─── Design (singletons: colors, borders, hero) — matches keystatic.config.ts ─
const design = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/design' }),
  schema: z.record(z.string(), z.record(z.string(), z.union([z.string(), z.number()]).nullish())),
});

// ─── Showcase gallery (collection) — matches `showcase` in keystatic.config.ts ─
const showcase = defineCollection({
  loader: glob({ pattern: '*/index.yaml', base: './src/content/showcase', generateId: folderId }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      row: z.enum(['top', 'bottom']).default('top'),
      media: media(image),
      order: z.number().int().nullish().transform((v) => v ?? 0),
      hideOnMobile: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

export const collections = {
  projects, projectOrder, categories, photos, settings, pricing, motion, design, showcase,
  testimonials, homeHero, homeTestimonials, homeHow, homeFaq, homeBook,
  ppfHero, ppfProblems, ppfFeatures, ppfPages, ppfAudience, ppfExamples, ppfSeo, ppfFaq,
  workHero, aboutHero, aboutStats, aboutTimeline, aboutLens, thanksPage, notFoundPage,
  privacyPage, termsPage, aiPage, servicesHero, servicesCards, servicePages, auditPage, resourcesPage, guides,
};
