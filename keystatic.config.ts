/**
 * Keystatic admin — open http://localhost:4321/keystatic while `npm run dev` runs.
 *
 * ⚠️ Keep this file EXACTLY in sync with `src/content.config.ts`
 *    (same collections, same field names). Change one → change the other.
 *
 * Content model: DESIGN_SYSTEM.md §10 / BUILD_PROMPT.md §4.
 */
import { config, collection, singleton, fields } from '@keystatic/core';
import { navigation } from './src/keystatic/nav';

/**
 * Media field: an Image / Video switch.
 *  - Image → saved in src/assets/<folder>/<slug>/ (optimised by Astro).
 *  - Video → saved in public/media/<folder>/<slug>/ (served as-is; MP4 or WebM recommended),
 *            with an optional poster image shown while the video loads.
 */
const media = (label: string, folder: 'projects' | 'photos' | 'showcase', description?: string) =>
  fields.conditional(
    fields.select({
      label,
      description,
      options: [
        { label: 'Image (PNG, JPG, WebP, AVIF, GIF)', value: 'image' },
        { label: 'Video (MP4, WebM, MOV)', value: 'video' },
      ],
      defaultValue: 'image',
    }),
    {
      image: fields.image({
        label: `${label} — image`,
        directory: `src/assets/${folder}`,
        publicPath: `../../../assets/${folder}/`,
        validation: { isRequired: true },
      }),
      video: fields.object({
        file: fields.file({
          label: `${label} — video file`,
          description: 'MP4 (H.264) or WebM plays everywhere. MOV only plays in Safari. Keep it short and under ~10 MB.',
          directory: `public/media/${folder}`,
          publicPath: `/media/${folder}/`,
          validation: { isRequired: true },
        }),
        poster: fields.image({
          label: 'Poster image (optional)',
          description: 'Shown while the video loads. Use the first frame.',
          directory: `src/assets/${folder}`,
          publicPath: `../../../assets/${folder}/`,
        }),
      }),
    },
  );

/**
 * Motion block: Ease (preset or custom Bézier) or Spring, plus time and delay.
 * Converted to CSS in src/lib/motion.ts.
 */
const easing = (defaultBezier: string, defaultPreset = 'custom') =>
  fields.conditional(
    fields.select({
      label: 'Type',
      options: [
        { label: 'Ease', value: 'ease' },
        { label: 'Spring', value: 'spring' },
      ],
      defaultValue: 'ease',
    }),
    {
      ease: fields.object({
        preset: fields.select({
          label: 'Ease',
          description: 'Pick a preset, or "Custom" to use the Bézier below.',
          options: [
            { label: 'Custom (use Bézier)', value: 'custom' },
            { label: 'Linear', value: 'linear' },
            { label: 'Ease', value: 'ease' },
            { label: 'Ease in', value: 'easeIn' },
            { label: 'Ease out', value: 'easeOut' },
            { label: 'Ease in-out', value: 'easeInOut' },
            { label: 'Expo out', value: 'expoOut' },
            { label: 'Smooth (0.22, 1, 0.36, 1)', value: 'smooth' },
          ],
          defaultValue: defaultPreset,
        }),
        bezier: fields.text({
          label: 'Bezier',
          description: 'Four numbers, e.g. 0.15, 0.32, 0.1, 0.93 (first and third between 0 and 1). Tip: shape it on cubic-bezier.com and paste.',
          defaultValue: defaultBezier,
        }),
      }),
      spring: fields.object({
        stiffness: fields.number({ label: 'Stiffness', defaultValue: 300, step: 10 }),
        damping: fields.number({ label: 'Damping', defaultValue: 30, step: 1 }),
        mass: fields.number({ label: 'Mass', defaultValue: 1, step: 0.1 }),
      }),
    },
  );

const anim = (
  label: string,
  d: { bezier: string; time: number; delay?: number; preset?: string },
  extra: Record<string, ReturnType<typeof fields.number>> = {},
) =>
  fields.object(
    {
      easing: easing(d.bezier, d.preset),
      time: fields.number({ label: 'Time (s)', description: 'Ignored for Spring (calculated from the spring).', defaultValue: d.time, step: 0.05 }),
      ...(d.delay !== undefined ? { delay: fields.number({ label: 'Delay (s)', defaultValue: d.delay, step: 0.01 }) } : {}),
      ...extra,
    },
    { label },
  );

/** Corner radius field (px) for Design → Corner radius. Empty = the Global value; 0 = sharp, 999 = pill / circle. → src/lib/design.ts */
const radius = (label: string, description?: string) =>
  fields.number({
    label: `${label} (px)`,
    description: description ? `${description} Empty = Global.` : 'Empty = Global.',
    step: 1,
    validation: { min: 0, max: 999 },
  });

/** Colour field: hex (#162026, #FFF, #FFFFFF80) or rgb()/rgba(). Converted to CSS in src/lib/design.ts. */
const COLOR = /^(#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\(\s*[\d.%]+\s*,\s*[\d.%]+\s*,\s*[\d.%]+\s*(,\s*[\d.%]+\s*)?\))$/;
const color = (label: string, defaultValue: string, description?: string) =>
  fields.text({
    label,
    description: description ?? `Default ${defaultValue}. Hex (#RRGGBB) or rgba(…).`,
    defaultValue,
    validation: { isRequired: true, pattern: { regex: COLOR, message: 'Use a hex colour like #162026 or rgba(0,0,0,.12)' } },
  });

/** Fields shared by the legal pages (Privacy, Terms): badge, heading, date, sections (paragraphs + bullet lists), contact. */
const legalFields = (badge: string) => ({
  tag: fields.text({ label: 'Badge — red part', description: 'e.g. "LEGAL"' }),
  label: fields.text({ label: 'Badge — grey part', description: `e.g. "${badge}"` }),
  title: fields.text({ label: 'Heading', validation: { isRequired: true } }),
  updated: fields.text({ label: 'Last updated line', description: 'e.g. "Last updated: December 13, 2026". Change it whenever you edit the page.' }),
  metaDescription: fields.text({ label: 'Search description', multiline: true, description: 'One sentence for Google.' }),
  sections: fields.array(
    fields.object({
      heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
      content: fields.blocks(
        {
          paragraph: { label: 'Paragraph', schema: fields.text({ label: 'Text', multiline: true }), itemLabel: (props) => props.value.slice(0, 60) || 'Paragraph' },
          list: {
            label: 'Bullet list',
            schema: fields.array(fields.text({ label: 'Point', multiline: true }), { label: 'Points', itemLabel: (props) => props.value || 'Point' }),
            itemLabel: (props) => `• ${props.elements.length} points`,
          },
        },
        { label: 'Content' },
      ),
    }),
    { label: 'Sections', itemLabel: (props) => props.fields.heading.value || 'Section' },
  ),
  contactHeading: fields.text({ label: 'Contact heading', description: 'Shown above the email + WhatsApp boxes (from Settings). Empty = no contact block.' }),
  contactNote: fields.text({ label: 'Contact note', multiline: true, description: 'One line between the heading and the boxes.' }),
});

export default config({
  // On your computer (npm run dev): edits are saved straight into this project folder.
  // On the live site: edits are saved as commits to GitHub, and Netlify rebuilds the site automatically.
  storage: import.meta.env.DEV
    ? { kind: 'local' }
    : { kind: 'github', repo: { owner: 'helloemonarefin', name: 'portfolio' } },

  ui: {
    brand: { name: 'Emon Arefin' },
    // Collapsible folders (Pages / CMS / Settings): edit the tree in src/keystatic/nav.ts.
    navigation,
  },

  collections: {
    // ─── Projects: Work grid, Showcase Gallery, Project Modal ───────────────
    projects: collection({
      label: 'Projects',
      slugField: 'title',
      path: 'src/content/projects/*/',
      format: { data: 'yaml' },
      columns: ['title', 'category'],
      schema: {
        title: fields.slug({
          name: { label: 'Title', description: 'e.g. "Portfolio for American Banker"' },
          slug: {
            label: 'Slug',
            description: 'Used in the link that opens this project: emonarefin.com/#project-<slug>',
          },
        }),
        category: fields.relationship({
          label: 'Category',
          description: 'Drives the filter chips on the Work section. Add, rename or remove categories in Content → Categories.',
          collection: 'categories',
          validation: { isRequired: true },
        }),
        tags: fields.array(fields.text({ label: 'Tag' }), {
          label: 'Tags',
          description: 'Up to 3, shown as "Portfolio | AI | Framer".',
          itemLabel: (props) => props.value || 'Tag',
          validation: { length: { max: 3 } },
        }),
        summary: fields.text({
          label: 'Summary',
          description: '2–3 sentences, shown in the project modal.',
          multiline: true,
          validation: { isRequired: true },
        }),
        thumbnail: media(
          'Thumbnail',
          'projects',
          'Work card image or video, about 4:3, at least 1400px wide. Cropped from the top.',
        ),
        thumbnailInModal: fields.checkbox({
          label: 'Show thumbnail in the pop-up',
          description:
            'On: the pop-up starts with the thumbnail, then the gallery. Off: the thumbnail is only on the Work card and the pop-up shows just the gallery (if the gallery is empty, the thumbnail is still shown so the pop-up is never blank).',
          defaultValue: true,
        }),
        gallery: fields.array(media('Gallery item', 'projects'), {
            label: 'Gallery',
            itemLabel: (props) => (props.discriminant === 'video' ? 'Video' : 'Image'),
            description:
              'Images or videos for the project pop-up (up to 9). If "Show thumbnail in the pop-up" is on, the thumbnail comes first (up to 10 in total).',
            validation: { length: { min: 0, max: 9 } },
          }),
        liveSite: fields.object(
          {
            show: fields.checkbox({ label: 'Show the button', defaultValue: true }),
            label: fields.text({ label: 'Button label', defaultValue: 'View live site' }),
            url: fields.url({ label: 'Link' }),
            newTab: fields.checkbox({
              label: 'Open in a new tab',
              description: 'On: the link opens in a new browser tab. Off: it opens in the same tab.',
              defaultValue: true,
            }),
          },
          { label: 'Live site button', description: 'The button at the bottom of the project pop-up. Hidden if "Show" is off or there is no link.' },
        ),
        showPriceRange: fields.checkbox({
          label: 'Show price range',
          description: 'Off: the price range is hidden in this project\'s pop-up (the value is kept).',
          defaultValue: true,
        }),
        priceRange: fields.text({ label: 'Price range', description: 'e.g. "$600 – $800"' }),
        duration: fields.text({ label: 'Duration', description: 'e.g. "7 – 10 days"' }),
        scope: fields.text({ label: 'Scope', description: 'e.g. "Design + Framer build"' }),
        year: fields.integer({ label: 'Year' }),
        draft: fields.checkbox({
          label: 'Draft',
          description: 'Tick to hide this project everywhere on the site.',
          defaultValue: false,
        }),
      },
    }),

    // ─── Showcase gallery: the two rows under the hero ──────────────────────
    // ─── Categories: the Work filter chips (a chip only shows when a visible project uses it) ─
    categories: collection({
      label: 'Categories',
      slugField: 'name',
      path: 'src/content/categories/*/',
      format: { data: 'yaml' },
      columns: ['name', 'order'],
      schema: {
        name: fields.slug({
          name: {
            label: 'Name',
            description:
              'Shown on the filter chip, e.g. "SaaS". ⚠ Before deleting a category, open Projects and check the Category column: projects that still use it lose their category (they stay visible under "All" only).',
          },
          slug: { label: 'Slug', description: 'Internal id that projects point to. Don’t change it once projects use this category.' },
        }),
        order: fields.integer({ label: 'Order', description: 'Filter chip order, lowest first ("All" is always first).', defaultValue: 0 }),
      },
    }),

    showcase: collection({
      label: 'Showcase gallery',
      slugField: 'title',
      path: 'src/content/showcase/*/',
      format: { data: 'yaml' },
      columns: ['title', 'row', 'order', 'hideOnMobile'],
      schema: {
        title: fields.slug({
          name: { label: 'Name', description: 'Only for you (not shown on the site), e.g. "Stillwater hero animation".' },
        }),
        row: fields.select({
          label: 'Row',
          description: 'Top row = big slides (940px wide, height follows the media). Bottom row = small cards (355 × 200, cropped from the top).',
          options: [
            { label: 'Top row', value: 'top' },
            { label: 'Bottom row', value: 'bottom' },
          ],
          defaultValue: 'top',
        }),
        media: media('Media', 'showcase', 'A glimpse of your work: a hero, a card, an animation… Image (PNG, JPG, WebP, GIF) or video (MP4, WebM).'),
        order: fields.integer({ label: 'Order', description: 'Lowest number first.', defaultValue: 0 }),
        hideOnMobile: fields.checkbox({
          label: 'Hide on phone & tablet',
          description: 'Tick to leave this item out below 1024px wide. Phones and tablets then never download it, so the page loads faster. Desktop still shows it.',
          defaultValue: false,
        }),
        draft: fields.checkbox({ label: 'Hidden', description: 'Tick to hide this item.', defaultValue: false }),
      },
    }),

    // ─── Photos: About → Through My Lens ────────────────────────────────────
    // ─── Testimonials: Home slider + the quotes on the pricing cards ────────
    testimonials: collection({
      label: 'Testimonials',
      slugField: 'name',
      path: 'src/content/testimonials/*/',
      format: { data: 'yaml' },
      columns: ['name', 'role', 'order'],
      schema: {
        name: fields.slug({ name: { label: 'Name', description: 'e.g. "Jessica Lee"' } }),
        role: fields.text({ label: 'Role', description: 'e.g. "Visual Designer" or "Director, Spotcast Agency"' }),
        tag: fields.text({ label: 'Tag', description: 'Small grey label on the card, e.g. "USA" or "Client".' }),
        quote: fields.text({ label: 'Quote', description: 'With the quote marks, e.g. “Great work.”', multiline: true, validation: { isRequired: true } }),
        avatar: fields.image({
          label: 'Photo (optional)',
          description: 'Square works best (shown at 40 × 40). Empty = grey square.',
          directory: 'src/assets/testimonials',
          publicPath: '../../../assets/testimonials/',
        }),
        order: fields.integer({ label: 'Order', description: 'Slider order, lowest first.', defaultValue: 0 }),
        draft: fields.checkbox({ label: 'Hidden', description: 'Tick to hide it from the slider.', defaultValue: false }),
      },
    }),

    photos: collection({
      label: 'Photos (About → Through my lens)',
      slugField: 'alt',
      path: 'src/content/photos/*/',
      format: { data: 'yaml' },
      columns: ['alt', 'order'],
      schema: {
        alt: fields.slug({
          name: {
            label: 'Alt text',
            description: 'Describe the photo for screen readers, e.g. "Fishing boats at dawn in Cox’s Bazar".',
            validation: { isRequired: true },
          },
        }),
        image: media('Photo', 'photos'),
        order: fields.integer({
          label: 'Order',
          description: 'Lowest number first.',
          defaultValue: 0,
        }),
      },
    }),

    // ─── Service pages (/services/<slug>) — Figma 693:32245 (design), 693:32719 (redesign),
    //     693:32951 (migration), 693:33102 (conversion). How it works, Pricing, Testimonials, FAQ and
    //     Book a call are the Home page entries.
    servicePages: collection({
      label: 'Service pages',
      slugField: 'name',
      path: 'src/content/service-pages/*/',
      format: { data: 'yaml' },
      columns: ['name'],
      schema: {
        name: fields.slug({
          name: { label: 'Service name', description: 'e.g. "Website design". Also makes the address: /services/website-design.', validation: { isRequired: true } },
        }),
        metaDescription: fields.text({ label: 'Search description', multiline: true, description: 'One or two sentences for Google. Empty = the hero subheading.' }),
        hero: fields.object(
          {
            tag: fields.text({ label: 'Badge — red part', description: 'e.g. "SERVICE"' }),
            label: fields.text({ label: 'Badge — grey part', description: 'e.g. "WEBSITE DESIGN"' }),
            titleMuted: fields.text({ label: 'Heading — grey start (optional)', description: 'Shown in grey before the heading, e.g. "I help".' }),
            title: fields.text({ label: 'Heading', multiline: true, validation: { isRequired: true } }),
            subtitle: fields.text({ label: 'Subheading', multiline: true }),
            ctaLabel: fields.text({ label: 'Button label', defaultValue: 'Book a Free Call', description: 'The red button with your photo. Opens the booking window.' }),
            note: fields.text({ label: 'Small text under the button (optional)' }),
            titleWidth: fields.integer({ label: 'Heading width on desktop (px)', defaultValue: 900, description: 'Controls where the heading wraps. Figma: 820 for Website design, 900 for the others.' }),
          },
          { label: 'Hero' },
        ),
        who: fields.object(
          {
            eyebrow: fields.text({ label: 'Small label', description: 'e.g. "WHO IT’S FOR"' }),
            title: fields.text({ label: 'Heading', multiline: true }),
            items: fields.array(fields.text({ label: 'Point' }), { label: 'Check list', itemLabel: (props) => props.value || 'Point' }),
          },
          { label: 'Who it’s for' },
        ),
        included: fields.object(
          {
            eyebrow: fields.text({ label: 'Small label', description: 'e.g. "WHAT’S INCLUDED"' }),
            title: fields.text({ label: 'Heading', multiline: true }),
            items: fields.array(
              fields.object({
                title: fields.text({ label: 'Title', validation: { isRequired: true } }),
                text: fields.text({ label: 'Text', multiline: true }),
              }),
              { label: 'Cards (3 per row on desktop)', itemLabel: (props) => props.fields.title.value || 'Card' },
            ),
          },
          { label: 'What’s included' },
        ),
        showPricing: fields.checkbox({
          label: 'Show the Pricing section',
          description: 'The Home page Pricing (plans + "Not sure yet" box), after How it works.',
          defaultValue: false,
        }),
        draft: fields.checkbox({ label: 'Hidden', description: 'Hidden pages are not built.', defaultValue: false }),
      },
    }),

    // ─── Guides (Resources page group) — cards on /resources + /resources/<slug> pages.
    guides: collection({
      label: 'Blog posts (guides)',
      slugField: 'title',
      path: 'src/content/guides/*/',
      format: { data: 'yaml' },
      columns: ['title', 'category', 'order'],
      schema: {
        title: fields.slug({
          name: { label: 'Title', validation: { isRequired: true } },
          slug: { label: 'Page address', description: 'The post lives at /resources/<this>. Keep it short, e.g. "ppf-website-cost".' },
        }),
        cardTitle: fields.text({ label: 'Short title for cards (optional)', description: 'Shown on guide cards instead of the full title. Empty = the title.' }),
        category: fields.text({ label: 'Category', description: 'e.g. "Pricing". Matches a filter button on the Resources page (Resources page → Page → Filter buttons).' }),
        readTime: fields.text({ label: 'Reading time', description: 'e.g. "5 min read"' }),
        excerpt: fields.text({ label: 'Short summary', multiline: true, description: 'Shown on the featured guide.' }),
        thumbnail: fields.image({
          label: 'Thumbnail',
          description: 'Landscape works best (shown at 384 × 220, or 560 × 360 when featured).',
          directory: 'src/assets/guides',
          publicPath: '../../../assets/guides/',
        }),
        featured: fields.checkbox({ label: 'Featured', description: 'Shown big at the top. Tick only one.', defaultValue: false }),
        url: fields.text({
          label: 'Outside link (optional)',
          description: 'Only for a guide that lives on another site. When the Article below has content, the guide gets its own page (/resources/<slug>) and links there instead.',
        }),
        date: fields.date({ label: 'Date (optional)', description: 'Shown under the title on the guide page. Empty = no date.' }),
        related: fields.array(fields.relationship({ label: 'Guide', collection: 'guides' }), {
          label: '"Keep reading" guides (optional)',
          description: 'Up to 3 shown at the bottom of the guide page. Empty = the next guides in order.',
          itemLabel: (props) => props.value || 'Guide',
        }),
        body: fields.blocks(
          {
            heading: { label: 'Heading (H2)', schema: fields.text({ label: 'Heading' }), itemLabel: (props) => `H2 · ${props.value}` },
            subheading: { label: 'Subheading (H3)', schema: fields.text({ label: 'Subheading' }), itemLabel: (props) => `H3 · ${props.value}` },
            paragraph: { label: 'Paragraph', schema: fields.text({ label: 'Text', multiline: true }), itemLabel: (props) => props.value.slice(0, 60) || 'Paragraph' },
            list: {
              label: 'Bullet list',
              schema: fields.array(fields.text({ label: 'Point', multiline: true }), { label: 'Points', itemLabel: (props) => props.value || 'Point' }),
              itemLabel: (props) => `• ${props.elements.length} points`,
            },
            numberedList: {
              label: 'Numbered list',
              schema: fields.array(fields.text({ label: 'Step', multiline: true }), { label: 'Steps', itemLabel: (props) => props.value || 'Step' }),
              itemLabel: (props) => `1. ${props.elements.length} steps`,
            },
            note: {
              label: 'Note (grey box)',
              schema: fields.text({ label: 'Text', multiline: true }),
              itemLabel: (props) => `Note · ${props.value.slice(0, 50)}`,
            },
            cta: {
              label: 'Call box (grey box + "Book a Free Call" button)',
              schema: fields.object({
                title: fields.text({ label: 'Title' }),
                text: fields.text({ label: 'Text', multiline: true }),
                buttonLabel: fields.text({ label: 'Button label', defaultValue: 'Book a Free Call' }),
              }),
              itemLabel: (props) => `Box · ${props.fields.title.value}`,
            },
          },
          {
            label: 'Article',
            description: 'The guide page, block by block. Empty = no page yet (the card on Resources is not clickable, unless it has an outside link).',
          },
        ),
        order: fields.integer({ label: 'Order', description: 'Lowest first.', defaultValue: 0 }),
        draft: fields.checkbox({ label: 'Hidden', defaultValue: false }),
      },
    }),
  },

  singletons: {
    // ─── Project order (sidebar → Content): drag to reorder the Work grid ──
    // ─── Home page (one page per section, top to bottom) ────────────────────
    homeHero: singleton({
      label: 'Hero',
      path: 'src/content/home/hero',
      format: { data: 'yaml' },
      schema: {
        titleMuted: fields.text({ label: 'Heading — grey start', description: 'Shown in grey before the heading, e.g. "I help".' }),
        title: fields.text({ label: 'Heading', multiline: true, validation: { isRequired: true } }),
        subtitle: fields.text({ label: 'Subheading', multiline: true }),
        ctaLabel: fields.text({ label: 'Button label', defaultValue: 'Book a Free Call', description: 'The red button with your photo. Scrolls to Book a call.' }),
        ctaNote: fields.array(fields.text({ label: 'Text' }), {
          label: 'Small text under the button',
          description: 'Joined with " · ", e.g. "30 minutes" · "No pitch".',
          itemLabel: (props) => props.value || 'Text',
        }),
        logosLabel: fields.text({ label: 'Logo strip label', defaultValue: 'Trusted by 100+ clients worldwide' }),
        logos: fields.array(
          fields.object({
            name: fields.text({ label: 'Company name', description: 'For screen readers.', validation: { isRequired: true } }),
            logo: fields.image({
              label: 'Logo (SVG or PNG)',
              description: 'Grey logo on a transparent background, about 24px tall.',
              directory: 'src/assets/brand/logos',
              publicPath: '../../assets/brand/logos/',
              validation: { isRequired: true },
            }),
            url: fields.url({ label: 'Website link', description: 'Optional. The whole logo box links here (opens in a new tab). Empty = not clickable.' }),
          }),
          { label: 'Client logos', description: 'Five fit one row on desktop. Drag to reorder.', itemLabel: (props) => props.fields.name.value || 'Logo' },
        ),
      },
    }),

    homeTestimonials: singleton({
      label: 'Testimonials',
      path: 'src/content/home/testimonials',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'Testimonials' }),
        title: fields.text({ label: 'Heading', defaultValue: 'What clients say.' }),
      },
    }),

    homeHow: singleton({
      label: 'How it works',
      path: 'src/content/home/how-it-works',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'How it works' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        subtitle: fields.text({ label: 'Subheading', multiline: true }),
        steps: fields.array(
          fields.object({
            title: fields.text({ label: 'Title', validation: { isRequired: true } }),
            text: fields.text({ label: 'Text', multiline: true }),
            tag: fields.text({ label: 'Red tag', description: 'e.g. "Free · No commitment"' }),
          }),
          { label: 'Steps', description: 'Numbered 01, 02, 03… automatically.', itemLabel: (props) => props.fields.title.value || 'Step' },
        ),
      },
    }),

    homeFaq: singleton({
      label: 'FAQ',
      path: 'src/content/home/faq',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'FAQ' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        items: fields.array(
          fields.object({
            question: fields.text({ label: 'Question', validation: { isRequired: true } }),
            answer: fields.text({ label: 'Answer', multiline: true }),
          }),
          { label: 'Questions', description: 'The first one starts open. Drag to reorder.', itemLabel: (props) => props.fields.question.value || 'Question' },
        ),
        card: fields.object(
          {
            title: fields.text({ label: 'Title', defaultValue: 'Can’t find your answer?' }),
            text: fields.text({ label: 'Text', defaultValue: 'Book a free call and let’s talk it through.' }),
            ctaLabel: fields.text({ label: 'Button label', defaultValue: 'Book a Free Call' }),
          },
          { label: 'Card under the heading', description: 'The email and WhatsApp boxes come from Settings.' },
        ),
      },
    }),

    homeBook: singleton({
      label: 'Book a call',
      path: 'src/content/home/book',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'Book a call' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        subtitle: fields.text({ label: 'Subheading', multiline: true, description: 'Optional — the Figma design has none. Empty = hidden.' }),
        meta: fields.array(fields.text({ label: 'Text' }), {
          label: 'Details (red tags under the heading)',
          description: 'e.g. "20 min · Google Meet", "GMT+6".',
          itemLabel: (props) => props.value || 'Text',
        }),
      },
    }),

    // ─── PPF Studios page (/ppf-studios), top to bottom. How it works, Pricing, Testimonials and
    //     Book a call on that page use the Home page entries.
    ppfHero: singleton({
      label: 'Hero',
      path: 'src/content/ppf/hero',
      format: { data: 'yaml' },
      schema: {
        tag: fields.text({ label: 'Badge — red part', description: 'e.g. "PPF STUDIOS"' }),
        label: fields.text({ label: 'Badge — grey part', description: 'e.g. "WEBSITES FOR PPF, CERAMIC & TINT STUDIOS"' }),
        titleMuted: fields.text({ label: 'Heading — grey start', description: 'Shown in grey before the heading, e.g. "I help".' }),
        title: fields.text({ label: 'Heading', multiline: true, validation: { isRequired: true } }),
        subtitle: fields.text({ label: 'Subheading', multiline: true }),
        ctaLabel: fields.text({ label: 'Button label', defaultValue: 'Book a Free Call', description: 'The red button with your photo. Scrolls to Book a call.' }),
        note: fields.text({ label: 'Small text under the button' }),
      },
    }),
    ppfProblems: singleton({
      label: 'Sound familiar?',
      path: 'src/content/ppf/problems',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'Sound familiar?' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        items: fields.array(fields.text({ label: 'Quote', multiline: true }), {
          label: 'Quotes (grey cards)',
          description: 'Three fit one row. Type the quote marks yourself.',
          itemLabel: (props) => props.value || 'Quote',
        }),
        note: fields.text({ label: 'Text under the cards', multiline: true }),
      },
    }),
    ppfFeatures: singleton({
      label: 'What you get',
      path: 'src/content/ppf/features',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'What you get' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        subtitle: fields.text({ label: 'Subheading', multiline: true, description: 'Optional. Empty = hidden.' }),
        items: fields.array(
          fields.object({ title: fields.text({ label: 'Title', validation: { isRequired: true } }), text: fields.text({ label: 'Text', multiline: true }) }),
          { label: 'Cards', description: 'Three per row on desktop.', itemLabel: (props) => props.fields.title.value || 'Card' },
        ),
      },
    }),
    ppfPages: singleton({
      label: 'Pages included',
      path: 'src/content/ppf/pages',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'Pages your site includes' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        subtitle: fields.text({ label: 'Subheading', multiline: true }),
        items: fields.array(
          fields.object({ title: fields.text({ label: 'Page name', validation: { isRequired: true } }), text: fields.text({ label: 'Text', multiline: true }) }),
          { label: 'Pages', description: 'Three per row on desktop.', itemLabel: (props) => props.fields.title.value || 'Page' },
        ),
      },
    }),
    ppfAudience: singleton({
      label: 'Who it’s for',
      path: 'src/content/ppf/audience',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'Who it’s for' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        chips: fields.array(fields.text({ label: 'Text' }), { label: 'Grey chips', itemLabel: (props) => props.value || 'Chip' }),
        note: fields.text({ label: 'Text under the chips', multiline: true }),
      },
    }),
    ppfExamples: singleton({
      label: 'Examples',
      path: 'src/content/ppf/examples',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'Examples' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        subtitle: fields.text({ label: 'Subheading', multiline: true }),
        projects: fields.array(
          fields.relationship({ label: 'Project', collection: 'projects', validation: { isRequired: true } }),
          {
            label: 'Projects',
            description: 'Shown exactly like the Work cards on the Home page (thumbnail, title, tags; click opens the project). Two per row on desktop. Drag to reorder.',
            itemLabel: (props) => props.value || 'Project',
          },
        ),
      },
    }),
    ppfSeo: singleton({
      label: 'Built to be found',
      path: 'src/content/ppf/seo',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'Local SEO + AI search' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        text: fields.text({ label: 'Text', multiline: true }),
        items: fields.array(fields.text({ label: 'Text' }), { label: 'Checklist', itemLabel: (props) => props.value || 'Item' }),
      },
    }),
    ppfFaq: singleton({
      label: 'FAQ',
      path: 'src/content/ppf/faq',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'FAQ' }),
        title: fields.text({ label: 'Heading', multiline: true }),
        items: fields.array(
          fields.object({
            question: fields.text({ label: 'Question', validation: { isRequired: true } }),
            answer: fields.text({ label: 'Answer', multiline: true }),
          }),
          { label: 'Questions', description: 'The first one starts open. Drag to reorder.', itemLabel: (props) => props.fields.question.value || 'Question' },
        ),
        card: fields.object(
          {
            title: fields.text({ label: 'Title', defaultValue: 'Can’t find your answer?' }),
            text: fields.text({ label: 'Text', defaultValue: 'Book a free call and let’s talk it through.' }),
            ctaLabel: fields.text({ label: 'Button label', defaultValue: 'Book a Free Call' }),
          },
          { label: 'Card under the heading', description: 'The email and WhatsApp boxes come from Settings.' },
        ),
      },
    }),

    // ─── Work page (/work): the hero; the projects come from Content → Projects + Project order.
    workHero: singleton({
      label: 'Hero',
      path: 'src/content/work/hero',
      format: { data: 'yaml' },
      schema: {
        tag: fields.text({ label: 'Badge — red part', description: 'e.g. "WORK"' }),
        label: fields.text({ label: 'Badge — grey part', description: 'e.g. "SELECTED PROJECTS"' }),
        title: fields.text({ label: 'Heading', multiline: true, validation: { isRequired: true } }),
        subtitle: fields.text({ label: 'Subheading', multiline: true }),
      },
    }),
    // ─── About page (/about) — Figma 693:32075. Photos: Content → Photos; Testimonials + Book a call = Home entries.
    aboutHero: singleton({
      label: 'Hero',
      path: 'src/content/about/hero',
      format: { data: 'yaml' },
      schema: {
        tag: fields.text({ label: 'Badge — red part', description: 'e.g. "ABOUT"' }),
        label: fields.text({ label: 'Badge — grey part (optional)', description: 'Empty = just the red part.' }),
        title: fields.text({ label: 'Heading', validation: { isRequired: true } }),
        lead: fields.text({ label: 'Intro (larger, dark text)', multiline: true }),
        paragraphs: fields.array(fields.text({ label: 'Paragraph', multiline: true }), {
          label: 'Paragraphs (grey text)',
          itemLabel: (props) => props.value.slice(0, 60) || 'Paragraph',
        }),
        photo: fields.image({
          label: 'Photo',
          description: 'Square works best (shown at 548 × 548 on desktop).',
          directory: 'src/assets/about',
          publicPath: '../../assets/about/',
        }),
        photoAlt: fields.text({ label: 'Photo alt text', description: 'e.g. "Portrait of Emon Arefin"' }),
      },
    }),
    aboutStats: singleton({
      label: 'Numbers',
      path: 'src/content/about/stats',
      format: { data: 'yaml' },
      schema: {
        items: fields.array(
          fields.object({
            value: fields.text({ label: 'Number', description: 'e.g. "5+"', validation: { isRequired: true } }),
            label: fields.text({ label: 'Label', description: 'e.g. "years building websites"' }),
          }),
          { label: 'Number cards', description: 'Four fit in one row on desktop.', itemLabel: (props) => `${props.fields.value.value} ${props.fields.label.value}` },
        ),
      },
    }),
    aboutTimeline: singleton({
      label: 'Timeline',
      path: 'src/content/about/timeline',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', description: 'e.g. "TIMELINE"' }),
        title: fields.text({ label: 'Heading', validation: { isRequired: true } }),
        rows: fields.array(
          fields.object({
            year: fields.text({ label: 'Year', description: 'e.g. "2020" or "Now"', validation: { isRequired: true } }),
            text: fields.text({ label: 'What happened' }),
          }),
          { label: 'Rows', itemLabel: (props) => `${props.fields.year.value} · ${props.fields.text.value}` },
        ),
      },
    }),
    aboutLens: singleton({
      label: 'Through my lens',
      path: 'src/content/about/lens',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', description: 'e.g. "PHOTOGRAPHY"' }),
        title: fields.text({ label: 'Heading', validation: { isRequired: true } }),
        subtitle: fields.text({ label: 'Subheading', multiline: true, description: 'The photos themselves: Content → Photos.' }),
      },
    }),

    // ─── Services page (/services) — Figma 693:32632. How it works, Testimonials, Book a call = Home entries.
    servicesHero: singleton({
      label: 'Hero',
      path: 'src/content/services/hero',
      format: { data: 'yaml' },
      schema: {
        tag: fields.text({ label: 'Badge — red part', description: 'e.g. "SERVICES"' }),
        label: fields.text({ label: 'Badge — grey part (optional)' }),
        title: fields.text({ label: 'Heading', multiline: true, validation: { isRequired: true } }),
        subtitle: fields.text({ label: 'Subheading', multiline: true }),
      },
    }),
    servicesCards: singleton({
      label: 'Service cards',
      path: 'src/content/services/cards',
      format: { data: 'yaml' },
      schema: {
        linkLabel: fields.text({ label: 'Link text on each card', description: 'e.g. "Learn more →"' }),
        otherTitle: fields.text({
          label: '"Other services" heading',
          description: 'Shown near the bottom of each service page, above the other services (cards below that have a link).',
          defaultValue: 'Other services',
        }),
        items: fields.array(
          fields.object({
            title: fields.text({ label: 'Service', validation: { isRequired: true } }),
            text: fields.text({ label: 'Description', multiline: true }),
            url: fields.text({ label: 'Link (optional)', description: 'The service’s page, e.g. /services/website-design. Empty = no "Learn more" link (until the page exists).' }),
          }),
          { label: 'Cards (numbered 01, 02… in this order)', itemLabel: (props) => props.fields.title.value || 'Service' },
        ),
      },
    }),

    // ─── Free audit page (/audit) — Figma 693:32477. Requests arrive in Netlify → Forms ("audit").
    auditPage: singleton({
      label: 'Free audit page',
      path: 'src/content/pages/audit',
      format: { data: 'yaml' },
      schema: {
        tag: fields.text({ label: 'Badge — red part', description: 'e.g. "FREE"' }),
        label: fields.text({ label: 'Badge — grey part', description: 'e.g. "WEBSITE AUDIT"' }),
        title: fields.text({ label: 'Heading', multiline: true, validation: { isRequired: true } }),
        subtitle: fields.text({ label: 'Subheading', multiline: true }),
        points: fields.array(fields.text({ label: 'Point' }), { label: 'What they get (check list)', itemLabel: (props) => props.value || 'Point' }),
        formTitle: fields.text({ label: 'Form title', description: 'e.g. "Request your audit"' }),
        fields: fields.object(
          {
            name: fields.object(
              { label: fields.text({ label: 'Label', validation: { isRequired: true } }), placeholder: fields.text({ label: 'Example text (grey)' }) },
              { label: 'Your name' },
            ),
            email: fields.object(
              { label: fields.text({ label: 'Label', validation: { isRequired: true } }), placeholder: fields.text({ label: 'Example text (grey)' }) },
              { label: 'Email' },
            ),
            website: fields.object(
              { label: fields.text({ label: 'Label', validation: { isRequired: true } }), placeholder: fields.text({ label: 'Example text (grey)' }) },
              { label: 'Website' },
            ),
            sell: fields.object(
              { label: fields.text({ label: 'Label', validation: { isRequired: true } }), placeholder: fields.text({ label: 'Example text (grey)' }) },
              { label: 'What do you sell?' },
            ),
            goal: fields.object(
              { label: fields.text({ label: 'Label', validation: { isRequired: true } }), placeholder: fields.text({ label: 'Example text (grey)' }) },
              { label: 'What do you want more of?' },
            ),
          },
          { label: 'Form fields', description: 'Labels and grey example text. Name, email and website are required.' },
        ),
        buttonLabel: fields.text({ label: 'Button label', description: 'e.g. "Send my free audit"' }),
        note: fields.text({ label: 'Small note under the button' }),
        successTitle: fields.text({ label: 'After sending — title', description: 'Replaces the form once it is sent.' }),
        successText: fields.text({ label: 'After sending — text', multiline: true }),
      },
    }),

    // ─── Resources page (/resources) — Figma 693:32532. Guides: the collection below.
    resourcesPage: singleton({
      label: 'Page',
      path: 'src/content/resources/page',
      format: { data: 'yaml' },
      schema: {
        tag: fields.text({ label: 'Badge — red part', description: 'e.g. "RESOURCES"' }),
        label: fields.text({ label: 'Badge — grey part', description: 'e.g. "GUIDES FOR STUDIO OWNERS"' }),
        title: fields.text({ label: 'Heading', multiline: true, validation: { isRequired: true } }),
        subtitle: fields.text({ label: 'Subheading', multiline: true }),
        filters: fields.array(fields.text({ label: 'Category' }), {
          label: 'Filter buttons (after "All")',
          description: 'Each must match a guide’s Category exactly. Guides in other categories only show under "All".',
          itemLabel: (props) => props.value || 'Category',
        }),
        readLabel: fields.text({ label: 'Link text on the featured guide', description: 'e.g. "Read guide →"' }),
        ctaTitle: fields.text({ label: 'Bottom box — title' }),
        ctaText: fields.text({ label: 'Bottom box — text', multiline: true }),
        ctaLabel: fields.text({ label: 'Bottom box — button label', description: 'e.g. "Get a free audit"' }),
        ctaUrl: fields.text({ label: 'Bottom box — button link', description: 'e.g. /audit' }),
        guideTag: fields.text({ label: 'Guide pages — badge red part', description: 'e.g. "GUIDE". The grey part is the guide’s category + reading time.', defaultValue: 'GUIDE' }),
        byline: fields.text({ label: 'Guide pages — author line', description: 'e.g. "By Emon Arefin". Reading time and date follow it.', defaultValue: 'By Emon Arefin' }),
        relatedTitle: fields.text({ label: 'Guide pages — heading above other guides', defaultValue: 'Keep reading' }),
      },
    }),
    // ─── Legal pages: Privacy (/privacy, Figma 699:58343) and Terms (/terms, Figma 699:36093). Same fields.
    privacyPage: singleton({ label: 'Privacy policy', path: 'src/content/pages/privacy', format: { data: 'yaml' }, schema: legalFields('PRIVACY POLICY') }),
    termsPage: singleton({ label: 'Terms and conditions', path: 'src/content/pages/terms', format: { data: 'yaml' }, schema: legalFields('TERMS AND CONDITIONS') }),
    // ─── AI crawlers page (/ai-crawlers): only the header is edited here. Everything below it is built from
    // the rest of the dashboard (Settings, About, Pricing, FAQ, Services, Projects, Testimonials, Guides),
    // the same content as /llms.txt (src/lib/llms.ts).
    aiPage: singleton({
      label: 'AI crawlers',
      path: 'src/content/pages/ai-crawlers',
      format: { data: 'yaml' },
      schema: {
        tag: fields.text({ label: 'Badge: red tag', defaultValue: 'AI' }),
        label: fields.text({ label: 'Badge: grey label', defaultValue: 'FOR AI CRAWLERS' }),
        title: fields.text({ label: 'Title', validation: { isRequired: true } }),
        intro: fields.text({ label: 'Intro', multiline: true, description: 'Who this page is for. The rest of the page fills itself from the dashboard.' }),
        filesTitle: fields.text({ label: 'Plain-text box: title', defaultValue: 'Plain-text versions' }),
        filesText: fields.text({ label: 'Plain-text box: text', multiline: true }),
        metaDescription: fields.text({ label: 'Search description', multiline: true, description: 'Shown by Google. Empty = the intro.' }),
      },
    }),

    // ─── Thank you page (/thank-you) — shown after someone books a call (Cal.com).
    thanksPage: singleton({
      label: 'Thank you page',
      path: 'src/content/pages/thank-you',
      format: { data: 'yaml' },
      schema: {
        tag: fields.text({ label: 'Badge — red part', description: 'e.g. "BOOKED"' }),
        label: fields.text({ label: 'Badge — grey part', description: 'e.g. "SEE YOU ON THE CALL"' }),
        title: fields.text({ label: 'Heading', validation: { isRequired: true } }),
        intro: fields.text({
          label: 'Intro',
          multiline: true,
          description: 'Your email address (from Settings) is added at the end automatically, followed by ":".',
        }),
        steps: fields.array(fields.text({ label: 'Item' }), {
          label: 'Things to send (numbered cards)',
          itemLabel: (props) => props.value || 'Item',
        }),
        callTitle: fields.text({ label: 'Grey box — title', description: 'e.g. "What happens on the call"' }),
        callText: fields.text({ label: 'Grey box — text', multiline: true }),
        ctaLabel: fields.text({ label: 'Button label', description: 'e.g. "See recent work"' }),
        ctaUrl: fields.text({ label: 'Button link', description: 'A page on this site (/work) or a full address.' }),
      },
    }),

    // ─── 404 page — shown for any address that doesn't exist.
    notFoundPage: singleton({
      label: '404 page',
      path: 'src/content/pages/not-found',
      format: { data: 'yaml' },
      schema: {
        tag: fields.text({ label: 'Badge', description: 'e.g. "PAGE NOT FOUND"' }),
        title: fields.text({ label: 'Heading', validation: { isRequired: true } }),
        text: fields.text({ label: 'Text', multiline: true }),
        primaryLabel: fields.text({ label: 'Dark button — label', description: 'e.g. "Back to home"' }),
        primaryUrl: fields.text({ label: 'Dark button — link', description: 'e.g. "/"' }),
        secondaryLabel: fields.text({ label: 'White button — label', description: 'e.g. "See the work"' }),
        secondaryUrl: fields.text({ label: 'White button — link', description: 'e.g. "/work"' }),
      },
    }),
    projectOrder: singleton({
      label: 'Project order',
      path: 'src/content/order/projects',
      format: { data: 'yaml' },
      schema: {
        projects: fields.array(
          fields.relationship({ label: 'Project', collection: 'projects', validation: { isRequired: true } }),
          {
            label: 'Projects (drag to reorder)',
            description:
              'Top = 1st on the site, then 2nd, 3rd… Drag the handle on the left to move a project, then Save. This list fills itself from Projects (new ones join at the bottom, deleted ones disappear), so please don’t use Add here. Hidden projects stay hidden wherever they are.',
            itemLabel: (props) => props.value ?? 'Choose a project',
          },
        ),
      },
    }),

    // ─── Design (sidebar → Design) ──────────────────────────────────────────
    designColors: singleton({
      label: 'Colours',
      path: 'src/content/design/colors',
      format: { data: 'yaml' },
      schema: {
        brand: fields.object(
          { accent: color('Brand / accent', '#FF280F', 'Button hover background and the text-link roll colour.') },
          { label: 'Brand' },
        ),
        text: fields.object(
          {
            primary: color('Text primary', '#162026'),
            secondary: color('Text secondary', '#5F6A71'),
            tertiary: color('Text tertiary', '#656E74'),
            inverse: color('Text inverse', '#FFFFFF'),
          },
          { label: 'Text', layout: [6, 6, 6, 6] },
        ),
        background: fields.object(
          {
            primary: color('Background primary', '#FFFFFF'),
            secondary: color('Background secondary', '#F5F5F7'),
            tertiary: color('Background tertiary', '#E8E8ED'),
          },
          { label: 'Background', layout: [4, 4, 4] },
        ),
        border: fields.object(
          {
            primary: color('Border primary', '#E3E5E8'),
            secondary: color('Border secondary', '#D5D9DD'),
            subtle: color('Border subtle', 'rgba(0,0,0,.12)'),
          },
          { label: 'Border colours', layout: [4, 4, 4] },
        ),
        button: fields.object(
          {
            primaryBg: color('Primary background', '#162026'),
            primaryText: color('Primary text', '#FFFFFF'),
            primaryChip: color('Primary chip', 'rgba(255,255,255,.16)'),
            secondaryBg: color('Secondary background', '#FFFFFF'),
            secondaryText: color('Secondary text', '#162026'),
            secondaryBorder: color('Secondary border', '#E3E5E8'),
          },
          { label: 'Buttons', layout: [4, 4, 4, 4, 4, 4] },
        ),
        surface: fields.object(
          {
            overlay: color('Overlay (card hover, nav, arrows)', 'rgba(255,255,255,.90)'),
            scrim: color('Scrim (behind the project modal)', 'rgba(8,13,15,.55)'),
            live: color('Live dot (“Currently”)', '#34C759'),
          },
          { label: 'Surfaces & status', layout: [4, 4, 4] },
        ),
      },
    }),
    designBorders: singleton({
      label: 'Borders',
      path: 'src/content/design/borders',
      format: { data: 'yaml' },
      schema: {
        widths: fields.object(
          {
            hairline: fields.number({ label: 'Border weight (px)', description: 'Nav & footer lines, dividers, outlines, arrow button.', defaultValue: 1, step: 0.5 }),
            thin: fields.number({ label: 'Secondary button border (px)', description: '"See works" outline.', defaultValue: 0.5, step: 0.5 }),
          },
          { label: 'Border weights', layout: [6, 6] },
        ),
      },
    }),
    designRadius: singleton({
      label: 'Corner radius',
      path: 'src/content/design/radius',
      format: { data: 'yaml' },
      schema: {
        global: fields.object(
          {
            all: fields.number({
              label: 'All corners (px)',
              description: 'Applies to every element below whose own field is empty. 0 = sharp, 999 = pill / circle.',
              defaultValue: 0,
              step: 1,
              validation: { min: 0, max: 999 },
            }),
          },
          { label: 'Global' },
        ),
        buttons: fields.object(
          {
            btnPrimary: radius('Dark button', '"Book a free call", "See all projects", "Start your project" …'),
            btnChip: radius('Dark button – arrow box', 'The small square with the arrow inside the dark button. Tip: button radius − 4 looks even.'),
            btnSecondary: radius('Outline button', 'White button with a thin border (e.g. "Visit live site").'),
            btnAccent: radius('Orange button', 'The plain orange button.'),
            btnPhoto: radius('Orange photo button', 'Hero "Book a free call" with your photo.'),
            btnPhotoChip: radius('Orange photo button – photo box', 'The light square with your photo inside it.'),
            arrowBtn: radius('Arrow box (Work cards)', 'The ↗ box next to "View project".'),
            closeBtn: radius('Pop-up close button (✕)'),
            carouselArrow: radius('Carousel arrows', 'Showcase, Testimonials and the pop-up thumbnail strip.'),
            waBox: radius('Nav WhatsApp box', 'Desktop nav, left of "Book a free call".'),
            contactBox: radius('Email / WhatsApp boxes', 'FAQ card, Book a call header, footer.'),
            menuBtn: radius('Phone menu button (☰)'),
            aiBtn: radius('Footer AI-summary buttons'),
          },
          { label: 'Buttons' },
        ),
        chips: fields.object(
          {
            filter: radius('Filter buttons', 'Work page and Resources filters.'),
            tag: radius('Grey tags', 'Project pop-up tags, testimonial tags, AI crawlers page links.'),
            tagRed: radius('Red tags', 'How it works, Pricing, Book a call details, hero badges.'),
            tagRedDot: radius('Red tag – small square'),
            badge: radius('Hero badge', 'The bordered label above the heading (PPF, Work, service pages).'),
            audienceChip: radius('Audience chips (PPF page)'),
            dotsBar: radius('Carousel dots – bar', 'Grey bar behind the Showcase dots.'),
            dot: radius('Carousel dots', 'Showcase + Testimonials. 999 = round.'),
          },
          { label: 'Filters, tags & badges' },
        ),
        home: fields.object(
          {
            workCard: radius('Work card', 'The grey tile.'),
            workThumb: radius('Work card – thumbnail', 'The image inside the tile (shows when Work cards padding > 0).'),
            showcase: radius('Showcase images'),
            logoStrip: radius('Hero logo strip', 'Tablet + desktop only; on phones the strip runs edge to edge with square ends.'),
            testimonial: radius('Testimonial cards'),
            avatar: radius('Avatars', 'Testimonials + Pricing quote. 999 = circle.'),
            step: radius('How it works cards'),
            plan: radius('Pricing cards'),
            planQuote: radius('Pricing – client quote box'),
            planCustom: radius('Pricing – custom project box'),
            faqItem: radius('FAQ question rows'),
            faqIcon: radius('FAQ + icon box', 'The small box with the + on the right of each question.'),
            faqCard: radius('FAQ "Can’t find your answer?" card'),
            faqPhoto: radius('FAQ card – photo'),
          },
          { label: 'Cards & images — Home' },
        ),
        pages: fields.object(
          {
            serviceCard: radius('Service cards (/services)'),
            otherService: radius('"Other services" cards', 'Bottom of each service page.'),
            ppfCard: radius('PPF page cards'),
            seoList: radius('PPF "Built to be found" box'),
            aboutPhoto: radius('About – photo'),
            statCard: radius('About – stat cards'),
            lens: radius('About – Lens photos'),
            guideThumb: radius('Guide thumbnails', 'Resources cards + related guides.'),
            featCard: radius('Featured guide card'),
            guideCover: radius('Guide page – cover image'),
            ctaBox: radius('Guide boxes', 'Resources CTA, guide CTA and note boxes.'),
            thanks: radius('Thank-you page boxes'),
            auditCard: radius('Free audit – form card'),
            input: radius('Form fields', 'Free audit inputs.'),
            aiBoxes: radius('AI crawlers page boxes'),
          },
          { label: 'Cards & images — other pages' },
        ),
        overlays: fields.object(
          {
            modal: radius('Pop-ups', 'Project + booking pop-ups. On phones only the top corners round.'),
            galleryMain: radius('Pop-up – main image'),
            galleryThumb: radius('Pop-up – thumbnails'),
            cal: radius('Calendar box'),
            cookie: radius('Cookie banner'),
          },
          { label: 'Pop-ups & embeds' },
        ),
      },
    }),
    designHero: singleton({
      label: 'Hero layout',
      path: 'src/content/design/hero',
      format: { data: 'yaml' },
      schema: {
        desktop: fields.object(
          {
            portraitSize: fields.number({ label: 'Portrait size (px)', defaultValue: 168, step: 1 }),
            gapBelowNav: fields.number({ label: 'Gap: nav → portrait (px)', defaultValue: 79, step: 1 }),
            spaceBelowButtons: fields.number({ label: 'Gap: logo strip → hero bottom (px)', defaultValue: 44, step: 1 }),
          },
          { label: 'Desktop (1024px and wider)', layout: [4, 4, 4] },
        ),
        mobile: fields.object(
          {
            portraitSize: fields.number({ label: 'Portrait size (px)', defaultValue: 120, step: 1 }),
            gapBelowNav: fields.number({ label: 'Gap: nav → portrait (px)', defaultValue: 40, step: 1 }),
            spaceBelowButtons: fields.number({ label: 'Gap: logo strip → hero bottom (px)', defaultValue: 48, step: 1 }),
          },
          { label: 'Phone & tablet', layout: [4, 4, 4] },
        ),
      },
    }),

    designCards: singleton({
      label: 'Work cards',
      path: 'src/content/design/cards',
      format: { data: 'yaml' },
      schema: {
        desktop: fields.object(
          {
            paddingY: fields.number({ label: 'Padding top & bottom (px)', description: 'Space between the card edge and the thumbnail before hover. 0 = edge to edge.', defaultValue: 32, step: 1 }),
            paddingX: fields.number({ label: 'Padding left & right (px)', defaultValue: 24, step: 1 }),
          },
          { label: 'Desktop (1024px and wider)', layout: [6, 6] },
        ),
        mobile: fields.object(
          {
            paddingY: fields.number({ label: 'Padding top & bottom (px)', defaultValue: 16, step: 1 }),
            paddingX: fields.number({ label: 'Padding left & right (px)', defaultValue: 12, step: 1 }),
          },
          { label: 'Phone & tablet', layout: [6, 6] },
        ),
      },
    }),

    // ─── Motion (sidebar → Motion): one page per component ──────────────────
    motionHero: singleton({
      label: 'Hero intro',
      path: 'src/content/motion/hero',
      format: { data: 'yaml' },
      schema: {
        heroArc: anim('Arc', { bezier: '0.15, 0.32, 0.1, 0.93', time: 1.2, delay: 0 }),
        heroPortrait: anim('Portrait', { bezier: '0.15, 0.32, 0.1, 0.93', time: 1.4, delay: 0.1 }),
        heroPill: anim('Name pill', { bezier: '0.22, 1, 0.36, 1', time: 0.7, delay: 0.45 }),
        heroTitle: anim('Heading', { bezier: '0.22, 1, 0.36, 1', time: 0.7, delay: 0.52 }),
        heroSubtitle: anim('Subtitle', { bezier: '0.22, 1, 0.36, 1', time: 0.7, delay: 0.59 }),
        heroSecondaryButton: anim('"See works" button', { bezier: '0.22, 1, 0.36, 1', time: 0.7, delay: 0.66 }),
        heroPrimaryButton: anim('"Book a call" button', { bezier: '0.22, 1, 0.36, 1', time: 0.7, delay: 0.73 }),
      },
    }),
    motionParallax: singleton({
      label: 'Hero parallax',
      path: 'src/content/motion/parallax',
      format: { data: 'yaml' },
      schema: {
        heroParallax: fields.object(
          {
            contentSpeed: fields.number({ label: 'Arc + text: up speed (% of scroll)', description: 'Live site: 10.85', defaultValue: 10.85, step: 0.05 }),
            contentScale: fields.number({ label: 'Arc + text: grow (% per 1000px scrolled)', description: 'Live site: 1.6', defaultValue: 1.6, step: 0.1 }),
            portraitSpeed: fields.number({ label: 'Portrait: down speed (% of scroll)', description: 'Live site: 1.6', defaultValue: 1.6, step: 0.05 }),
            portraitScale: fields.number({ label: 'Portrait: shrink (% per 1000px scrolled)', description: 'Live site: 3.2', defaultValue: 3.2, step: 0.1 }),
          },
          { label: 'Hero parallax (while scrolling past the sticky hero)', layout: [6, 6, 6, 6] },
        ),
      },
    }),
    motionNav: singleton({
      label: 'Nav intro',
      path: 'src/content/motion/nav',
      format: { data: 'yaml' },
      schema: {
        navIntro: anim(
          'Nav intro (Home)',
          { bezier: '0, 0.77, 0.56, 1', time: 1, delay: 0.1 },
          {
            distance: fields.number({ label: 'Distance (px)', description: 'How far above each item starts.', defaultValue: 150, step: 1 }),
            linkStagger: fields.number({ label: 'Link stagger (s)', description: 'Gap between each nav link.', defaultValue: 0.05, step: 0.01 }),
            buttonGap: fields.number({ label: '"Hire Me" extra delay (s)', description: 'Added after the last link.', defaultValue: 0.1, step: 0.01 }),
          },
        ),
      },
    }),
    motionReveal: singleton({
      label: 'Scroll reveal',
      path: 'src/content/motion/reveal',
      format: { data: 'yaml' },
      schema: {
        reveal: anim(
          'Scroll reveal (whole site)',
          { bezier: '0.22, 1, 0.36, 1', time: 0.8 },
          {
            distance: fields.number({ label: 'Distance (px)', description: 'How far below each element starts.', defaultValue: 24, step: 1 }),
            stagger: fields.number({ label: 'Stagger (s)', description: 'Gap between elements that appear together.', defaultValue: 0.05, step: 0.01 }),
          },
        ),
      },
    }),
    motionButtons: singleton({
      label: 'Buttons',
      path: 'src/content/motion/buttons',
      format: { data: 'yaml' },
      schema: { buttonSweep: anim('Button hover (colour + chip move)', { bezier: '0.22, 1, 0.36, 1', time: 0.45 }) },
    }),
    motionCards: singleton({
      label: 'Work card hover',
      path: 'src/content/motion/cards',
      format: { data: 'yaml' },
      schema: { cardHover: anim('Work card hover', { bezier: '0, 0, 0.58, 1', time: 0.35, preset: 'easeOut' }) },
    }),
    motionTextRoll: singleton({
      label: 'Text link roll',
      path: 'src/content/motion/text-roll',
      format: { data: 'yaml' },
      schema: {
        textRoll: anim(
          'Text link roll',
          { bezier: '0.22, 1, 0.36, 1', time: 0.5 },
          { stagger: fields.number({ label: 'Letter stagger (s)', defaultValue: 0.02, step: 0.005 }) },
        ),
      },
    }),
    motionModal: singleton({
      label: 'Project modal',
      path: 'src/content/motion/modal',
      format: { data: 'yaml' },
      schema: { modal: anim('Project modal open / close', { bezier: '0.22, 1, 0.36, 1', time: 0.3 }) },
    }),

    motionMenu: singleton({
      label: 'Mobile menu',
      path: 'src/content/motion/menu',
      format: { data: 'yaml' },
      schema: {
        menuPanel: anim('Menu panel (slides down)', { bezier: '0.22, 1, 0.36, 1', time: 0.6 }),
        menuItems: anim(
          'Menu items (links from the left; button, social links and © line from below)',
          { bezier: '0.22, 1, 0.36, 1', time: 0.5, delay: 0.15 },
          {
            distance: fields.number({ label: 'Distance (px)', description: 'How far each item travels.', defaultValue: 12, step: 1 }),
            stagger: fields.number({ label: 'Stagger (s)', description: 'Gap between each item.', defaultValue: 0.05, step: 0.01 }),
          },
        ),
      },
    }),

    // ─── Site settings ──────────────────────────────────────────────────────
    settings: singleton({
      label: 'Settings',
      path: 'src/content/settings/settings',
      format: { data: 'yaml' },
      schema: {
        email: fields.text({ label: 'Contact email' }),
        whatsapp: fields.text({
          label: 'WhatsApp number',
          description: 'With country code, e.g. "+8801998192226". Shown next to the email in the FAQ card, Book a call and the footer. Empty = hidden.',
        }),
        calLink: fields.text({
          label: 'Cal.com link',
          description: 'Username/event, e.g. "emonarefin/30min".',
        }),
        homeTitle: fields.text({
          label: 'Home page title (SEO)',
          description: 'The blue link Google shows for the home page, and the browser tab. Keep it under ~60 characters; put what you do and who for first.',
        }),
        siteDescription: fields.text({
          label: 'Site description (SEO)',
          description: 'Home page text under the title in Google, and in link previews. ~150 characters.',
          multiline: true,
        }),
        analytics: fields.object(
          {
            gaId: fields.text({
              label: 'Google Analytics 4 Measurement ID',
              description: 'Looks like "G-XXXXXXXXXX" (Analytics → Admin → Data streams → Website). Empty = Google Analytics off.',
            }),
            clarityId: fields.text({
              label: 'Microsoft Clarity Project ID',
              description: 'About 10 letters and numbers (Clarity → Settings → Overview). Empty = Clarity off.',
            }),
          },
          {
            label: 'Analytics',
            description: 'Both load only after a visitor clicks "Accept" in the cookie banner. The banner only appears when at least one ID is filled in.',
          },
        ),
        socialLinks: fields.array(
          fields.object({
            label: fields.text({ label: 'Name', description: 'e.g. "LinkedIn"', validation: { isRequired: true } }),
            url: fields.url({ label: 'Link', description: 'Leave empty to show the name as plain text.' }),
            showInMenu: fields.checkbox({ label: 'Show in the mobile menu', defaultValue: true }),
          }),
          {
            label: 'Social links',
            description: 'Footer "Social" column (all of them) and the mobile menu (the ticked ones). Add, remove or drag to reorder.',
            itemLabel: (props) => props.fields.label.value || 'Social link',
          },
        ),
        industries: fields.object(
          {
            heading: fields.text({ label: 'Column heading', defaultValue: 'Services' }),
            items: fields.array(
              fields.object({
                label: fields.text({ label: 'Text', validation: { isRequired: true } }),
                url: fields.text({ label: 'Link (optional)', description: 'A page on this site, e.g. /ppf-studios, or a full address (https://…). Leave empty for plain text.' }),
              }),
              { label: 'Items', description: 'Add, remove or drag to reorder.', itemLabel: (props) => props.fields.label.value || 'Item' },
            ),
          },
          { label: 'Footer: middle column (Services)' },
        ),
        aiSummary: fields.array(
          fields.object({
            name: fields.text({ label: 'Name', description: 'e.g. "ChatGPT" — read out by screen readers and shown on hover.' }),
            icon: fields.image({
              label: 'Icon (PNG, WebP or SVG)',
              description: 'Square works best; shown at 22 × 22 inside the 36px button.',
              directory: 'src/assets/brand/ai',
              publicPath: '../../assets/brand/ai/',
            }),
            url: fields.url({ label: 'Link', description: 'Opens in a new tab, e.g. https://chatgpt.com/?q=…' }),
          }),
          {
            label: 'AI summary buttons (footer)',
            description: 'The "Get an AI summary of Emon" buttons in the footer.',
            itemLabel: (props) => props.fields.name.value || 'AI assistant',
          },
        ),
      },
    }),

    // ─── Pricing (Home page → Pricing) ──────────────────────────────────────
    pricing: singleton({
      label: 'Pricing',
      path: 'src/content/pricing/pricing',
      format: { data: 'yaml' },
      schema: {
        eyebrow: fields.text({ label: 'Small label', defaultValue: 'Pricing' }),
        title: fields.text({ label: 'Heading', defaultValue: 'Simple pricing. No surprises.' }),
        plans: fields.array(
          fields.object({
            name: fields.text({ label: 'Plan name' }),
            badge: fields.text({ label: 'Red tag (optional)', description: 'e.g. "Homepage first, free"' }),
            description: fields.text({ label: 'Description', multiline: true }),
            price: fields.text({ label: 'Price', description: 'e.g. "$1,000"' }),
            unit: fields.text({ label: 'Unit', description: 'e.g. "one-time" or "/ month"' }),
            note: fields.text({ label: 'Small note under the price', description: 'e.g. "50% when you approve your homepage · 50% at launch."' }),
            ctaLabel: fields.text({ label: 'Button label', defaultValue: 'Book a free call' }),
            featuresHeading: fields.text({ label: 'List heading', defaultValue: 'What’s included' }),
            featuresHeadingStrong: fields.checkbox({ label: 'Dark, bold list heading', description: 'Off = small grey heading.', defaultValue: false }),
            features: fields.array(fields.text({ label: 'Feature' }), {
              label: 'List',
              itemLabel: (props) => props.value || 'Feature',
            }),
            testimonial: fields.relationship({
              label: 'Quote at the bottom (person)',
              collection: 'testimonials',
              description: 'Name, role and photo come from Content → Testimonials. Empty = no quote.',
            }),
            quote: fields.text({
              label: 'Quote text (optional)',
              description: 'Leave empty to use the testimonial’s own quote.',
              multiline: true,
            }),
          }),
          {
            label: 'Plans',
            description: 'Exactly two plans.',
            itemLabel: (props) => props.fields.name.value || 'Plan',
            validation: { length: { min: 2, max: 2 } },
          },
        ),
        custom: fields.object(
          {
            title: fields.text({ label: 'Title', defaultValue: 'Not sure yet, or need something different?' }),
            text: fields.text({ label: 'Text', multiline: true }),
            ctaLabel: fields.text({ label: 'Button label', defaultValue: 'Book a Free Call' }),
          },
          { label: 'Box under the plans' },
        ),
      },
    }),
  },
});
