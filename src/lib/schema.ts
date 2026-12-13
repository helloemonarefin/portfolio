/**
 * Structured data (schema.org JSON-LD): machine-readable facts for Google, Bing and AI assistants.
 * Base.astro always writes the site-wide part (Person + WebSite); pages add their own pieces through
 * the `schema` prop (Service, Article, BreadcrumbList). The FAQ section writes its own FAQPage.
 * Everything comes from the CMS (Settings, Pricing), so prices and links stay in sync with the site.
 * Check with https://search.google.com/test/rich-results after deploy.
 */
import { getPricing, getSettings } from './content';

export const SITE = 'https://emonarefin.com';
export const PERSON_ID = `${SITE}/#person`;
export const WEBSITE_ID = `${SITE}/#website`;

export type Schema = Record<string, unknown>;

const abs = (path: string) => new URL(path, SITE).href;

/** Person (Emon) + WebSite: on every page. */
export async function siteSchema(): Promise<Schema[]> {
  const s = await getSettings();
  const sameAs = s.socialLinks.map((l) => l.url).filter(Boolean);
  return [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: 'Emon Arefin',
      url: SITE,
      image: abs('/og.png'),
      jobTitle: 'Website designer',
      description: s.siteDescription || undefined,
      email: s.email ? `mailto:${s.email}` : undefined,
      telephone: s.whatsapp || undefined,
      address: { '@type': 'PostalAddress', addressCountry: 'BD' },
      knowsAbout: [
        'Website design',
        'Websites for PPF studios',
        'Websites for ceramic coating and detailing studios',
        'Website redesign',
        'Website migration',
        'Conversion rate optimisation',
        'Local SEO',
      ],
      sameAs: sameAs.length ? sameAs : undefined,
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: SITE,
      name: 'Emon Arefin',
      inLanguage: 'en',
      publisher: { '@id': PERSON_ID },
    },
  ];
}

/** "$1,000" → "1000". */
const amount = (price: string) => price.replace(/[^0-9.]/g, '');

/** The Pricing plans as schema.org Offers (one-time plan + monthly plan). */
export async function pricingOffers(): Promise<Schema[]> {
  const pricing = await getPricing();
  return pricing.plans
    .filter((p) => amount(p.price))
    .map((p) => {
      const monthly = /month/i.test(p.unit ?? '');
      return {
        '@type': 'Offer',
        name: p.name,
        description: p.description || undefined,
        price: amount(p.price),
        priceCurrency: 'USD',
        ...(monthly
          ? {
              priceSpecification: {
                '@type': 'UnitPriceSpecification',
                price: amount(p.price),
                priceCurrency: 'USD',
                unitCode: 'MON',
                referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
              },
            }
          : {}),
      };
    });
}

/** A service Emon sells (service pages, /ppf-studios, Home). */
export async function serviceSchema(opts: {
  name: string;
  description?: string;
  path: string;
  serviceType?: string;
  withPricing?: boolean;
}): Promise<Schema> {
  return {
    '@type': 'Service',
    '@id': `${abs(opts.path)}#service`,
    name: opts.name,
    description: opts.description || undefined,
    url: abs(opts.path),
    serviceType: opts.serviceType ?? 'Website design',
    provider: { '@id': PERSON_ID },
    areaServed: { '@type': 'Place', name: 'Worldwide' },
    audience: { '@type': 'BusinessAudience', audienceType: 'PPF, ceramic coating, tint and detailing studios' },
    offers: opts.withPricing ? await pricingOffers() : undefined,
  };
}

/** Breadcrumb trail, e.g. Home › Services › Website design. Last item = the current page. */
export function breadcrumbSchema(items: { name: string; path: string }[]): Schema {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

/** A guide on /resources/<slug>. */
export function articleSchema(opts: {
  title: string;
  description?: string;
  path: string;
  image?: string;
  date?: string;
  section?: string;
}): Schema {
  return {
    '@type': 'Article',
    headline: opts.title,
    description: opts.description || undefined,
    url: abs(opts.path),
    mainEntityOfPage: abs(opts.path),
    image: opts.image ? abs(opts.image) : abs('/og.png'),
    datePublished: opts.date || undefined,
    dateModified: opts.date || undefined,
    articleSection: opts.section || undefined,
    inLanguage: 'en',
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
  };
}

/** FAQ questions + answers. */
export function faqSchema(items: { question: string; answer?: string }[]): Schema | null {
  const qa = items.filter((i) => i.question && i.answer);
  if (qa.length === 0) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: qa.map((i) => ({
      '@type': 'Question',
      name: i.question,
      acceptedAnswer: { '@type': 'Answer', text: i.answer },
    })),
  };
}

/** One <script type="application/ld+json"> body. Empty values are dropped; "<" is escaped so text can't close the tag. */
export function toJsonLd(graph: Schema[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, (_k, v) =>
    v === undefined || v === '' ? undefined : v,
  ).replace(/</g, '\\u003c');
}
