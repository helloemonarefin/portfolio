/**
 * Site summary for AI assistants (ChatGPT, Claude, Perplexity, Gemini, Copilot …).
 * ONE source, two outputs, so they always say the same thing:
 *   - /llms.txt and /llms-full.txt (plain Markdown, llmstxt.org): toMarkdown()
 *   - /ai-crawlers (HTML page, linked in the footer): src/pages/ai-crawlers.astro
 * Built from the CMS on every build: Settings, About, Pricing, How it works, FAQ, Services, Projects,
 * Testimonials, Guides. `full` adds the service details and the full text of every guide (llms-full.txt).
 */
import {
  getGuides,
  getHomeSection,
  getPricing,
  getProjects,
  getServicePages,
  getSettings,
  getTestimonials,
  guideHref,
} from './content';
import { SITE } from './schema';

export const abs = (path: string) => new URL(path, SITE).href;
const clean = (t: string | undefined | null) => (t ?? '').replace(/\s+/g, ' ').trim();
const unquote = (t: string) => clean(t).replace(/^[“"]|[”"]$/g, '');
const short = (t: string, n = 200) => (t.length > n ? `${t.slice(0, n - 3).trimEnd()}…` : t);

export type LinkItem = { label?: string; text: string; href?: string };
export type Block =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'facts'; items: { label: string; value: string; href?: string }[] }
  | { type: 'list'; items: LinkItem[] }
  | { type: 'numbered'; items: string[] }
  | { type: 'steps'; items: { title: string; text: string }[] }
  | { type: 'plans'; items: { name: string; price: string; unit: string; text: string; note: string; features: string[] }[] }
  | { type: 'qa'; items: { q: string; a: string }[] }
  | { type: 'quotes'; items: { quote: string; by: string }[] };
export type Section = { id: string; heading: string; blocks: Block[] };
export type SiteSummary = { name: string; summary: string; intro: string; sections: Section[] };

export async function getSiteSummary(full = false): Promise<SiteSummary> {
  const settings = await getSettings();
  const about = await getHomeSection('aboutHero');
  const stats = await getHomeSection('aboutStats');
  const how = await getHomeSection('homeHow');
  const faq = await getHomeSection('homeFaq');
  const ppfFaq = await getHomeSection('ppfFaq');
  const pricing = await getPricing();
  const services = await getServicePages();
  const projects = await getProjects();
  const testimonials = await getTestimonials();
  const guides = await getGuides();

  const priceLine = pricing.plans.map((p) => `${p.name} ${p.price} ${clean(p.unit)}`.trim()).join(' · ');
  const wa = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}` : '';
  const sections: Section[] = [];

  sections.push({
    id: 'at-a-glance',
    heading: 'At a glance',
    blocks: [
      {
        type: 'facts',
        items: [
          { label: 'Name', value: 'Emon Arefin' },
          { label: 'What he does', value: 'Designs, writes and builds websites' },
          { label: 'Who for', value: 'PPF, ceramic coating, tint and detailing studios, and service businesses that sell on trust' },
          { label: 'Based in', value: 'Bangladesh (GMT+6), works remotely with clients worldwide' },
          { label: 'Prices', value: priceLine },
          { label: 'How to start', value: 'Free 30-minute call; homepage designed free before you pay' },
          { label: 'Book a call', value: 'emonarefin.com/#book', href: abs('/#book') },
          ...(settings.email ? [{ label: 'Email', value: settings.email, href: `mailto:${settings.email}` }] : []),
          ...(wa ? [{ label: 'WhatsApp', value: settings.whatsapp, href: wa }] : []),
        ],
      },
    ],
  });

  const aboutBlocks: Block[] = [];
  if (about.lead) aboutBlocks.push({ type: 'p', text: clean(about.lead) });
  about.paragraphs.forEach((p) => aboutBlocks.push({ type: 'p', text: clean(p) }));
  if (stats.items.length) aboutBlocks.push({ type: 'list', items: stats.items.map((s) => ({ label: s.value, text: s.label })) });
  sections.push({ id: 'about', heading: 'About', blocks: aboutBlocks });

  const pricingBlocks: Block[] = [
    {
      type: 'plans',
      items: pricing.plans.map((p) => ({
        name: p.name,
        price: p.price,
        unit: clean(p.unit),
        text: clean(p.description),
        note: clean(p.note),
        features: p.features.map(clean),
      })),
    },
  ];
  if (pricing.custom?.text) pricingBlocks.push({ type: 'p', text: `${clean(pricing.custom.title)} ${clean(pricing.custom.text)}`.trim() });
  sections.push({ id: 'pricing', heading: 'Pricing', blocks: pricingBlocks });

  const howBlocks: Block[] = [];
  if (how.title) howBlocks.push({ type: 'p', text: `${clean(how.title)} ${clean(how.subtitle)}`.trim() });
  howBlocks.push({ type: 'steps', items: how.steps.map((s) => ({ title: clean(s.title), text: clean(s.text) })) });
  sections.push({ id: 'how-it-works', heading: 'How it works', blocks: howBlocks });

  const serviceItems: LinkItem[] = [
    {
      label: 'Websites for PPF & ceramic coating studios',
      href: abs('/ppf-studios/'),
      text: 'The main offer: a complete studio website (packages, prices, gallery, quote form), homepage designed free first.',
    },
    ...services.map((s) => ({
      label: s.data.name,
      href: abs(`/services/${s.id}/`),
      text: clean(s.data.metaDescription || s.data.hero.subtitle),
    })),
    {
      label: 'Free website audit',
      href: abs('/audit/'),
      text: "A free video review of a studio's website: three things that cost bookings, and how to fix them.",
    },
  ];
  const serviceBlocks: Block[] = [{ type: 'list', items: serviceItems }];
  if (full) {
    services.forEach((s) => {
      serviceBlocks.push({ type: 'h3', text: s.data.name });
      if (s.data.who.items.length) {
        serviceBlocks.push({ type: 'p', text: "Who it's for:" });
        serviceBlocks.push({ type: 'list', items: s.data.who.items.map((i) => ({ text: clean(i) })) });
      }
      if (s.data.included.items.length) {
        serviceBlocks.push({ type: 'p', text: "What's included:" });
        serviceBlocks.push({ type: 'list', items: s.data.included.items.map((i) => ({ label: clean(i.title), text: clean(i.text) })) });
      }
    });
  }
  sections.push({ id: 'services', heading: 'Services', blocks: serviceBlocks });

  const seen = new Set<string>();
  const qa = [...faq.items, ...ppfFaq.items]
    .filter((q) => q.question && q.answer && !seen.has(q.question) && seen.add(q.question))
    .map((q) => ({ q: clean(q.question), a: clean(q.answer) }));
  sections.push({ id: 'faq', heading: 'Frequently asked questions', blocks: [{ type: 'qa', items: qa }] });

  sections.push({
    id: 'work',
    heading: 'Selected work',
    blocks: [
      {
        type: 'list',
        items: projects.map((p) => ({
          label: clean(p.data.title),
          text: clean(p.data.summary),
          href: p.data.liveSite?.show && p.data.liveSite.url ? p.data.liveSite.url : undefined,
        })),
      },
      { type: 'p', text: `All projects: ${abs('/work/')}` },
    ],
  });

  sections.push({
    id: 'reviews',
    heading: 'What clients say',
    blocks: [
      {
        type: 'quotes',
        items: testimonials.map((t) => ({ quote: unquote(t.data.quote), by: [t.data.name, t.data.role].filter(Boolean).join(', ') })),
      },
    ],
  });

  sections.push({
    id: 'guides',
    heading: 'Guides',
    blocks: [
      {
        type: 'list',
        items: guides.flatMap((g) => {
          const href = guideHref(g);
          if (!href) return [];
          const first = g.data.body.find((b) => b.discriminant === 'paragraph');
          const intro = clean(first && typeof first.value === 'string' ? first.value : '');
          return [
            {
              label: clean(g.data.title),
              href: href.startsWith('/') ? abs(href.replace(/\/?$/, '/')) : href,
              text: clean(g.data.excerpt) || short(intro),
            },
          ];
        }),
      },
    ],
  });

  sections.push({
    id: 'contact',
    heading: 'Contact and booking',
    blocks: [
      {
        type: 'list',
        items: [
          { label: 'Book a free 30-minute call', text: `Cal.com: https://cal.com/${settings.calLink}`, href: abs('/#book') },
          ...(settings.email ? [{ label: 'Email', text: settings.email, href: `mailto:${settings.email}` }] : []),
          ...(wa ? [{ label: 'WhatsApp', text: settings.whatsapp, href: wa }] : []),
          ...settings.socialLinks.filter((l) => l.url).map((l) => ({ label: l.label, text: l.url!, href: l.url! })),
        ],
      },
    ],
  });

  sections.push({
    id: 'pages',
    heading: 'Pages',
    blocks: [
      {
        type: 'list',
        items: [
          ['Home', '/'],
          ['Websites for PPF & ceramic coating studios', '/ppf-studios/'],
          ['Services', '/services/'],
          ['Work', '/work/'],
          ['About', '/about/'],
          ['Free website audit', '/audit/'],
          ['Resources (guides)', '/resources/'],
          ['For AI crawlers (this summary as a web page)', '/ai-crawlers/'],
          ['Privacy policy', '/privacy/'],
          ['Terms and conditions', '/terms/'],
        ].map(([label, path]) => ({ label, text: abs(path), href: abs(path) })),
      },
    ],
  });

  if (full) {
    const blocks: Block[] = [];
    guides
      .filter((g) => g.data.body.length > 0)
      .forEach((g) => {
        blocks.push({ type: 'h3', text: clean(g.data.title) }, { type: 'p', text: `Source: ${abs(`/resources/${g.id}/`)}` });
        g.data.body.forEach((b) => {
          if (b.discriminant === 'heading' || b.discriminant === 'subheading') blocks.push({ type: 'p', text: `**${clean(b.value)}**` });
          else if (b.discriminant === 'paragraph' || b.discriminant === 'note') blocks.push({ type: 'p', text: clean(b.value) });
          else if (b.discriminant === 'list') blocks.push({ type: 'list', items: b.value.map((i) => ({ text: clean(i) })) });
          else if (b.discriminant === 'numberedList') blocks.push({ type: 'numbered', items: b.value.map(clean) });
          else if (b.discriminant === 'cta') blocks.push({ type: 'p', text: `${clean(b.value.title)}: ${clean(b.value.text)}` });
        });
      });
    sections.push({ id: 'guides-full', heading: 'Guides: full text', blocks });
  }

  return {
    name: 'Emon Arefin',
    summary: clean(settings.siteDescription),
    intro:
      'Emon Arefin is a freelance website designer and developer who designs, writes and builds websites for PPF (paint protection film), ceramic coating, window tint and car detailing studios, and for other service businesses that sell on trust. He works remotely with clients worldwide from Bangladesh (GMT+6), mainly in the US and UK. Clients always work with him directly.',
    sections,
  };
}

/** Markdown for /llms.txt (full = false) and /llms-full.txt (full = true). */
export async function buildLlms(full: boolean): Promise<string> {
  const s = await getSiteSummary(full);
  const out: string[] = [`# ${s.name}`, '', `> ${s.summary}`, '', s.intro];
  const item = (i: LinkItem) => {
    const head = i.label ? (i.href ? `[${i.label}](${i.href})` : `**${i.label}**`) : '';
    return `- ${head}${head && i.text ? ': ' : ''}${i.text}`;
  };
  s.sections.forEach((sec) => {
    out.push('', `## ${sec.heading}`, '');
    sec.blocks.forEach((b) => {
      switch (b.type) {
        case 'p':
          out.push(b.text, '');
          break;
        case 'h3':
          out.push(`### ${b.text}`, '');
          break;
        case 'facts':
          out.push(b.items.map((f) => `- **${f.label}:** ${f.href && !f.href.startsWith('mailto:') ? f.href : f.value}`).join('\n'), '');
          break;
        case 'list':
          out.push(b.items.map(item).join('\n'), '');
          break;
        case 'numbered':
          out.push(b.items.map((t, n) => `${n + 1}. ${t}`).join('\n'), '');
          break;
        case 'steps':
          out.push(b.items.map((st, n) => `${n + 1}. **${st.title}**: ${st.text}`).join('\n'), '');
          break;
        case 'plans':
          b.items.forEach((p) => {
            out.push(`### ${p.name}: ${p.price} ${p.unit}`.trim(), '');
            if (p.text) out.push(p.text);
            if (p.note) out.push(p.note);
            if (p.features.length) out.push('', p.features.map((f) => `- ${f}`).join('\n'));
            out.push('');
          });
          break;
        case 'qa':
          b.items.forEach((q) => out.push(`### ${q.q}`, '', q.a, ''));
          break;
        case 'quotes':
          out.push(b.items.map((q) => `- "${q.quote}" (${q.by})`).join('\n'), '');
          break;
      }
    });
  });
  out.push('', `Web page version: ${abs('/ai-crawlers/')}`);
  if (!full) out.push(`Full text of every guide: ${abs('/llms-full.txt')}`);
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}
