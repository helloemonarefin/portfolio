# Emon Arefin Portfolio — Project Handbook

## Why this file exists (read this first)

**This handbook is how the project moves from one Claude Code conversation to the next.**

- **The problem: long conversations cost more.** Every message in a conversation re-sends the whole conversation so far, its "context window". After many edits in one chat, that context gets big and heavy, and every new message uses more credit.
- **The fix: start new conversations often.** Emon works in one conversation for a while, then switches to a fresh one. A fresh conversation starts with a small context, so each message is cheaper.
- **What this file does:** a new conversation knows nothing about the project, so everything it needs lives here: the design system, the dashboard, the file map, the current status, open questions and next steps. Emon shares this file at the start of a new chat, and Claude can carry on without Emon explaining the project again.
- **Why it's updated before every switch:** the next conversation only knows what this file says. So before Emon moves to a new chat, Claude updates this handbook (status, what was built, decisions, open questions, next steps) and commits it. If something isn't written here, the next conversation won't know it.

**What Claude should do with this file:**
1. **At the start of a new conversation:** read this file first, then `CLAUDE.md` (working rules + decisions log). Don't re-explore the whole codebase or re-ask things this file already answers. Read only the files the task needs.
2. **During the work:** keep replies and tool output lean (read parts of files, not whole folders) so the context stays small.
3. **Before the conversation ends, or when Emon announces a switch to a new chat:** update this file (mainly C5 Status and C6 Open questions, plus any part that changed), log decisions in `CLAUDE.md`, and commit both.
4. **If this file and the code disagree:** the code wins. Fix this file.

---

> **Read this first in every new session.** This file describes the project as it is built *today*
> (2026-12-12: Home v2, booking modal, and the pages /work, /ppf-studios, /about, /services + 4 service pages, /audit, /resources + guide pages, /privacy, /thank-you, 404 — every Figma "Agency Approach" page is built; 2026-12-13: 10 blog guides, /terms, new /privacy, share image, collapsible dashboard sidebar; 2026-12-17: phone overflow fix, opt-out analytics, "Show thumbnail in the pop-up" switch; see C5). It sits on top of `CLAUDE.md` (working rules + full decisions
> log), `DESIGN_SYSTEM.md` and `BUILD_PROMPT.md` (the original specs). **If this file and the code
> disagree, the code wins. Then update this file.** If something isn't covered: check Figma, then
> ask Emon. Never invent.

**Contents**
- Why this file exists (top): credit-saving handover between conversations
- Part A: Design system (tokens, type, spacing, components, motion, rules)
- Part B: Dashboard (Keystatic CMS): how content and design are managed
- Part C: Project context for a new session (stack, files, workflow, status, open items)

---

# Part A — Design System

## A1. Principles

- **Corners come from the dashboard.** Sharp (`0`) from 2026-12-12 (the old values in DESIGN_SYSTEM.md §4 are out of date). Since 2026-12-22 corners are **rounded: 6px site-wide, 4px for boxes inside boxes** (see C5), and every corner is editable in **Keystatic → Design → Corner radius** (`src/content/design/radius.yaml`; field `btnPhotoChip` → CSS var `--r-btn-photo-chip`, read by the owning component as `var(--r-x, var(--r-all, 0))`). **Global → All corners** sets every corner; a filled-in individual field overrides it, an empty one follows Global. Sections collapse (src/keystatic/collapse.ts).
- **No drop shadows.** Depth comes from flat grey surfaces (`--bg-secondary`) on white.
- **One accent colour:** red `#FF280F`. It's used for orange buttons, button hover, tags, link roll and dots.
- **Fonts:** Inter (400 and 500 only) for everything, and **DM Mono 400** for small "note" text only (hero "20 MINUTES · NO PITCH").
- **Mobile first.** Base CSS = phone (designed at 390). Tablet tweaks at 768px. Desktop at 1024px.
- **Never hard-code a colour.** Use a token from `src/styles/tokens.css`. If a new colour is needed, add a token first.
- **Accessibility:** visible focus ring, reduced motion respected, text contrast ≥ 4.5:1 (exceptions are listed in A9).

## A2. Breakpoints

| Name | Width | Notes |
|---|---|---|
| Phone | < 768px | Base styles. Designed at 390. |
| Tablet | 768–1023px | Mostly phone spacing; hero title grows to 44/52. |
| Desktop | ≥ 1024px | Desktop type scale, desktop spacing. Designed at 1440. |

Component-specific breakpoints also exist:
- **390:** mobile menu social grid goes 2×2 below this.
- **640:** hero logo strip changes from an endless sliding row (phones) to 1 row of equal cells.
- **810 / 1600:** Work grid has 1 column below 810, 2 columns from 810 to 1600, 3 columns above 1600.
- **900:** How it works switches to 3 columns.
- **1279:** the Work header stacks the filters under the title up to this width.

## A3. Colours

Defaults live in `src/styles/tokens.css`. **Keystatic → Design → Colours overrides them** (`src/content/design/colors.yaml` → `src/lib/design.ts` → injected as `:root:root{…}`). The **live value** column is what the site uses right now.

| Token | Live value | Use |
|---|---|---|
| `--text-primary` | `#162026` | Headings, body, dark text |
| `--text-secondary` | `#5F6A71` | Sub-headings, descriptions, eyebrows, footer links |
| `--text-tertiary` | `#656E74` | Small meta (e.g. "Based in Bangladesh"), counts, hero note |
| `--text-muted` | `#A0A6A9` | Hero "I help", step numbers (01/02/03). ⚠ Low contrast (see A9) |
| `--text-article` | `#424245` | Guide page body text (paragraphs, bullet lists) |
| `--text-inverse` | `#FFFFFF` | Text on dark/red |
| `--text-accent` | `#FF280F` | Text-link roll: the copy that rolls in on hover |
| `--bg-primary` | `#FFFFFF` | Page and section background |
| `--bg-secondary` | `#FAFAFA` (token default `#F5F5F7`) | Cards: pricing, steps, FAQ, testimonials, logo cells, hero arc, contact boxes |
| `--bg-tertiary` | `#E8E8ED` | Hover on grey controls, avatar placeholder, check circles |
| `--bg-chip` | `#F0F1F3` | Small tags on grey cards, FAQ +/× box |
| `--dot-inactive` | `#C8CCCF` | Inactive slider dots |
| `--border-primary` | `#E3E5E8` | Hairlines, dividers, nav bottom border, contact boxes |
| `--border-secondary` | `#D5D9DD` | Dashed Cal.com placeholder border |
| `--border-subtle` | `rgba(0,0,0,.12)` | Subtle outlines |
| `--button-primary-bg` | `#162026` | Dark (Primary) button |
| `--button-primary-text` | `#FFFFFF` | Button text |
| `--button-primary-chip` | `rgba(255,255,255,.16)` | The square chip inside the dark button |
| `--button-primary-bg-hover` | `#FF280F` | **Brand red.** Dark button hover, orange buttons, red dots/tags |
| `--accent-hover` | `#E62109` | Orange buttons (photo + accent) on hover, ~2 steps darker |
| `--accent-tint` | `rgba(255,40,15,.06)` | Background of red tags |
| `--button-secondary-bg` / `-text` / `-border` | `#FFFFFF` / `#162026` / `#E3E5E8` | Plain Secondary button |
| `--surface-overlay` | `rgba(255,255,255,.90)` | Frosted sticky nav (with 12px blur) |
| `--surface-scrim` | `rgba(8,13,15,.55)` | Behind the project modal |
| `--status-live` | `#34C759` | Live dot (About) |
| WhatsApp icon | `#25D366` | Brand green, inside the icon only |

**Borders:** `--border-width: 1px` (hairlines, cards, nav, contact boxes) and `--border-width-thin: 0.5px` (plain Secondary button, card dividers). Both are editable in Keystatic → Design → Borders.

## A4. Typography

**Fonts:** Inter via Astro's fonts API (`--font-inter`, `--font-sans`), DM Mono (`--font-dm-mono`). Configured in `astro.config.mjs` and `src/layouts/Base.astro`.
**Body default:** 15/22 phone, 16/24 desktop, weight 400, letter-spacing −0.01em, antialiased.
**Minimum size:** 12px phone, 14px desktop (except the 12–13px tags and eyebrow listed below).

### A4.1 Type tokens (`src/styles/typography.css`, classes `.t-display`, `.t-h1` … `.t-caption`)

Sizes are font-size / line-height in px. Tablet uses the phone values.

| Role | Phone + Tablet | Desktop ≥1024 | Weight | Letter-spacing |
|---|---|---|---|---|
| `display` | 32 / 36 | 48 / 53 | 500 | −0.03em |
| `h1` | 28 / 34 | 40 / 46 | 500 | −0.03em |
| `h2` | 24 / 30 | 32 / 38 | 500 | −0.02em |
| `h3` | 22 / 28 | 28 / 32 | 500 | −0.03em |
| `h4` | 20 / 26 | 22 / 28 | 500 | −0.02em |
| `h5` | 18 / 24 | 20 / 26 | 500 | −0.02em |
| `h6` | not defined; use `h5` or `body` 500 | | | |
| `body-lg` | 16 / 24 | 18 / 28 | 400 | −0.01em |
| `body` | 15 / 22 | 16 / 24 | 400 (500 with `.t-medium`) | −0.01em |
| `body-sm` | 14 / 20 | 15 / 22 | 400 | −0.01em |
| `label` | 14 / 20 | 14 / 20 (never shrinks) | 400 / 500 | −0.01em |
| `caption` | 12 / 16 | 14 / 20 | 400 | −0.01em |

### A4.2 What each heading level actually looks like (Home v2)

These are the sizes used on the page. The HTML level is in brackets.

| Element | Phone | Tablet ≥768 | Desktop ≥1024 | Notes |
|---|---|---|---|---|
| **Hero title** [h1] | 32 / 38 | 44 / 52 | 56 / 64 | 500, −0.03em; "I help" in `--text-muted` |
| Hero subtitle | 16 / 24 | 16 / 24 | 20 / 28 | `--text-secondary`, max 514px |
| Hero note (DM Mono) | 13 / 18, +0.04em, uppercase | same | 14 | `--text-tertiary` |
| **Section title** [h2] (`ui/SectionIntro.astro`) | 32 / 38 | 32 / 38 | 48 / 56 | 500, −0.04em; keeps typed line breaks |
| Section eyebrow | 13 / 16 | 13 / 16 | 14 / 16 | 500, +0.08em, UPPERCASE, `--text-secondary` |
| Section subtitle | 16 / 1.5 | 16 / 1.5 | 18 / 1.5 | −0.02em, `--text-secondary`, max 613px (default) |
| Pricing plan name [h3] | 20 / 28 | 20 / 28 | 20 / 28 | 500 |
| Price | 40 / 48 | 40 / 48 | 48 / 56 | 500, −0.04em |
| Step title [h3] | 20 / 26 | 20 / 26 | 22 / 28 | 500, −0.02em |
| FAQ question | 16 / 24 | 16 / 24 | 18 / 26 | 500, −0.01em |
| FAQ / custom card title [h3] | 20 / 28 | 20 / 28 | 20 / 28 | 500 |
| Card body text | 15 / 22–24 | 15 | 16 / 24–25 | `--text-secondary` |
| Testimonial quote | 15 / 23 | 15 / 23 | 16 / 24 | `--text-primary` |
| Testimonial name / role | 16/22 500 · 14/18 | same | same | |
| Footer headings | 14 / 20, 500 | same | same | `caption` 500 |
| Footer links | 14 / 20 | same | same | `--text-secondary`, red roll on hover |
| Nav links (desktop) | — | — | 16 / 24, 400 | roll on hover |
| Mobile menu links | 16, 500 | 16 | — | |
| Tags (red / grey) | 12–14 / 20, 500 | same | same | |

## A5. Layout and spacing

### Containers (`src/styles/global.css`)

| Class | Max content | Side padding phone / desktop | Used by |
|---|---|---|---|
| `.container` | 1376 | 20 / 32 | Older sections (Showcase, About) |
| `.container--full` | none | 20 / 48 (same as nav) | Work grid |
| `.container.container--narrow` | **1200** | 20 / 40 | Home v2 sections + footer |

### Section padding

| Class | Phone | Desktop |
|---|---|---|
| `.band` (Testimonials, How it works, Pricing, FAQ, Book a call) | 72 top/bottom | 120 top/bottom |
| `.section` (older sections, e.g. Work) | 72 | 128 |
| Showcase | 8 / 72 | 12 / 128 |
| Heading → content gap | 32 | 48 (band) / 56 (section) |

### Other fixed values
- **Nav height:** 64 phone, 85 desktop. Anchor links land below the nav (`scroll-padding-top`, handled in `src/scripts/scroll.ts`).
- **Card padding:**
  - Pricing plan: 28/20 phone, 36/32 desktop.
  - Step: 24 phone, 32/28 desktop.
  - FAQ row: 16 (20 on the left), 24 left on desktop.
  - FAQ card: 24.
  - Testimonial: 20 phone, 24 desktop.
- **Grid gaps:**
  - Pricing plans: 16 phone, 24 desktop.
  - Steps: 12 phone, 24 desktop.
  - FAQ list: 12.
  - Testimonial slides: 12 phone, 16 desktop.
  - Contact boxes: 12.
  - Work grid: 24 columns / 40 rows.
- **Hero spacing (desktop):** portrait 216, gap below nav 99, space below buttons 64. Phone: 140 / 40 / 48. Edit in Keystatic → Design → Hero layout.
- **Spacing scale:** 4, 6, 8, 12, 14, 16, 20, 24, 32, 40, 48, 56, 64, 72, 96, 120, 128.

## A6. Components

All live in `src/components/`. `ui/` holds reusable pieces; `home/`, `about/` and `layout/` hold page parts.

### A6.1 Button (`ui/Button.astro`)
Props: `label`, `href` | button, `variant`, `size` (md 40px / sm 36px), `fill` (full width) or hug (default).

| Variant | Look | Hover / keyboard focus |
|---|---|---|
| `primary` (dark) | `#162026` bg, white label 14px 500, 32px chip with chevron 4px from the edges | **Background → red `#FF280F`**; chip slides from the left edge to the right edge; hug label slides left (−32 md / −28 sm) |
| `photo` (orange, "Book a Free Call") | **Red** bg, 40px tall, label 16px −0.02em, 32px light chip holding Emon's photo | Background → `--accent-hover` (slightly darker); photo chip slides to the right, label slides left (−30) |
| `accent` (orange, no chip) | Red bg, 16px label, padding 0 14 | Background → `--accent-hover`; nothing moves |
| `secondary` (plain) | White, 0.5px border | Background → red, text → white |
| `secondary-chip` | White, 1px border, grey chip | Chip widens (legacy, unused) |

- **Animation:** 450ms `cubic-bezier(.22,1,.36,1)` (Keystatic → Motion → Buttons).
- **Hover rule:** hover effects apply only on real pointers (`@media (hover:hover) and (pointer:fine)`); keyboard `:focus-visible` gets the same effect.

### A6.2 Other UI pieces
- **ArrowButton:** square, brand-red fill on hover; arrows move the full 40px so none stays half-visible; plays when any `.arrow-trigger` parent is hovered (Work card).
- **SectionIntro:** eyebrow + title + subtitle.
  - Props: `align` (start or center), `width` (title max width), `subWidth`.
- **ContactLinks:** the bordered **email + WhatsApp** boxes (Figma "Home/Contact links").
  - Box: `--bg-secondary`, 1px `--border-primary`, padding 10/14/10/12, 16px icon, 14/20 500 text; hover `--bg-tertiary`.
  - Used in the FAQ card, the Book a call header and the footer. Both values come from Settings.
- **Red tag** (`.tag-red` + `.tag-red__dot` in global.css): `--accent-tint` bg, 8px red square, padding 4/8, 14px 500 (12px in Pricing and Book a call).
- **RollText:** text-link roll; each letter slides up while a red copy rises. 0.5s, stagger 0.02s.
- **Icon:** Lucide paths copied from Figma, drawn in `currentColor`.
- **Media:** renders an Image or a Video from a CMS media field.
- **LiveDot**, **Logo**, **SectionHeader** (older sections).

### A6.3 Sections (Home, top to bottom; `src/pages/index.astro`)
1. **Nav:**
   - Sticky; frosted once scrolled; 1px bottom border.
   - Links Home (/) · Work (**/work** page) · Pricing (/#pricing) · About (/about), plus (desktop) a 36px WhatsApp box and the "Book a free call" dark button (opens the booking modal).
   - Phone: menu that unrolls, links, button, social boxes.
2. **Hero:**
   - Portrait inside a grey arc, title, subtitle, photo button + DM Mono note, then the "Trusted by" logo strip (1px hairline grid; on phones <640 an endless auto-scrolling row (Emon, 2026-12-22): the list is rendered twice, the copy `aria-hidden` + links `tabindex=-1`, track moves −50% in `logos × 3s`; reduced motion = no movement, swipeable; `contain: inline-size` on the bar so the long row doesn't widen the page; full width (100vw), top + bottom border only, no corner radius; each cell can link to the client's site — Keystatic → Hero → Website link).
   - Sticky with a scroll parallax; when it is taller than the screen, JS pins it.
3. **Showcase:**
   - Two Embla rows, autoplay, loop, drag; grey dots bar (active = pill).
   - Optional "hide on phone & tablet" per item.
4. **Work:**
   - Category filter chips; cards open the Project Modal.
   - "All" shows the first 6 projects plus a "See all projects" button.
5. **Testimonials:**
   - Embla loop + Autoplay: **moves one card every 3s**; pauses only while dragging or when the tab is hidden.
   - Cards 529px wide (phone: screen − 56); the row runs full width on both sides, the active card lines up with the column edge.
   - Arrows and square dots underneath.
6. **How it works:** 3 step cards (number, title, text, divider, red tag).
7. **Pricing:**
   - 2 plan cards (badge, price, note, button, features with check icons, client quote at the bottom).
   - Then the "Not sure yet" box with the photo button.
8. **FAQ:**
   - Native `<details>` (first one open, + turns into ×, smooth height).
   - Card right under the heading (40 below, Figma 2026-12-12): photo, title, text, then a row: dark Primary "Book a Free Call" + the WhatsApp box (`ContactLinks only="whatsapp"`), 12 apart (Figma 695:31403).
9. **Book a call** (also inside the booking modal, see below):
   - Left: eyebrow + title + red detail tags. Right: ContactLinks.
   - Below: the Cal.com month view, lazy-loaded when the section is near.
10. **Footer:**
    - Logo, blurb, location, ContactLinks, AI-summary buttons (36px squares, 22px icons).
    - Columns: Navigate · Services · Social.
    - Dotted logo, hairline, © line + legal links: Privacy Policy · Terms & Conditions · AI crawlers · Cookie settings (the last only when an analytics ID is set).
    - The legal links **wrap onto a second line** when they don't fit (`.footer__legal` has `flex-wrap: wrap`, row gap 12, column gap 24). Each link is `nowrap`, so without wrapping the row was wider than a phone and made the whole page scroll sideways (fixed 2026-12-17).

### A6.4 Other pages

**/work** (`src/pages/work.astro`, Figma `693:31932`):
- `work/WorkHero`: left-aligned on `.container--full`; HeroBadge "WORK · SELECTED PROJECTS", title 56/64, subtitle 18/27 (max 680).
- `WorkSection` with `title=""` (no heading; filters right-aligned on desktop) and `showAll` (every project, no "See all").
- Then Book a call and the footer. The Project Modals are rendered on the page.

**/ppf-studios** (`src/pages/ppf-studios.astro`, Figma `693:31623`), top to bottom:
1. `ppf/PpfHero`: centred HeroBadge, title with grey "I help", subtitle, photo button, note. No portrait or arc.
2. `ppf/CardSection` × 3 (one component, props `variant` quote/card, `spacing` band/flush/problems, `tight`): Sound familiar? (3 quote cards + note), What you get (6 cards), Pages included (9 cards). Grid 1 / 2 (≥768) / 3 (≥1024) columns.
3. `ppf/Audience`: grey chips + note.
4. `ppf/Examples`: the **Home WorkCard + ProjectModal** for a project list (2 columns).
5. `ppf/BuiltToBeFound`: heading (480 wide) left, grey checklist card right.
6. How it works, Pricing, Testimonials, Book a call: the Home components (same copy). FAQ: `<Faq section="ppfFaq" />` (own questions).
- Section padding follows Figma: some sections have no top padding (`spacing="flush"`), so the gaps between groups vary on purpose.
- Labels (eyebrows) on this page are 12px: `SectionIntro smallEyebrow`.

**Shared page-hero pieces:** `ui/HeroBadge.astro` (Figma "Eyebrow / Hero": white box, 0.5px border, red tag + grey label; stacks on phones under 560px). Both page heroes fade in with the same CSS keyframes as the Home hero text.

**Booking modal** (`home/BookModal.astro`, rendered on every page from `Base.astro`):
- Every link to `#book` / `/#book` opens it (nav, hero, pricing, FAQ, footer, PPF) instead of scrolling. `scroll.ts` ignores `#book`.
- Same shell as the Project Modal (centred ~87vw panel ≥1024, bottom sheet below, same animation, Esc / backdrop close, page videos pause). Content: `BookHead` (eyebrow, title, red tags, email + WhatsApp) + `CalEmbed` (Cal.com month view).
- The calendar loads on first open, or earlier when a book link is hovered/focused. Project Modal "Start your project" closes the project and fires `book:open`. Arriving at `/#book` opens it.
- Cal.com code: `src/scripts/cal.ts` (`mountCal`, one namespace per calendar). A successful booking → `/thank-you`.

**/about** (`src/pages/about.astro`, Figma `693:32075`): `about/AboutHero` (badge, 56/64 title, 22/32 intro, grey paragraphs, 548 square photo), `AboutStats` (4 grey number cards; 2×2 on phone), `AboutTimeline` (year column 200 + text, hairlines), `AboutLens` (3 / 2 / 1 columns, photos 300 tall on desktop), then Home Testimonials + Book a call.

**/thank-you** (Figma `693:32180`): centred 720 column: check icon (`src/assets/brand/booked.svg`), badge, title, intro + email (Settings), 3 numbered cards, grey "What happens on the call" box, button. noindex, not in the sitemap. Reached after a Cal.com booking.

**404** (`src/pages/404.astro`, Figma `693:32206`): badge, big "404" (222px), title, text, "Back to home" + "See the work".

**/privacy** (Figma `699:58343`, updated 2026-12-13) and **/terms** (Figma `699:36093`): one shared layout `legal/LegalPage.astro` (pages are just `<LegalPage page="privacyPage|termsPage" />`). 720 column, badge + title + "Last updated", sections (heading + paragraphs / bullet lists), Contact (note + ContactLinks). Keystatic → Pages → Legal pages (`src/content/pages/{privacy,terms}.yaml`, same fields via `legalFields()` in keystatic.config.ts / `legalSchema` in content.config.ts). Empty search description → first paragraph.

**Share image:** `public/og.png` (Figma Social share `699:36216`, 1200 × 630). `Base.astro` writes canonical, Open Graph and Twitter tags for every page (title + description from the page, image = /og.png, site = https://emonarefin.com).

**/services** (Figma `693:32632`): `services/ServicesHero` (centred) + `ServiceCards` (2 columns, numbered; "Learn more" only when a card has a link), then Home How it works, Testimonials, Book a call.

**Service pages `/services/<slug>`** (`src/pages/services/[slug].astro`, one template; Figma website-design `693:32245`, website-redesign `693:32719`, website-migration `693:32951`, conversion-improvement `693:33102`), top to bottom:
1. Hero = `ppf/PpfHero` with the page's own `hero` + `titleWidth` (820 for design, 900 for the rest; grey "I help" optional).
2. `services/WhoFor`: 12px label + 36/44 heading (440 wide) left, check list right; 40 above, 120 below.
3. What's included = `ppf/CardSection` (`spacing="flush"`, 6 cards, 3 per row).
4. Home How it works → Home Pricing (**only when "Show the Pricing section" is ticked**: design + redesign, as in Figma) → Testimonials → Home FAQ.
5. `services/OtherServices`: "Other services" + 3 grey link cards (title, text, →). Cards = Services page → Service cards that have a link, minus the current page.
6. Book a call, footer.
- Content: Keystatic → Services page → **Service pages** (collection, `src/content/service-pages/<slug>/index.yaml`; the folder name is the address). A new entry = a new page; also give it a Service card link + footer link.

**Guide pages `/resources/<slug>`** (`src/pages/resources/[slug].astro`, one template; Figma `693:32582`):
- Header (HeroBadge "GUIDE" + "CATEGORY · N MIN READ", 52/60 title, byline "By Emon Arefin · 6 min read · date"), cover = the guide's thumbnail (1200 × 560), article in a centred 720 column (18/30 `--text-article`, headings 28/36, bullet lists, grey call box with the photo button → booking modal), "Keep reading" (3 guide cards), footer. No Book a call section (as in Figma).
- A guide gets a page **only when its Article (Keystatic → CMS → Blog → Blog posts (guides) → Article, a blocks field: Heading (H2) / Subheading (H3) / Paragraph / Bullet list / Numbered list / Note (grey box) / Call box) has content**. `guideHref()` in `lib/content.ts`: Article → `/resources/<slug>`, else the outside link, else not clickable.
- **All 10 guides have Articles** (2026-12-13, full copy from Figma's 9 new blog frames + the cost guide). Addresses = Figma's slugs: ppf-website-cost, ppf-vs-ceramic-coating-website, what-a-ppf-website-should-include, ppf-packages-and-prices-online, get-found-google-maps-chatgpt, ppf-photo-shot-list, quote-form-fixes, how-i-design-a-ppf-studio-website, website-migration-guide, website-redesign-signs. Optional `cardTitle` = a shorter title on cards (used by the migration guide, as in Figma). Empty search description → first paragraph (157 chars).
- "Keep reading" = the guide's `related` picks (Figma's three for the cost guide), else the next guides in order. Labels (GUIDE, byline, "Keep reading"): Resources page → Page.
- The guide card is shared: `resources/GuideCard.astro` (Resources grid + Keep reading).

**/audit** (Figma `693:32477`): text + check list left, grey form card right (Netlify Form `audit`: name, email, website required; sell, goal optional; honeypot). JS posts it in the background and swaps in the success message. **Netlify → Forms → form detection must be enabled** for submissions to arrive. Then Home Testimonials.

**/resources** (Figma `693:32532`): hero with filter pills, featured guide, 3-column guide grid (`GuideCard`), "Want a review?" box (photo button → /audit). Guides = `guides` collection (`getGuides()`), thumbnails in `src/assets/guides/<slug>/`. Cards link via `guideHref()` (see Guide pages).

**Project Modal:** width ~87vw on desktop, gallery 799 | details 372. Contents:
- slideshow + draggable thumbnail strip. Items = the project thumbnail (only if **Show thumbnail in the pop-up** is on; default on) + the gallery. Off → the thumbnail is only on the Work card and the pop-up shows just the gallery; if the gallery is empty the thumbnail is shown anyway (never a blank pop-up). Field `thumbnailInModal` (keystatic.config.ts ↔ content.config.ts);
- tags;
- stats pinned to the bottom;
- buttons: "Start your project" + Live site;
- closes with Esc;
- page videos pause while it's open.

## A7. Motion

- **Default easing:** `cubic-bezier(.22,1,.36,1)`. All motion values are editable in Keystatic → Motion; the CSS reads them as `--m-*` variables (fallbacks are in the CSS).
- **Smooth scroll:** Lenis.
- **Scroll reveal:** `[data-reveal]` elements fade up 24px over 0.8s (`src/scripts/reveal.ts`). They start at opacity 0.001, so LCP is still recorded.
- **Hero intro:** pure CSS keyframes in this order: arc 1.2s → portrait 1.4s → title (0.52s delay) → subtitle (0.59s) → CTA (0.66s) → logos. Then the scroll parallax (Motion → Hero parallax).
- **Nav intro:** items stagger in.
- **Mobile menu:** panel unrolls in 0.6s; items stagger 12px.
- **Sliders:**
  - Showcase and Testimonials autoplay (Testimonials 3s hold).
  - Embla can't take a custom easing curve; its `duration` approximates one.
- **Videos:** autoplay videos lazy-load and pause offscreen (`src/scripts/videos.ts`).
- **Reduced motion:** a global rule removes every animation; sliders don't autoplay.

## A8. Icons and images

- **Icons:** Lucide, in `ui/Icon.astro`. Brand SVGs live in `src/assets/brand/` (logo, dotted logos, client logos in `logos/`, AI icons in `ai/aiSummary/<n>/icon.svg`).
- **Portrait:** `src/assets/brand/portrait.jpg` uses `mix-blend-mode: multiply` + `brightness(1.012)`, so its white background takes on the surface colour.
- **Image optimisation:** images go through Astro `<Image>`. GIFs are served unoptimised so they keep animating. Videos live in `public/media/…`.
- **Figma SVG exports** contain page-background junk: strip everything except the real paths before saving.

## A9. Known exceptions and accepted trade-offs
- `--text-muted` (#A0A6A9) fails 4.5:1 contrast. Used only for the large hero "I help" and the step numbers (as in Figma). Emon hasn't decided whether to darken it.
- **Showcase dots:** Lighthouse flags the tap-target spacing; accepted.
- **Lighthouse after QA (2026-11-10):** Perf / Best Practices / SEO 100; Accessibility 100 on About, 96 on Home.

---

# Part B — The Dashboard (Keystatic CMS)

## B1. What it is
- **What:** Keystatic is the content dashboard. It edits YAML files in `src/content/` and images in `src/assets/`. **There is no database: the files *are* the content.** Astro reads them through content collections (`src/content.config.ts`, with Zod validation).
- **Locally:** `npm run dev` → open **http://localhost:4321/keystatic**. Saves write straight to the files.
- **Production:** `emonarefin.com/keystatic` uses **GitHub storage** (repo `helloemonarefin/portfolio`). Saving makes a commit, and Netlify rebuilds the site.
  - Needs the Keystatic GitHub App env vars in Netlify (`KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`).
  - **Never ask for or paste these secrets in chat.**
- **Server code:** the pages stay static. Only `/keystatic` and `/api/keystatic` run as a Netlify Function (`@astrojs/netlify`).

## B2. Sidebar structure (`src/keystatic/nav.ts` → `ui.navigation`)

**Collapsible tree (2026-12-13):** the groups are listed in `src/keystatic/nav.ts` under three folders: **Pages** (Home … 404), **CMS** (Blog · Projects · Showcase, reviews & photos) and **Settings** (General · Design · Motion). Keystatic itself only supports flat groups, so `src/keystatic/sidebar.ts` (loaded only on /keystatic by the `keystaticSidebar()` Vite plugin in astro.config.mjs) adds the folder buttons and makes every group title a toggle with an arrow. **Indents (Emon, 2026-12-13):** folder text at 12px, group title ("Home page") at 32px, its entries ("Hero", "Testimonials"…) at **64px**, i.e. 32px right of the group title, so sections never look like they sit left of their page (rule `nav li[data-ks-folder] > ul a > div { padding-left: 52px }` in sidebar.ts; Keystatic's own link padding is 12px). Everything starts closed; the folder + group of the page you are editing open on their own; open/closed is remembered in the browser (localStorage `ks-sidebar-closed`). To move a group, edit `nav.ts` (group names must match there and in the folder lists).

The dashboard is organised **page by page** (the "rigid, Framer-like" direction Emon asked for). Content only; the design stays in code.

| Group | Entries | Files |
|---|---|---|
| **Home page** | Hero · Testimonials (heading) · How it works · Pricing · FAQ · Book a call | `src/content/home/{hero,testimonials,how-it-works,faq,book}.yaml`, `src/content/pricing/pricing.yaml` |
| **Work page** | Hero (badge, title, subtitle); the projects come from Content | `src/content/work/hero.yaml` |
| **PPF Studios page** | Hero · Sound familiar? · What you get · Pages included · Who it's for · Examples (project list → Work cards) · Built to be found · FAQ | `src/content/ppf/{hero,problems,features,pages,audience,examples,seo,faq}.yaml` (How it works, Pricing, Testimonials, Book a call = the Home entries) |
| **About page** | Hero (incl. photo) · Numbers · Timeline · Through my lens (heading) | `src/content/about/{hero,stats,timeline,lens}.yaml`, photo in `src/assets/about/` (Testimonials + Book a call = Home entries; photos = Content → Photos) |
| **Services page** (Hero · Service cards · **Service pages**) · **Free audit page** · **Resources page** (Page: hero, filters, labels) · **Legal pages** (Privacy policy · Terms and conditions · AI crawlers) | | `src/content/services/{hero,cards}.yaml`, `src/content/service-pages/<slug>/index.yaml`, `src/content/pages/{audit,privacy,terms}.yaml`, `src/content/resources/page.yaml` |
| **Thank you page** / **404 page** | One entry each | `src/content/pages/{thank-you,not-found}.yaml` |
| *CMS folder:* **Blog** | Blog posts (guides), incl. each guide's Article | `src/content/guides/<slug>/index.yaml`, covers in `src/assets/guides/<slug>/` |
| *CMS folder:* **Projects** · **Showcase, reviews & photos** | Projects · Project order · Categories / Showcase · Testimonials (cards) · Photos (Lens) | `src/content/projects/<slug>/index.yaml`, `order/projects.yaml`, `categories/<slug>/`, `showcase/<slug>/`, `testimonials/<slug>/`, `photos/<slug>/` |
| *Settings folder:* **General** | Email, **WhatsApp**, Cal.com link, site description, social links, footer Services column, AI-summary buttons | `src/content/settings/settings.yaml` |
| *Settings folder:* **Design** | Colours · Borders · Corner radius (≈55 elements: buttons + their arrow/photo boxes, tags, FAQ rows + icon box, cards, images, pop-ups) · Hero layout · Work cards (thumbnail padding) | `src/content/design/*.yaml` → `src/lib/design.ts` |
| *Settings folder:* **Motion** | Hero · Hero parallax · Nav · Scroll reveal · Buttons · Cards · Text roll · Modal · Mobile menu | `src/content/motion/*.yaml` → `src/lib/motion.ts` (`--m-*` vars, injected in `Base.astro`) |

## B3. How the pieces connect (one field, three places)

To add or change a CMS field you **must touch all three places**, and keep them in sync:
1. **`keystatic.config.ts`:** the dashboard field (label, description, default).
2. **`src/content.config.ts`:** the Zod schema. Use `optionalText` (empty → `''`) and `image()` for images.
3. **The component:** read it with the helpers in `src/lib/content.ts`:
   - `getSettings()`;
   - `getHomeSection('homeHero' | 'homeTestimonials' | 'homeHow' | 'homeFaq' | 'homeBook')`;
   - `getPricing()`;
   - `getProjects()`, `getCategories()`, `getShowcase()`, `getTestimonials()`, `getPhotos()`.

Then update the YAML file with a sensible value, so the site builds before anyone opens the dashboard.

## B4. Rules and conventions
- **Folder collections:** `src/content/<collection>/<slug>/index.yaml`. **Singletons:** a single YAML file.
- **Images in collections:** stored as **relative paths** (`../../../assets/projects/<slug>/…`), so Astro's `image()` optimises them. Directories:
  - `src/assets/projects/`, `src/assets/photos/`, `src/assets/testimonials/`;
  - `src/assets/brand/logos` (hero logos);
  - `src/assets/brand/ai` (AI icons).
- **Media fields** (project thumbnail, gallery, Lens): an Image / Video switch (`media()` in both config files), rendered by `ui/Media.astro`. Videos go in `public/media/…`.
- **Project pop-up media:** checkbox **Show thumbnail in the pop-up** (`thumbnailInModal`, default on, right under Thumbnail). On = pop-up shows thumbnail + gallery. Off = the thumbnail is only on the Work card; the pop-up shows just the gallery. Off + empty gallery = thumbnail shown anyway (never a blank pop-up). Logic: one line in `ProjectModal.astro` (`items`).
- **Project order:** set in the "Project order" singleton, a draggable list. A dev-only Vite plugin `syncProjectOrder` (in `astro.config.mjs`) appends new projects and removes deleted ones. Don't use the list's Add button.
- **Categories:** a collection; projects link to them via a relationship. Only categories in use show as filter chips. A deleted category → its projects stay under "All".
- **Testimonials:** cards are the `testimonials` collection (name, role, tag, quote, avatar, order, draft). Pricing quotes pick a testimonial by relationship.
- **Text with line breaks** (section titles) keeps the breaks typed in Keystatic (`white-space: pre-line`).
- **Empty field = hidden** element, wherever that makes sense (e.g. WhatsApp, subtitles).
- **Design overrides:**
  - Keystatic colours win over `tokens.css` (the `:root:root` selector is stronger).
  - Hero spacing → `--hero-*` vars. Card padding → `--card-pad-*`.

**Corner radius (2026-12-22):** Keystatic → Settings → Design → Corner radius. Global → All corners sets `--r-all`; every other field is optional, and empty = Global. Field key → CSS var in kebab case (`btnPhotoChip` → `--r-btn-photo-chip`, `src/lib/design.ts`). Each component reads its own var at the end of its `<style>` ("Corner radius" block) as `var(--r-x, var(--r-all, 0))`; the light-orange tag is `.tag-red` in `src/styles/global.css`. Sections collapse via `src/keystatic/collapse.ts` (pages listed in its `PAGES` map; Global always open; state in localStorage `ks-collapse-open`). **New element with a box?** Add a field to `designRadius` in keystatic.config.ts and a `border-radius: var(--r-<key>, var(--r-all, 0))` rule in the component.

## B5. Dev gotchas (read before debugging "my change doesn't show")
- **Dashboard blank / won't load:** a `collection(...)` placed inside `singletons` in keystatic.config.ts crashes the whole dashboard ("Singleton paths cannot include *"). Collections (paths with `*`) always go in `collections`. Happened once (fixed in `92bc010`).
- **A Keystatic page won't open (others fine):** a `fields.object` `layout` must add up to a multiple of 12 (Keystatic asserts it). Happened with Corner radius on 2026-12-22. Leave `layout` out for a one-per-row list.
- **`.nan` in a YAML file:** Keystatic saves a number field you cleared as `.nan`. Harmless (design.ts skips non-finite numbers, so the field follows Global), but it can be deleted from the file.
- **Sidebar folders missing:** a group name in `ui.navigation` that isn't listed in a folder in `src/keystatic/nav.ts` still shows, just outside the folders. Add it to the right folder there.
- **After adding a new collection or field:** stop the dev server (`npx astro dev stop`) and start it again. If new data still doesn't show, **delete `.astro/data-store.json`** and restart; the content cache can go stale. `npm run build` always reads fresh data.
- **Deleted images:** the dev-only Vite plugin `cleanStaleContentAssets` (in `astro.config.mjs`) removes stale image imports after Keystatic deletes an image.
- **Netlify edge-functions error:** an "Edge Functions local development server" error in the dev log is harmless.
- **A page shows "An error occurred" (500) in dev, but `npm run build` is fine:** usually the dev server was started before that page's collection existed, so `getHomeSection()` throws "Missing <collection>". Restart the dev server. Happened with /ai-crawlers on 2026-12-13 (server started 14:25, `aiPage` added 15:28); that page now falls back to its default copy instead of erroring. Pattern for new pages: `getHomeSection('x').catch(() => fallback)`.
- **Old cached entries after a schema change:** dev may keep them. Code that reads a new field should tolerate it being missing.
- **A new checkbox "does nothing" in dev (seen 2026-12-17 with Show thumbnail in the pop-up):** the dev cache (`.astro/data-store.json`) only re-reads a content file whose **text** changed (it compares a digest). An entry cached before the field existed keeps the field missing (= its default), even after a restart, if the file text is the same as when it was cached. Check: decode the cache with `devalue` (`unflatten`) and look at `projects → <slug> → data`; `node_modules/.astro/data-store.json` is the build's cache, `.astro/data-store.json` is dev's. Fix: change the file text once (save in the dashboard, or add and remove a blank line). The live site always builds fresh, so it's never affected.
- **A new page "doesn't open" / old version shows:** an old background dev server (from `npx astro dev --background`, e.g. started by an earlier Claude session) can keep holding port 4321 with old code, even after VS Code is closed. Emon's `npm run dev` then lands on 4322 while the browser still shows 4321. Fix: `npx astro dev stop`, then `npm run dev`. Check: `lsof -nP -iTCP -sTCP:LISTEN | grep 432`. Stop only background servers you started; never Emon's own terminal.

---

# Part C — Project Context for a New Session

## C1. Who and how
- **Owner: Emon Arefin.**
  - Designer (Framer and web); a **beginner at hand-coding**. Often dictates messages by voice, so expect transcription quirks.
  - **Explain every command in 1–2 plain sentences before running it.**
- **Never invent.** Check Figma first (file key `FFs05OacP9URxrCuYpT1fT`). Pages:
  - "Portfolio Website" = node `166:331`;
  - "Agency Approach" = node `689:121` (holds **"Home — v2" = node `693:31221`**, the current Home design, plus the rest of the new pages).
- **Commit after each piece of work** with a clear message ending in:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
  Git author: `emonarefin` / `helloemonarefin@gmail.com`.
- **Pushing to `main` deploys live** (Netlify auto-builds). **Always ask before `git push`.**
- **No new npm packages without asking.** (Example: don't install `@astrojs/check`; verify with `npm run build` instead.)
- **After each phase or round:** show the phase checklist (phases 0–9, finished ones ticked). Log decisions in `CLAUDE.md` → "Decisions log" with the date.

## C2. Stack
- Astro 7.4.7, TypeScript strict, plain CSS (scoped `<style>` per component + `src/styles/{tokens,typography,global}.css`), Node 24 on Netlify.
- Packages: Keystatic 0.6.9 (+ React, needed by the Keystatic UI only), Embla 8.6 + Autoplay, Lenis, `@astrojs/netlify`, `@astrojs/sitemap`, `@astrojs/markdoc`.
- Hosting: Netlify. Domain: emonarefin.com. Repo: github.com/helloemonarefin/portfolio (private).
- Booking: Cal.com `helloemonarefin/30min`, inline month view, light theme, brand colour `#162026`.

## C3. Commands
- `npm run dev` → http://localhost:4321 (Keystatic at `/keystatic`). Background mode: `npx astro dev --background`; stop with `npx astro dev stop`.
- `npm run build` → static site in `dist/`. **Run it to verify every change.**
- **Visual checks (no new packages needed):** `npm run build`, serve `dist/` with `python3 -m http.server 4399`, then a small Node script that starts Chrome headless with `--remote-debugging-port` and talks to it over Node's built-in WebSocket (Page.navigate → scroll down step by step so `[data-reveal]` fires → wait ~2.5s → Page.captureScreenshot; Input.dispatchMouseEvent for hover/click). Crop/resize with `sips` (`-Z` to shrink; `-c` crops from the centre); Python has no PIL. Shortcuts: Chrome's own `--headless=new --screenshot=out.png --window-size=W,H --force-prefers-reduced-motion URL` (reduced motion skips the scroll reveal, so nothing is half-faded). For phone width use CDP `Emulation.setDeviceMetricsOverride` (width 390, mobile true); a plain `--window-size=390` renders wider than 390 and crops the right side. Scripts live in the session scratchpad, so recreate them.
- **Expected in local screenshots:** raster images (portrait, button photo, avatars) look broken when serving `dist/`, because they go through Netlify's image CDN (`/.netlify/images`). Videos load lazily (some are ~4 MB) and may still be blank in a quick shot. Neither is a bug.

## C4. File map
```
astro.config.mjs        fonts (Inter, DM Mono), Netlify adapter, sitemap, Keystatic (dev), dev-only Vite plugins
keystatic.config.ts     dashboard: collections, singletons (legalFields() helper for Privacy/Terms)
src/keystatic/          nav.ts (sidebar folders + groups), sidebar.ts (collapsible sidebar), collapse.ts (collapsible field sections, e.g. Corner radius); all /keystatic only
src/content.config.ts   Zod schemas for every collection
src/content/            all content (YAML) — see Part B
src/assets/             images (brand/, projects/, photos/, testimonials/)
public/media/           videos; public/robots.txt; public/og.png (share image)
src/layouts/Base.astro  <head>, fonts, design + motion vars, Lenis, reveal/scroll/video scripts
src/pages/              ai-crawlers.astro, llms.txt.ts + llms-full.txt.ts (AI summary, data in lib/llms.ts), index.astro (Home), work.astro, ppf-studios.astro, about.astro, thank-you.astro, 404.astro, privacy.astro, terms.astro, services.astro, services/[slug].astro, audit.astro, resources.astro, resources/[slug].astro, styleguide.astro (private reference, noindex, not linked)
src/components/ui/      Button, ArrowButton, HeroBadge, ContactLinks, WhatsAppIcon, SectionIntro, SectionHeader, Icon, Media, RollText, Logo, LiveDot
src/components/home/    Hero, ShowcaseGallery, WorkSection, WorkCard, ProjectModal, ModalActions, Testimonials, HowItWorks, Pricing, Faq, BookCall, BookHead, CalEmbed, BookModal
src/components/work/    WorkHero
src/components/services/ ServicesHero, ServiceCards, WhoFor, OtherServices
src/components/resources/ GuideThumb, GuideCard
src/components/legal/   LegalPage (Privacy + Terms)
src/components/ppf/     PpfHero, CardSection, Audience, Examples, BuiltToBeFound
src/components/about/   AboutHero, AboutStats, AboutTimeline, AboutLens
src/components/layout/  Nav, Footer
src/lib/                content.ts (data helpers), design.ts, motion.ts, schema.ts (JSON-LD), llms.ts (AI summary: /llms.txt + /ai-crawlers)
src/scripts/            reveal.ts, scroll.ts (anchor offsets), videos.ts, cal.ts (Cal.com embed), analytics.ts (cookie consent + GA4/Clarity + track())
src/styles/             tokens.css, typography.css, global.css
netlify.toml            build command, NODE_VERSION 24
```

## C5. Status (2026-12-22)
- **Phase 9 (Deploy) in progress. Everything is pushed to GitHub `main` (Netlify deploys from it), up to and including the 2026-12-22 corner-radius work.** Earlier milestones: Home v2, /ppf-studios, /work, booking modal, About / Thank you / 404, Privacy / Terms / Services / Audit / Resources, 4 service pages + 10 guides, SEO + analytics pass ("Portfolio v2.0" `e57d91b`), GA4 + Clarity IDs in Settings → Analytics (`21a03a8`).
- **2026-12-22 session (pushed):**
  - Footer "Cookie settings" now uses the same text style as Privacy / Terms / AI crawlers (its `<button>` had `font: inherit`, which beat `t-label`; now `font-family: inherit`) and fades in with them (`data-reveal`).
  - **Keystatic → Design → Corner radius** (A1, B2, B4): Global "All corners" + ≈55 optional per-element fields in collapsible sections. Current values (`src/content/design/radius.yaml`): All corners **6**, dark-button arrow box **4**, photo-button photo box **4**, Work card arrow box **4**, Red tags (the light-orange box in every badge/tag) **4**; everything else follows Global (6).
  - **Hero logo strip on phones (<640px):** endless auto-scrolling row, full screen width (top + bottom line only, square ends) instead of the 2-column grid; tablet + desktop unchanged (A6.3 Hero).
- **2026-12-13 session:** full-site QA (checklist given in chat; open items are now in C6), dashboard crash fix, everything from Figma's 9 new blog frames + Social share + new Privacy + Terms built.
- **Pages built** (all from Figma "Agency Approach" `689:121`) and their entry points:

| Page | Figma | Entry point |
|---|---|---|
| Home `/` | `693:31221` | — |
| `/work` | `693:31932` | nav + footer "Work" |
| `/ppf-studios` | `693:31623` | footer → Services → "PPF studio websites" |
| `/about` | `693:32075` | nav + footer "About" |
| `/services` | `693:32632` | footer → Services → "All services" |
| `/services/website-design` · `-redesign` · `-migration` · `/services/conversion-improvement` | `693:32245` · `693:32719` · `693:32951` · `693:33102` | footer → Services; /services cards ("Learn more →"); Other services on each service page |
| `/resources/<slug>` (10 guides) | `693:32582` + 9 blog frames | their cards on /resources; Keep reading on other guides |
| `/audit` | `693:32477` | footer → Services → "Free website audit"; Resources CTA box |
| `/resources` | `693:32532` | footer "Resources" |
| `/privacy` | `699:58343` | footer "Privacy Policy" |
| `/terms` | `699:36093` | footer "Terms & Conditions" |
| `/ai-crawlers` | — (design system) | footer "AI crawlers" |
| `/thank-you` | `693:32180` | Cal.com booking redirect (noindex, not in sitemap) |
| 404 | `693:32206` | any unknown address |

- **Rule (Emon, 2026-12-12):** every new page must be linked from an entry point (footer Services item, nav…). If none fits, ask Emon.
- **How to build a new page (pattern used so far):**
  1. Read the Figma frame: `get_metadata` on the frame id (not on `689:121`, too big), then `get_design_context` per section (whole frames come back "sparse"). Load the `figma:figma-design-to-code` skill first; download any images (asset URLs expire in 7 days).
  2. Reuse Home sections where the copy is the same (How it works, Testimonials, Pricing, Book a call); give a section a `section` prop when the page needs its own copy (like `Faq`).
  3. New sections go in `src/components/<page>/` (or inside the page file when small). Copy goes in singletons `src/content/<page>/*.yaml` + a Keystatic sidebar group "<Page> page" (B3: keystatic.config.ts + content.config.ts + YAML). Add the collection names to `OtherSection` in `getHomeSection` (`src/lib/content.ts`).
  4. Page file `src/pages/<slug>.astro`: `Base` + `Nav` (no `overlay`; that is Home only) + sections + `Footer`. Page heroes: `ui/HeroBadge` + title 32/38 → 44/52 (≥768) → 56/64 (≥1024), padding-top `calc(64px + 48px)` → `calc(85px + 75px)`, the same fade-in keyframes as the other heroes.
  5. **Link it from an entry point.** If none fits, ask Emon.
  6. `npm run build`, screenshot desktop 1440 + phone 390 (C3), update CLAUDE.md log + this file, commit (only your files, never Emon's dashboard edits).
- **All Figma "Agency Approach" pages are built** (2026-12-12). Frame `693:33253` is only the component library (Footer, Check row, FAQ item, Step card, Guide card…), not a page. (CLAUDE.md's `692:31221` for Home v2 is a typo; it's `693:31221`.)
- **Pre-launch QA (2026-12-13, second pass):** build clean; all 25 pages checked in headless Chrome at 1440 + 390: no JS errors, no 404s for assets, no horizontal overflow, every internal link + anchor resolves, sitemap/robots/canonical/OG correct, booking modal, project modal → "Start your project", filters, FAQ, mobile menu, audit form validation, Resources filters, guide call box all work; outside links all 200 (Behance 403 = bot block). Found: Home title/description outdated (hard-coded in `src/pages/index.astro` + Settings → siteDescription), no JSON-LD anywhere, no llms.txt, no apple-touch-icon, no analytics/cookie banner (Privacy text promises both), Book a call tag "20 min" vs Cal.com 30 min (hero now says "30 minutes"), cost guide "[Add your own price ranges here.]", videos 3–9.4 MB, 5 guide titles over 65 chars (Google truncates), /ppf-studios description 174 chars, /privacy description 54 chars.
- **`LAUNCH_GUIDE.md`** (2026-12-13): self-contained handoff for a Claude-in-Chrome session: order of work (code pass → deploy → Netlify forms → Search Console → Bing → GA4 → Clarity → link + key events → off-site AI visibility → checks). DNS is at **Namecheap**; a `google-site-verification` TXT already exists (Google Workspace). 
- **Pre-launch SEO + analytics pass (2026-12-13, built, NOT committed yet: Emon will say when to commit + push):**
  - Settings → `homeTitle` ("Website Designer for PPF & Ceramic Coating Studios — Emon Arefin") + new `siteDescription`; Settings → `analytics {gaId, clarityId}` (empty = off).
  - JSON-LD via `src/lib/schema.ts`: Base writes Person + WebSite on every indexable page; pages pass `schema` (Home/PPF/service pages = Service with Pricing offers, guides = Article, BreadcrumbList on PPF/services/guides); Faq.astro writes FAQPage.
  - `/llms.txt` + `/llms-full.txt` (`src/lib/llms.ts`, endpoints in src/pages) generated from the CMS; `<link rel="alternate">` in Base; robots.txt names AI crawlers.
  - Cookie banner `ui/CookieBanner.astro` (own design, no Figma frame exists) + `src/scripts/analytics.ts` (consent in localStorage `cookie-consent`; since 2026-12-17 opt-OUT: GA4 + Clarity load unless the visitor clicked Decline, banner opens only from the footer link; footer "Cookie settings" shown only when an ID exists; `track()` events book_call_open, generate_lead {method booking|audit} via `data-track-load` on /thank-you and audit success, whatsapp_click, email_click). Tested in headless Chrome with fake IDs.
  - Guides: titles over 48 chars drop " — Emon Arefin". /ppf-studios description shortened; /privacy description + text mention Microsoft Clarity and Cookie settings. 20 → 30 min everywhere; cost-guide price placeholder replaced with the Pricing ($1,000 / $200 a month). `public/apple-touch-icon.png` (logo on white, rendered with Chrome).
- **`/ai-crawlers` page (2026-12-13, Emon):** "everything about Emon on one page" for AI assistants and crawlers, footer link next to Privacy / Terms. No Figma frame: built on the legal-page frame (720 column, HeroBadge, 56/64 title) with its own blocks: plain-text box (links to /llms.txt, /llms-full.txt, /sitemap-index.xml), "On this page" chips, At-a-glance fact grid (`<dl>`), pricing cards (Pricing check icon), numbered step cards, FAQ written out (no `<details>`), quote cards, ContactLinks. Content = `getSiteSummary()` in `src/lib/llms.ts`, the SAME data as /llms.txt (`buildLlms()` renders it as Markdown), so both always match. Header copy: Keystatic → Pages → Legal pages → **AI crawlers** (`aiPage`, `src/content/pages/ai-crawlers.yaml`). JSON-LD ProfilePage + BreadcrumbList. In the sitemap (24 pages). Dev: restart the dev server once so the new `aiPage` collection loads.
- Dev crash fixed (2026-12-13): CookieBanner read `settings.analytics.gaId` and crashed when the running dev server still held Settings cached from before the field existed. Now optional-chained. Rule (B5) confirmed: code reading a NEW field must tolerate it missing.
- **Fixes (2026-12-13, later session, NOT committed yet, same as the pass above):** /ai-crawlers "An error occurred" in dev = stale dev server (see B5); the page now falls back to default copy (`src/pages/ai-crawlers.astro`). Dashboard sidebar: entries inside a group now start 32px right of the group title (B2). Verified: build clean, /ai-crawlers 200 on the running dev server, sidebar measured in headless Chrome (folder 12 / group 32 / entries 64).
- **2026-12-17 session (built, NOT committed yet):**
  - **Phone overflow fix:** on a real Android phone (Pixel 7, 412px) the page had a blank strip on the right. Cause = the footer legal row (4 nowrap links incl. Cookie settings, which only appears once analytics IDs exist, so it didn't show in dev earlier). Fix in `Footer.astro` (wrap, see A6.3 Footer). The cookie banner already fit (12px side margins on phones); it also got `max-width: calc(100vw - 24px)` + `box-sizing: border-box` as a safety. Verified in headless Chrome at 412px on 10 pages: page width = screen width.
  - **Analytics is opt-OUT now (Emon):** GA4 + Clarity load on every visit (`clarity('consent')` is sent too) unless the visitor clicked Decline. The banner never opens by itself; only footer "Cookie settings" opens it. Decline = saved in localStorage `cookie-consent` + page reload so the tags are gone; Accept = back on. Banner copy: "…never for ads. Decline to turn them off." Privacy page (`src/content/pages/privacy.yaml`): legal basis = legitimate interest, Cookies paragraph says both are on and how to turn them off. ⚠ Told Emon: EU/UK law (GDPR / ePrivacy) expects opt-in for analytics cookies; his call.
  - **Show thumbnail in the pop-up** checkbox per project (B4). Emon tested it on Amperfilm (image thumbnail, video in the gallery); in dev it seemed broken because of the stale dev cache (B5), not the code.
  - Emon's own dashboard edits in the working tree: project thumbnails switched to images (`src/assets/projects/<slug>/`, old `public/media/projects/*/thumbnail/*.webm` deleted), gallery videos for Amperfilm + Jessica Lee (`public/media/projects/<slug>/gallery/`), project YAMLs.
- **Next:** Emon reviews the live site with the rounded corners; LAUNCH_GUIDE.md steps still to finish (Search Console, Bing, Netlify Forms, Keystatic GitHub env vars).

## C6. Open questions for Emon
1. ~~Push to GitHub~~ done; everything is pushed (latest 2026-12-22).
2. Audit form: enable form detection in Netlify → Forms and set up email notifications, or requests won't arrive. The success message after sending is Claude's copy (editable in Keystatic).
3. ~~Analytics + cookie banner~~ built 2026-12-13; GA4 + Clarity IDs added (`21a03a8`).
4. Cal.com → /thank-you redirect uses the embed's booking event; untested without a real booking. Alternative: set the redirect in the Cal.com event settings.
5. Resources "Teardowns" filter is hidden until a guide uses that category (same rule as Work filters).
6. Should `--text-muted` (hero "I help", step numbers) be darkened for contrast?
7. ~~20 vs 30 min~~ 30 minutes everywhere (Emon, 2026-12-13).
8. ~~Cost guide price placeholder~~ replaced with the Pricing (2026-12-13). All guides dated 13 December 2026.
9. ~~Home title/description~~ done 2026-12-13 (Settings → homeTitle / siteDescription). Hero title copy reads "…with better website" (Emon's edit); maybe "with a better website"?
10. Testimonial dots: one per card (9). Figma showed 3.
11. Leftovers: pricing badge pill radius (now adjustable in Design → Corner radius), Leadwise project details, Rubik and Sertec logos have no website link.
12. Keystatic GitHub App setup for production editing (env vars in Netlify).
13. Nav + footer "Work" open /work (used to scroll to #work on Home). Emon hasn't objected.
14. Cost tip offered: shrink CLAUDE.md (its long decisions log loads every session) to the rules + a pointer, moving the log to a separate file. Not answered yet.
15. **QA leftovers (2026-12-13):** Ajith Murali has no testimonial photo; most projects have no gallery images (Amperfilm + Jessica Lee have one video each, 2026-12-17); Quill has no live link; videos are 3–4 MB (Open Door 9.4 MB), aim for under 1 MB; no analytics yet; "100+ clients" claim to confirm; Netlify Forms + Keystatic GitHub env vars (items 2, 12) before launch.
16. **Clean-up offered, not answered:** delete the empty project folders `7th-project`, `portfolio-for-american-banker`, `sample-project-two`, `sample-project-three` (no index.yaml; Keystatic leftovers) and empty asset folders.
17. 404 "See the work" button: Figma shows a count "08"; left out (counts were removed elsewhere on 2026-11-22).
18. **Opt-out analytics (2026-12-17):** EU/UK visitors are legally supposed to opt in to analytics cookies. Emon chose opt-out; revisit if he wants EU/UK compliance (e.g. opt-in only for EU/UK visitors via the old banner).
