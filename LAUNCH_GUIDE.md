# emonarefin.com: Launch, Search, AI Visibility and Analytics Guide

**Who this is for:** a Claude conversation running in Google Chrome (Claude in Chrome), working with Emon Arefin, the site owner. Emon will sign in to accounts himself. This file is self-contained, so you don't need any other file to do the browser work.

**What you'll do:** set up the outside accounts that make the site findable and measurable:
- Google Search Console;
- Bing Webmaster Tools;
- Google Analytics 4;
- Microsoft Clarity (heatmaps and session recordings);
- Netlify form notifications;
- off-site profiles that help AI assistants find and recommend Emon.

**What you can't do:** change the website's code. The code lives in a separate project, edited with Claude Code in VS Code. Some steps produce an ID that has to go into the code (marked **→ Claude Code**). Collect those IDs in the "Hand back to Claude Code" list at the end, and Emon will pass them on.

---

## 0. Context

| Item | Value |
|---|---|
| Site | **https://emonarefin.com** (www and http redirect here) |
| Owner | Emon Arefin, web designer, based in Bangladesh, works remotely with clients worldwide |
| What he sells | Websites for **PPF (paint protection film), ceramic coating, tint and detailing studios**, plus website design, redesign, migration and conversion improvement for service businesses. Free homepage design first; pay only if you like it. |
| Contact | email `emon@emonarefin.com` (Google Workspace), WhatsApp `+880 1998 192226`, booking via Cal.com `cal.com/helloemonarefin/30min` |
| Website | A custom **Astro** site (static pages, fast, no WordPress / Wix / Framer), built by Claude Code. Content (texts, prices, projects, guides, settings) is edited in a **Keystatic dashboard** at `/keystatic`, which saves plain files in the code project. |
| Analytics settings | Keystatic → **Settings → General → Analytics** has two fields: **Google Analytics 4 Measurement ID** (`G-XXXXXXXXXX`) and **Microsoft Clarity Project ID**. Both are empty until you create the accounts. While both are empty, nothing is tracked and no cookie banner shows. Once an ID is in, GA4/Clarity load only after a visitor clicks **Accept** in the cookie banner. |
| AI pages | **`/llms.txt`** (summary of Emon for AI tools), **`/llms-full.txt`** (the same plus all 10 guides), and **`/ai-crawlers/`**, the same summary as a normal web page, linked in the footer next to Privacy and Terms. All three are generated from the dashboard, so they stay up to date. |
| Hosting | **Netlify** (site connected to the private GitHub repo `helloemonarefin/portfolio`; every push to `main` rebuilds the live site) |
| Domain registrar + DNS | **Namecheap** (name servers `dns1/dns2.registrar-servers.com`). DNS records are edited in Namecheap → Domain List → emonarefin.com → Manage → **Advanced DNS** |
| Already in DNS | a `google-site-verification=…` TXT record and a Google SPF record. Don't delete or change either. |
| Sitemap | `https://emonarefin.com/sitemap-index.xml` (lists all 24 public pages) |
| robots.txt | allows every crawler, including AI crawlers, and points to the sitemap |
| Social profiles | linkedin.com/in/helloemonarefin · x.com/helloemonarefin · dribbble.com/helloemonarefin · behance.net/helloemonarefin |

**Main pages** (use these when you request indexing or test):
`/` · `/ppf-studios/` · `/services/` · `/services/website-design/` · `/services/website-redesign/` · `/services/website-migration/` · `/services/conversion-improvement/` · `/work/` · `/about/` · `/audit/` · `/resources/` · `/ai-crawlers/` and 10 guides under `/resources/<slug>/`.

**Not for search:** `/thank-you/` (shown after a booking) and `/styleguide/`. Both are `noindex` on purpose.

### Rules for you (Claude in Chrome)
1. **Emon signs in and accepts terms himself.** Ask before you create an account, accept an agreement, or press anything that costs money. Everything in this guide is free.
2. **Never put secrets in the chat.** That means passwords, API keys, client secrets and recovery codes. If a page shows one, tell Emon where it is; don't copy it into the conversation. Measurement IDs (`G-…`) and Clarity project IDs are public, so those are fine to note.
3. **DNS: only add records. Never delete or edit existing ones** (email would break).
4. **Do the steps in order.** Stop and tell Emon if something looks different from this guide; menus change over time, so find the closest equivalent and say what you did.
5. Use Emon's Google account `emon@emonarefin.com` for all Google products, so they can be linked to each other.

---

## Google Analytics vs Google Search Console: two different tools

Emon asked whether Google Analytics covers Search Console. **It doesn't. They're separate, both free, and you need both.**

| | **Google Search Console** | **Google Analytics 4 (GA4)** |
|---|---|---|
| Answers | *How does Google see my site?* | *What do people do once they arrive?* |
| Shows | Which searches show the site, positions, clicks from Google, which pages are indexed, errors, sitemap status | Visitors from every source (Google, LinkedIn, ChatGPT, direct …), pages viewed, time on site, bookings and audit requests (key events) |
| Setup | Verify the domain (DNS), submit the sitemap. **No code on the site.** | Create a property, copy the Measurement ID into Keystatic → Settings → Analytics. |
| Cookie banner | Not involved | Only loads after Accept |
| This guide | Step **D** | Step **F** |

They can be **linked** (step I1), so GA4 also shows the Google search queries, but each still needs its own setup. **Microsoft Clarity** (step G) is a third tool, for heatmaps and recordings, and **Bing Webmaster Tools** (step E) is Bing's version of Search Console.

---

## 1. Order of work (and why)

| # | Step | Where | When |
|---|---|---|---|
| A | Pre-launch code pass: structured data, `llms.txt`, page titles, cookie banner, analytics slots | Claude Code (VS Code) | **Before deploy** |
| B | Commit Emon's dashboard content + push → Netlify deploys the new site | Claude Code | After A |
| C | Netlify: form notifications, check the deploy | Chrome (you) | Right after B |
| D | Google Search Console + sitemap + request indexing | Chrome | After B (Google must see the *new* site) |
| E | Bing Webmaster Tools (import from Google) | Chrome | After D |
| F | Google Analytics 4 → Measurement ID **→ Claude Code** | Chrome | Any time; data starts when the ID is live |
| G | Microsoft Clarity → Project ID **→ Claude Code** | Chrome | Any time |
| H | Claude Code pastes the IDs, redeploys | Claude Code | After F + G |
| I | Link GA4 ↔ Search Console ↔ Clarity, set key events, exclude Emon's own visits | Chrome | 24–48 h after H |
| J | Off-site presence for AI assistants | Chrome + Emon | Ongoing, first pass in week 1 |
| K | Checks after 1, 2 and 4 weeks | Chrome | Ongoing |

**Why deploy before Search Console:** the live site today is an older version (for example `/work/` is still a 404 there). Google should crawl the finished site, not the old one.

---

## A. Pre-launch code pass (Claude Code; done 2026-12-13, listed so you know what exists)

- [x] **Home page title:** "Website Designer for PPF & Ceramic Coating Studios — Emon Arefin". New description too. Both are editable in Keystatic → Settings → General.
- [x] **Structured data (JSON-LD)**, which tells Google and AI assistants exactly who Emon is and what he sells:
  - `Person` + `WebSite` on every page;
  - `Service` with the $1,000 / $200-per-month offers on Home, /ppf-studios/ and the service pages;
  - `Article` + `BreadcrumbList` on guides;
  - `FAQPage` where FAQs are shown.
- [x] **`/ai-crawlers/` page** (footer link next to Privacy and Terms): the same summary as a designed web page. Header text in Keystatic → Pages → Legal pages → AI crawlers. (2026-12-13: an "An error occurred" on this page in local dev was a dev server started before the page existed; the live build was never affected. The page now falls back to its default text instead of erroring.)
- [x] **`/llms.txt`** (summary for AI tools: who, offer, prices, process, FAQ, projects, reviews, guides, contact) and **`/llms-full.txt`** (the same plus the full text of every guide). Both are generated from the dashboard on every build.
- [x] **robots.txt** names the AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended …) as allowed.
- [x] **Cookie banner** (Accept / Decline) + **"Cookie settings"** link in the footer. GA4 and Clarity load only after Accept. **The banner stays hidden until an ID is entered.** The Privacy page now mentions Clarity too.
- [x] **Tracked actions** sent to GA4 and Clarity:
  - `book_call_open` (booking window opened);
  - `generate_lead` with `method` = `booking` (the /thank-you page after a Cal.com booking) or `audit` (audit form sent);
  - `whatsapp_click`;
  - `email_click`.
- [x] Apple touch icon (home-screen icon on iPhones).

## B. Deploy (Claude Code)
Claude Code commits Emon's own dashboard edits (project media, logos, testimonial photos) together with the code, then pushes to GitHub. Netlify builds and publishes in about 2–4 minutes.

---

## C. Netlify (Chrome)

Go to **app.netlify.com** → the emonarefin.com site.
1. **Deploys:** the newest deploy says **Published**. Open https://emonarefin.com/work/: it should load (not 404).
2. **Forms** (the free audit form on `/audit/`):
   - Site configuration → Forms → **Enable form detection** (if it isn't already on). Then ask Claude Code to trigger one more deploy (detection only picks up forms on the next deploy).
   - After that deploy, a form named **`audit`** appears under Forms.
   - Forms → Form notifications → **Add notification → Email notification** → event "New form submission", form `audit`, email `emon@emonarefin.com`.
   - Test: send the form on `/audit/` once with Emon's details, then check that the submission appears in Netlify and the email arrives. Delete the test submission afterwards.
3. **Domain management:** emonarefin.com is primary, www redirects, and HTTPS shows a valid certificate. Change nothing.
4. Optional, only if Emon asks: Keystatic online editing needs environment variables from a GitHub App. That involves secrets, so Emon enters them himself. It's not needed for launch.

---

## D. Google Search Console (Chrome)

Go to **search.google.com/search-console**, signed in as `emon@emonarefin.com`.

1. **Add property → Domain** (left option) → `emonarefin.com`.
   - The DNS already has a `google-site-verification` TXT record (probably from Google Workspace). If it belongs to this Google account, verification is instant.
   - If Google shows a *different* TXT value: in Namecheap → Advanced DNS → **Add New Record** → Type `TXT Record`, Host `@`, Value = the string Google shows, TTL Automatic → save. Keep the old TXT record. Wait 5–30 minutes, then press **Verify**.
2. **Sitemaps** (left menu) → enter `sitemap-index.xml` → Submit. The status should become "Success", with about 23 pages discovered (it can take a day).
3. **URL inspection** (search bar at the top): for each of these, paste the full URL → **Request indexing**. There's a daily limit of about 10, so do the most important first:
   1. `https://emonarefin.com/`
   2. `https://emonarefin.com/ppf-studios/`
   3. `https://emonarefin.com/services/website-design/`
   4. `https://emonarefin.com/services/`
   5. `https://emonarefin.com/work/`
   6. `https://emonarefin.com/about/`
   7. `https://emonarefin.com/resources/`
   8. `https://emonarefin.com/resources/ppf-website-cost/`
   9. `https://emonarefin.com/resources/get-found-google-maps-chatgpt/`
   10. `https://emonarefin.com/audit/`
   - Next day: the other three service pages, `/ai-crawlers/` and the other guides.
4. **Settings → Users and permissions:** leave as is (Emon = owner).
5. Later (step K): check **Pages** (indexing), **Performance** (search queries) and **Enhancements** (structured data such as FAQ and Breadcrumbs).

---

## E. Bing Webmaster Tools (Chrome)

**Why it matters for AI:** Bing's index feeds **ChatGPT search, Microsoft Copilot, DuckDuckGo, Yahoo and Ecosia**. Being in Bing is a major part of AI visibility.

Go to **bing.com/webmasters** → sign in with Google (`emon@emonarefin.com`).
1. Choose **Import from Google Search Console** → allow → select emonarefin.com → Import. This verifies the site and copies the sitemap. If import isn't offered, add the site manually and verify via **DNS (CNAME)** in Namecheap the same way as in step D, adding the record only.
2. **Sitemaps:** confirm `https://emonarefin.com/sitemap-index.xml` is listed; if not, submit it.
3. **URL Submission:** submit the same 10 URLs as in D3. Bing allows more per day. This also reaches other IndexNow engines (Yandex, Seznam, Naver).
4. **Settings → Crawl control:** leave the default.
5. Optional: Bing's **Site Scan** (free SEO audit). Note anything marked "Error" for Claude Code.

---

## F. Google Analytics 4 (Chrome)

Go to **analytics.google.com**, signed in as `emon@emonarefin.com`.
1. Admin → **Create → Account**: name "Emon Arefin". Data sharing: leave the defaults or untick all; Emon decides.
2. **Property:** name "emonarefin.com", time zone **Bangladesh (GMT+6)** or Emon's choice, currency **USD** (his prices are in dollars).
3. Business details: small, category "Business & industrial / Marketing services"; objectives "Generate leads" + "Understand web traffic".
4. **Data stream → Web:** URL `https://emonarefin.com`, name "Website". Keep **Enhanced measurement ON** (page views, scrolls, outbound clicks, form interactions, file downloads).
5. Copy the **Measurement ID** (`G-XXXXXXXXXX`) → put it in the hand-back list (**→ Claude Code**).
   - **Don't** use "Install manually" code or Netlify snippet injection. Claude Code adds it properly, behind the cookie banner.
6. Admin → Data collection and modification → **Data retention** → events: **14 months** → Save.
7. Admin → Data streams → Website → Configure tag settings → Show more → **Define internal traffic**:
   - rule name "Emon", `traffic_type = internal`, IP address = Emon's current IP (search "what is my ip" in Google and use the result);
   - then Admin → Data filters → "Internal Traffic" → set to **Active**.
   - Tell Emon this only covers that one network.

## G. Microsoft Clarity: heatmaps and session recordings (Chrome)

**Why Clarity:** it's free, with no traffic limit. You get:
- **heatmaps** (where people click and how far they scroll);
- **session recordings** (watch real visits);
- **rage clicks**, **dead clicks** and **quick-backs** (signs of frustration);
- **funnels** (where people drop off).

It's better value than Hotjar's free plan.

Go to **clarity.microsoft.com** → sign in (Google with `emon@emonarefin.com` is fine).
1. **New project:** name "emonarefin.com", URL `https://emonarefin.com`, category "Business / Services".
2. On the "Install tracking code" screen choose **manual install**, but **don't paste code anywhere**. Open Settings → Overview and copy the **Project ID** (about 10 letters and numbers) → hand-back list (**→ Claude Code**).
3. Settings → **Masking:** "Balanced" (hides what people type into forms). Keep that.
4. Settings → Setup → **Google Analytics integration:** connect to the GA4 property from step F. This links each recording to GA data. Do this after step H, once both are live.
5. Settings → Setup → **IP blocking:** add Emon's IP (same as F7) so his own visits aren't recorded.
6. Cookie and consent settings: Claude Code sends consent signals from the cookie banner. If Clarity shows a "Consent required" or "Cookies" option, ask Emon. The recommended setting is that Clarity waits for the banner's consent in the EU/UK.

## H. Claude Code adds the IDs (VS Code)
The IDs go in **Keystatic → Settings → General → Analytics** (fields "Google Analytics 4 Measurement ID" and "Microsoft Clarity Project ID"). No code change is needed. Emon gives both IDs to Claude Code, which enters them, deploys, and confirms both tags fire (GA4 → Reports → **Realtime** shows Emon's visit after he accepts the banner; Clarity → Dashboard shows "Recording live" within about 2 hours).

## I. Connect and configure (Chrome, 24–48 h after H)

1. **GA4 ↔ Search Console:** GA4 Admin → Product links → **Search Console links** → Link → choose the `emonarefin.com` property → web stream "Website" → Submit. Search queries then show inside GA4.
2. **Key events (conversions):** GA4 Admin → Data display → **Events**. Once `generate_lead` appears (it shows up after the first booking or audit form, up to 24 h later), toggle **Mark as key event**.
   - Do the same for `book_call_open` and `whatsapp_click`, or keep those as normal events; Emon decides. `generate_lead` is the one that matters.
   - If an event hasn't appeared yet: Admin → Key events → **New key event** → type the exact name.
3. **Clarity ↔ GA4:** do step G4 now if you skipped it.
4. **Clarity funnel:**
   - Clarity → Funnels → New funnel "Booking": step 1 page visit `/` (or any page), step 2 custom event `book_call_open`, step 3 page visit `/thank-you/`.
   - Second funnel "Audit": `/audit/` → event `generate_lead`.
5. **Clarity → Heatmaps:** create heatmaps for `/`, `/ppf-studios/`, `/services/website-design/` and `/audit/`. It needs a few hundred visits per page to be useful.

### How Emon reads the behaviour data (explain this to him)
- **Where people drop off:** Clarity → Heatmaps → **Scroll** tab. The line where the colour turns blue is where most people stop. If the booking button or pricing sits below that line, move it up or add a button above.
- **What people try to click:** Heatmaps → **Click** tab, then **Dead clicks** (clicks on things that aren't links, such as images or text people expect to be clickable).
- **Frustration:** Dashboard → Rage clicks, Excessive scrolling, Quick backs. Filter Recordings by these and watch 5–10 sessions a week.
- **What leads to bookings:** GA4 → Reports → Engagement → **Key events**, plus Acquisition → **Traffic acquisition** (which channel, such as Google, LinkedIn or ChatGPT, brought the people who booked).
- **AI traffic:** GA4 → Traffic acquisition → filter "Session source" containing `chatgpt`, `perplexity`, `gemini`, `copilot`, `claude`. Visits from AI assistants show up here by name.

---

## J. Visibility in AI assistants (ChatGPT, Claude, Perplexity, Gemini, Copilot)

### How each assistant finds websites (as of late 2026)
| Assistant | Where its web answers come from | What helps |
|---|---|---|
| **ChatGPT** (search) | Bing's index + OpenAI's own crawler (`OAI-SearchBot`) | Bing Webmaster Tools (E), crawlers allowed (done) |
| **Microsoft Copilot** | Bing | Same as above |
| **Gemini / Google AI Overviews** | Google's index | Search Console (D), structured data (A) |
| **Perplexity** | Its own crawler (`PerplexityBot`) + other indexes | Crawlers allowed, clear pages, mentions on other sites |
| **Claude** | Web search through partner search indexes + Anthropic's crawlers | Crawlers allowed, being well-linked on the web |

**The site side is covered by steps A, D and E:** crawlers allowed, sitemap submitted, structured data, `llms.txt` + `llms-full.txt`, the `/ai-crawlers/` page (linked in the footer), plain question-and-answer guides. **What's left is being mentioned elsewhere.** AI assistants recommend businesses that several trusted sites describe the same way.

### Off-site checklist (help Emon do these; he signs in to each)
Use **the same name and one-line description everywhere**:
> *Emon Arefin: website designer for PPF, ceramic coating and detailing studios. Free homepage design first; you pay only if you like it. emonarefin.com*

1. **LinkedIn:**
   - headline and About section match the line above;
   - website link set to `https://emonarefin.com`;
   - add a "Services" section (Web design);
   - ask 3–5 past clients for **LinkedIn recommendations**.
2. **Dribbble, Behance, X:** bio uses the same line, website field = emonarefin.com. Each project post links back to the site.
3. **Free agency directories** (AI assistants often cite these when someone asks "best web designer for …"). Create a profile on each and list the services and the PPF niche:
   - **Clutch** (clutch.co);
   - **GoodFirms**;
   - **DesignRush**;
   - **Sortlist**.

   Ask past clients to leave a review on Clutch, since reviews there weigh a lot. All free; decline any paid upgrade unless Emon wants one.
4. **Framer / Webflow / Contra / Upwork profiles** (if Emon has them): add the website link and the same description.
5. **Google Business Profile:** *only if Emon is eligible* (Google requires either a place customers visit or in-person service in an area). A remote-only designer often isn't. Read Google's eligibility rules with Emon before creating one, and don't invent an address.
6. **Content that AI assistants quote:** the guides under `/resources/` answer real questions (cost, what to include, prices online, getting found on Google Maps and ChatGPT). Share each guide once on LinkedIn, and where it's genuinely helpful, in PPF and detailing communities (Facebook groups, r/AutoDetailing). Don't spam.
7. **Real reviews and case studies:** every client testimonial on the site should also exist somewhere public (LinkedIn recommendation or Clutch review). AI assistants trust what they can verify.

### Monthly AI check (do it with Emon, logged out or in a private window)
Ask each of ChatGPT, Perplexity, Gemini, Claude and Copilot:
- "Who designs websites for PPF studios?"
- "Best web designer for a ceramic coating business"
- "How much does a PPF studio website cost?"
- "Who is Emon Arefin?"

Note whether emonarefin.com or Emon is mentioned or linked. Expect nothing for the first 4–8 weeks; this builds up slowly.

---

## K. Checks after launch

**Day 1 (after H):**
- [ ] https://pagespeed.web.dev → test `/` and `/ppf-studios/` on Mobile. Note anything under 90 for Claude Code. (Known: project videos are 3–9 MB and should be compressed to under 1 MB.)
- [ ] https://search.google.com/test/rich-results → test `/`, a service page and a guide. Structured data found, no errors.
- [ ] https://validator.schema.org → same URLs, no errors.
- [ ] Open `https://emonarefin.com/ai-crawlers/` from the footer link ("AI crawlers", next to Privacy and Terms): the page loads with the title "Everything about Emon Arefin, on one page", and its three links (`/llms.txt`, `/llms-full.txt`, `/sitemap-index.xml`) open plain text / XML.
- [ ] Share `https://emonarefin.com` in a LinkedIn post draft (don't post): the preview card shows the share image and title. Optional: https://www.opengraph.xyz.
- [ ] Book a test call on Cal.com (accept the cookie banner first): after booking, the site should open `/thank-you/` and GA4 Realtime should show `generate_lead`. Cancel the test booking in Cal.com.

**Week 1–2:**
- [ ] Search Console → Pages: most of the 24 pages "Indexed". Note any "Not found (404)" URLs (old addresses from earlier versions of the site) and give the list to Claude Code, which adds redirects.
- [ ] Bing → Site Explorer / URL Inspection: pages indexed.
- [ ] Clarity: recordings are coming in; Emon's own visits are excluded.

**Week 4, then monthly:**
- [ ] Search Console → Performance: top queries and pages. Queries with many impressions but few clicks → Claude Code can improve that page's title and description.
- [ ] GA4 key events vs traffic sources.
- [ ] Clarity scroll heatmaps on the 4 main pages → decide what to move up.
- [ ] Monthly AI check (section J).

---

## Hand back to Claude Code

Give Emon this list filled in (no passwords or secrets, only these public IDs):

| Item | Value |
|---|---|
| GA4 Measurement ID | `G-__________` |
| Clarity Project ID | `__________` |
| Netlify form detection on + email notification set? | yes / no |
| Search Console verified (Domain property)? Sitemap status? | |
| Bing imported? Sitemap status? | |
| Any 404 URLs from Search Console (week 1–2) | |
| PageSpeed mobile scores (/ and /ppf-studios/) | |
| Rich Results Test errors, if any | |
| Anything that looked different from this guide | |
