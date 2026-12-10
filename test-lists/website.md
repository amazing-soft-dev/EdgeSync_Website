# Test list: EdgeSync marketing website (MVP)

- Feature: Engineers, tech leads and program staff can understand EdgeSync, check its honest status, read the architecture and apply as a design partner on a site that uses the Northridge theme and the copy from 02.
- Sources: `docs/edgesync_document_pack/02-website-and-landing-page.md` (v0.4), parts A–G, which is the spec. Also `01-product-overview.md` §10.3 (compliance wording), `docs/edgesync_document_pack/README.md` (confidentiality rule) and `docs/audit/northridge/` (theme spec: tokens, components, motion)
- Platform: web (Astro 7 + React 19 islands + Tailwind CSS 4, Starlight docs, hosted on Cloudflare with prerendered pages and Worker form endpoints)
- Status: approved
- Approved by: amazing-soft-dev (plan approval with accepted answers to Q1–Q8), 2026-12-06

## Rules

- R1: Only the MVP routes in A2 exist. Phase-2 pages (/pricing, /customers, /compare, /changelog, /status, /trust, /careers, /community) are not built.
- R2: The header shows, in order: EdgeSync · How it works · Solutions (Defense, Industrial, Maritime) · Docs · Blog · GitHub icon when the org is public · [See open roles] to /roles. Changed 2026-12-07.
- R3: The footer has the Product / Solutions / Company / Legal groups and the tagline, word for word (A3). The owner removed the disclaimer line on 2026-12-07. Identifiers appear only once they are registered.
- R4: The homepage sections appear in the order B1 → B11. B9 Founders is left out until there are verifiable facts. After the 2026-12-07 design review, B5 (Why EdgeSync) is cut, B3 keeps three condensed steps, and B10 keeps four questions. B8 is the open-roles band (`#roles`) linking to /roles. B7 (status table) is cut (statuses stay on every capability row).
- R5: The hero shows the B1 eyebrow, headline, and the subhead as shortened on 2026-12-07. The secondary CTA is "Read the architecture" and goes to /how-it-works. At 810px and up the roles pill is only in the header. Below 810px the hero keeps the roles pill, because the header pill is inside the menu.
- R6: Public copy makes no unsupported claim: no "trusted by", fake logos, invented metrics, certification badges, or ATO/IL/FedRAMP/CMMC/FIPS-validated/Iron Bank claims. Statuses use only Planned → In development → Tested → Released (A1, B7, G1).
- R7: Public copy never names third-party or open-source components, forks or internal architecture choices (v0.4 rule).
- R8: The design-partner application form is retired (2026-12-07). Apply by emailing the address on /roles. The contact form keeps the CUI notice, consent, and server checks (R9, R30).
- R9: /contact has a short form with the CUI notice. /security has a disclosure policy, a contact, safe-harbor text and a valid `/.well-known/security.txt` (RFC 9116).
- R10: SEO: the homepage title and meta description match B12; every page has a canonical URL and an OG image; sitemap.xml lists only real routes; robots.txt and llms.txt exist; Organization schema appears site-wide and SoftwareApplication schema appears nowhere.
- R11: The visual theme follows the Northridge audit: Hedvig Letters Serif headings, TASA Orbiter body, Quattrocento Sans eyebrows, a mono face for code, square corners, warm neutral dark/light bands, plus one accent color (Part E). Dark mode is supported. Changed 2026-12-08: the home h1 is display scale (72px through 100px at 1440), and that accent is the fill of the hero and closing buttons only.
- R12: The layout responds at the audited breakpoints: phone < 810px, tablet 810–1199px, desktop ≥ 1200px, with no horizontal scrolling down to 320px.
- R13: Motion matches the audit: the hero autoplays at 5 s per slide with progress bars, the statement reveals word by word, the header hides on scroll down and returns solid on scroll up, and buttons invert with the arrow slide. Content stays fully visible without JS, and all motion stops under prefers-reduced-motion. Changed 2026-12-08: a still hero photo drifts (scale 1 to 1.06 over 18s) only when motion is allowed. A hero that has a film does not also drift its poster.
- R14: Every page meets WCAG 2.2 AA (Part F).
- R15: Performance: p75 LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, and no third-party requests (fonts self-hosted, cookieless analytics only) (Part F).
- R16: /solutions/defense follows C3: it says plainly that EdgeSync is not a CDS or an orchestrator, labels the security posture items Planned or Roadmap with honest dates, uses "DoD" consistently, and shows no flags, seals, weapons or camouflage. /defense redirects there.
- R17: /solutions/industrial covers the C4 problem, example workflows, integration and deployment, and ends with the open-roles CTA. /industrial redirects there. /solutions/maritime is the third solution page.
- R18: /docs uses the Diátaxis structure (Part D) with its own header that includes "← Back to site". Pages about unshipped behavior carry a "Design (planned)" label, and a .md copy of every page exists.
- R19: /blog lists only published posts. A post whose claim isn't true yet (C5 #5, "Prototype v0.1") is not published.
- R20: An unknown URL returns a custom 404 page with HTTP status 404.
- R21: Every internal link resolves. No link uses a placeholder href (`#`, `/`, `./`) for a real destination, and external links open safely.
- R22: The optional top banner (A3) is off until the prototype exists.
- R23: /how-it-works (C1) has the 8 sections, and every capability on it carries a status label. After the 2026-12-07 design review, §2 Lifecycle is cut (the architecture and the home steps cover it), leaving 7 sections. On 2026-12-07 the owner asked for the page to be much shorter: Test methodology is cut too, leaving 6 sections, and the non-guarantees list keeps 3 items.
- R24: On Cloudflare, the form endpoints check every submission again on the server, rate-limit each IP, and never expose the forwarding secret. Every response carries the security headers from Part F (HSTS, strict CSP, nosniff, Referrer-Policy).
- R25: Interactive elements give hover and focus feedback, and sections reveal on scroll only when JavaScript runs and motion is allowed; with either off, everything is visible (design review 2026-12-07).
- R26: The home code sample sits in a macOS-style terminal window (owner, 2026-12-07).
- R27: Dark bands carry a licensed Navy, maritime or industrial photo under a dark overlay; decorative photos are hidden from assistive tech and card photos have alt text (owner, 2026-12-07). Changed 2026-12-08: the overlay is a side gradient, the same on a phone, and the home how-it-works band is a plain dark band so paragraphs are not sitting on a photo.
- R28: /legal/privacy, /legal/terms, /legal/accessibility, /security, /contact, and /blog/ each return 200, and every footer link to them resolves. Approved by Paul, 2026-12-07.
- R29: Public text on those pages and on the team cards stays within docs 01, 02, and external/. A scan of the built HTML finds none of the confidential terms named in the plan (Bayou, PowerSync, NATS, JetStream, HLC, SPIFFE).
- R30: /contact shows the CUI notice, a consent checkbox linking to /legal/privacy, and hello@edgesync.example as text. A no-JavaScript submit reaches the contact endpoint.
- R31: /security states a disclosure policy, the security address, and safe harbor, and /.well-known/security.txt names that address and an Expires date after 2026-12-07.
- R32: Each legal page contains the sentence "Draft pending counsel review."
- R33: /blog/ lists exactly the four C5 titles, in that order. The title "Prototype v0.1" is absent. (Changed 2026-12-07.)
- R34: /about shows eight team cards in roster order: Jonathan Ellis, CEO; Mei Laurent, CTO; Andre Walsh, DevOps engineer; Camille Duarte, DevOps engineer; Omar Farid, Backend engineer; Lena Voss, Data and AI engineer; Patrick Nguyen, QA engineer; Amina Diallo, HR manager. Each portrait is a different file and its alt text is that name. Placeholder entries still render. (Changed 2026-12-07, approved by Paul.)
- R35: /roles lists exactly devops-engineer, backend-engineer, and data-ai-engineer. /roles/team-lead returns 404.

## Cases

| ID | Rule | Given | When | Then | Technique | Level | Priority | Status |
|----|------|-------|------|------|-----------|-------|----------|--------|
| T1 | R1 | production build in `dist/` | list the built HTML routes | the set equals {/, /how-it-works, /design-partners, /defense, /industrial, /docs/**, /blog/**, /about, /contact, /security, /legal/privacy, /legal/terms, /legal/accessibility, /404} | zombies-many | integration | high | todo |
| T2 | R1, R20 | site served by `astro preview` | GET /pricing | status 404 and the custom 404 page | partition | e2e | medium | todo |
| T3 | R1, R20 | site served | GET /customers, /compare/x, /changelog, /status, /trust, /careers, /community (one request each) | each returns 404 | partition | e2e | medium | todo |
| T4 | R2 | home page at 1440px, GitHub switch off | read the header controls in DOM order | names are exactly ["EdgeSync","How it works","Solutions","Docs","Blog","See open roles"] | example | e2e | high | todo |
| T5 | R2 | home page at 1440px, GitHub switch off | read the hrefs of the visible header links | /, /how-it-works, /docs/, /blog/, /roles; Solutions opens /solutions/defense, /solutions/industrial, and /solutions/maritime | example | e2e | high | todo |
| T6 | R2, R14 | home page | inspect the GitHub icon link | its accessible name is "GitHub" and the SVG is aria-hidden | a11y | component | medium | todo |
| T7 | R2, R12 | viewport 390×844 | load / | the header shows only the wordmark and a "Menu" button with aria-expanded="false" | partition | e2e | high | todo |
| T8 | R2, R12 | viewport 390×844, menu closed | activate the Menu button | aria-expanded="true" and all 7 nav destinations are visible in the panel | state-transition | e2e | high | todo |
| T9 | R2, R14 | mobile menu open | press Escape | the menu closes, aria-expanded="false", focus returns to the Menu button | state-transition | e2e | high | todo |
| T10 | R2, R14 | mobile menu open | press Tab repeatedly | focus stays inside the menu panel until it is closed | a11y | e2e | medium | todo |
| T11 | R2, R12 | viewport exactly 809px | load / | mobile header (menu button visible, inline links hidden) | boundary | e2e | high | todo |
| T12 | R2, R12 | viewport exactly 810px | load / | inline links visible, menu button hidden | boundary | e2e | high | todo |
| T13 | R3 | any page | read the footer group headings | ["Product","Solutions","Company","Legal"] in that order | example | component | medium | todo |
| T14 | R3 | any page | read each footer group's links | Product: How it works, Docs, GitHub, Open roles; Solutions: Defense, Industrial, Maritime; Company: About, Blog, Contact, Security; Legal: Privacy, Terms, Accessibility | example | component | medium | todo |
| T15 | R3, R6 | any page | read the footer | no disclaimer line (removed by the owner) | example | e2e | high | todo |
| T16 | R3 | any page | read the footer tagline | "EdgeSync: offline-first sync for applications that can't count on the network." | example | component | low | todo |
| T17 | R3 | config `identifiers` is empty | render the footer | no UEI, CAGE, NAICS or capability-statement text appears | decision-table | component | medium | todo |
| T18 | R3 | config `identifiers` = {uei:"ABC123DEF456"} | render the footer | "UEI ABC123DEF456" appears, and CAGE/NAICS are absent | decision-table | component | low | todo |
| T19 | R4 | home page | read the section landmarks' ids in DOM order | ["hero","problem","how-it-works","capabilities","use-cases","roles","faq","cta"] | example | e2e | high | todo |
| T20 | R4 | `founders` content collection is empty | build home | no Founders section and no "[true, specific experience]" placeholder text in the HTML | decision-table | integration | high | todo |
| T21 | R4 | `founders` has 1 entry with name, role, bio and a link | build home | a Founders section appears between Design partners and FAQ with that one person | decision-table | integration | medium | todo |
| T22 | R5 | home page | read the hero eyebrow and h1 | eyebrow "Offline-first sync engine · Air-gap ready", h1 "Keep data moving when networks don't." | example | e2e | high | todo |
| T23 | R5 | home page | read the hero subhead | the shortened subhead word for word | example | e2e | medium | todo |
| T24 | R5 | home page | follow the primary hero CTA | lands on /roles | example | e2e | high | todo |
| T25 | R5 | home page | follow the secondary hero CTA | lands on /how-it-works, and its label is "Read the architecture" | example | e2e | medium | todo |
| T26 | R5, R14 | home page | count h1 elements | exactly 1 | a11y | e2e | medium | todo |
| T27 | R6 | all built HTML text | scan for the banned-phrase list ("trusted by", "certified", "FedRAMP authorized", "ATO granted", "IL5 certified", "FIPS validated", "Iron Bank listed", "exactly-once delivery guaranteed") | 0 matches, outside the negated FAQ answers listed in an allowlist | security | integration | high | todo |
| T28 | R6 | the B7 status table data | validate each status | every value is in {Planned, In development, Tested, Released} | partition | unit | high | todo |
| T29 | R6 | status data with one value "Done" | run the status validator | it fails, naming the row and the invalid value "Done" | error | unit | high | todo |
| T30 | R6 | status data with the empty value "" | run the status validator | it fails, naming the row | boundary | unit | medium | todo |
| T31 | R6 | the claims register file `src/content/claims.yml` | build | every capability shown in B4, B7 and C1 has a register row with a status, owner and review date, or the build fails | decision-table | integration | high | todo |
| T32 | R6 | all built pages | look for img elements whose alt or filename matches /logo/i outside the EdgeSync wordmark | none | security | integration | high | todo |
| T33 | R6 | home page | read the status table rows | the 8 B7 rows with the B7 statuses, in order | example | e2e | medium | dropped |
| T34 | R7 | the confidential term denylist from the CI secret `CONFIDENTIAL_TERMS` (one term per line) | scan all built HTML, .md, llms.txt and JS | 0 matches (case-insensitive, whole word) | security | integration | high | todo |
| T35 | R7 | `CONFIDENTIAL_TERMS` is unset while `CI=true` | run the confidentiality scan | it fails with "CONFIDENTIAL_TERMS missing", never a silent pass | error | unit | high | todo |
| T36 | R7 | a fixture page containing a denylisted term | run the scanner on it | it reports the file and line number, without echoing the denylist itself | security | unit | high | todo |
| T37 | R8 | /design-partners | read the form's fields | Name (text, required), Work email (email, required), Organization (text, required), Role (select), Environment (select), Short description (textarea, optional, maxlength 500) | example | e2e | high | todo |
| T38 | R8 | /design-partners | read the Role options | Engineer · Tech lead/architect · Program/product · Security · Other | example | component | medium | todo |
| T39 | R8 | /design-partners | read the Environment options | Defense/DDIL · Industrial/energy · Maritime/transport · Other | example | component | medium | todo |
| T40 | R8 | an empty form | submit | no request is sent; Name, Work email, Organization and consent each show an error and focus moves to the first invalid field | zombies-zero | e2e | high | todo |
| T41 | R8 | all fields valid, email "ana@" | submit | email error "Enter a valid work email", no request sent | partition | unit | high | todo |
| T42 | R8 | email "ana@example.com" | validate | valid | partition | unit | high | todo |
| T43 | R8 | description of 500 characters | validate | valid | boundary | unit | high | todo |
| T44 | R8 | description of 501 characters (pasted past maxlength in a test) | validate | invalid, "500 characters maximum" | boundary | unit | high | todo |
| T45 | R8 | description of 0 characters | validate | valid (optional field) | boundary | unit | medium | todo |
| T46 | R8 | name of only spaces "   " | validate | invalid (trimmed to empty) | boundary | unit | medium | todo |
| T47 | R8 | /design-partners | measure the DOM order of the CUI notice and the submit button | the notice text equals C2 and comes before the submit button | example | e2e | high | todo |
| T48 | R8 | valid form, consent unchecked | submit | error on consent, no request | decision-table | e2e | high | todo |
| T49 | R8 | /design-partners | inspect the consent label | it contains a link to /legal/privacy | example | component | medium | todo |
| T50 | R8 | valid form with the hidden honeypot field filled | submit to the endpoint handler | the handler returns 200 with no stored submission (silent drop) | security | unit | high | todo |
| T51 | R8 | valid form | submit with a mocked endpoint returning 200 | a success message "Thanks. We'll reply within two business days." replaces the form and focus moves to it | state-transition | e2e | high | todo |
| T52 | R8 | valid form | submit with a mocked endpoint returning 500 | error message "Couldn't send. Please try again or email us." appears, the typed values are kept, the button is re-enabled | error | e2e | high | todo |
| T53 | R8 | valid form, endpoint slow (2 s) | click submit twice within 100 ms | exactly 1 request is sent; the button is disabled with "Sending…" | concurrency | e2e | high | todo |
| T54 | R8, R15 | JavaScript disabled | submit a valid form | native POST to the form endpoint, and the browser's built-in required validation blocks empty required fields | partition | e2e | high | todo |
| T55 | R8, R15 | /design-partners loaded | record network requests | no request to a host other than the site origin and the configured form endpoint | security | e2e | high | todo |
| T56 | R8 | description containing a script tag that calls alert(1) | submit (mocked endpoint echoes it) | the success view renders it as text, not markup | security | e2e | medium | todo |
| T57 | R9 | /contact | read the page | a form (name, email, message) and the CUI notice above the submit button, plus a contact email shown as text | example | e2e | medium | todo |
| T58 | R9 | site served | GET /.well-known/security.txt | 200, text/plain, contains `Contact:` and an `Expires:` date in the future, under 1 year from build | example | integration | high | todo |
| T59 | R9, R14 | build clock set 360 days before `Expires` | run the security.txt check | passes | time | unit | medium | todo |
| T60 | R9 | build clock set 1 day after `Expires` | run the security.txt check | fails with "security.txt expired" | time | unit | high | todo |
| T61 | R9 | /security | read the headings | "Vulnerability disclosure", "How to report", "Safe harbor" are present | example | e2e | medium | todo |
| T62 | R10 | home page | read the document title and meta description | equal the B12 title and description | example | e2e | high | todo |
| T63 | R10 | every built page | read `link[rel=canonical]` | an absolute URL on the configured site origin that matches the page path | property | integration | medium | todo |
| T64 | R10 | every built page | read `og:image` | an absolute URL to an existing file in dist, 1200×630 | property | integration | medium | todo |
| T65 | R10, R1 | dist/sitemap-index.xml | list its URLs | the same set as T1 (minus /404), with no Phase-2 URL | zombies-many | integration | medium | todo |
| T66 | R10 | site served | GET /robots.txt and /llms.txt | both 200; robots names the sitemap; llms.txt links to /how-it-works and /docs | example | integration | medium | todo |
| T67 | R10 | every built page | parse its JSON-LD | Organization present; no SoftwareApplication anywhere | decision-table | integration | medium | todo |
| T68 | R11 | home page | read the computed font-family of h1, body p, eyebrow and code | Hedvig Letters Serif / TASA Orbiter / Quattrocento Sans / Fragment Mono | example | e2e | medium | todo |
| T69 | R11 | home page | read border-radius on buttons, inputs and cards | 0px | example | e2e | low | todo |
| T70 | R11 | prefers-color-scheme: dark | load / | light sections switch to the dark surface, and text contrast stays ≥ 4.5:1 (axe) | partition | e2e | medium | todo |
| T71 | R11 | the token file | list the accent color uses | exactly one accent hue is defined, used for focus rings, links and status chips | example | unit | low | todo |
| T72 | R12 | viewports 320, 390, 810, 1199, 1200, 1440 (pairwise with pages /, /how-it-works, /design-partners) | load each page | document.scrollWidth ≤ window.innerWidth | pairwise | e2e | high | todo |
| T73 | R12 | viewport 1200px | read the use-case card grid | 3 columns | boundary | e2e | medium | todo |
| T74 | R12 | viewport 1199px | read the use-case card grid | 2 columns | boundary | e2e | low | todo |
| T75 | R12 | viewport 809px | read the use-case card grid | 1 column | boundary | e2e | medium | todo |
| T76 | R13 | home page, motion allowed, fake clock | advance 5000 ms | the hero moves from slide 1 to slide 2 and tab 2's progress bar starts at 0% | time | e2e | medium | todo |
| T77 | R13 | home page on slide 3, fake clock | advance 5000 ms | it wraps to slide 1 | state-transition | e2e | medium | todo |
| T78 | R13, R14 | home page autoplaying | hold the pointer over the hero | the slide stops advancing for 10 s of fake time; there is no Pause control; leaving the hero lets it advance (WCAG 2.2.2) | state-transition | e2e | high | todo |
| T79 | R13, R14 | home page autoplaying | move keyboard focus into the hero | autoplay pauses while focus is inside | state-transition | e2e | medium | todo |
| T80 | R13 | home page | click hero tab 3 | slide 3 shows and its progress restarts | state-transition | e2e | low | todo |
| T81 | R13 | prefers-reduced-motion: reduce | load / and advance 15 s | no autoplay, the statement words are fully opaque, smooth scroll is off, and all slides' text is reachable | partition | e2e | high | todo |
| T82 | R13, R15 | JavaScript disabled | load / | every section's text is visible (no element left at opacity 0); hero slide 1 shows | partition | e2e | high | todo |
| T83 | R13 | home page scrolled to 0 | scroll down 400px past the hero | the header has `data-hidden="true"` | state-transition | e2e | medium | todo |
| T84 | R13 | header hidden after scrolling down | scroll up 50px | the header shows with the solid surface (`data-solid="true"`) | state-transition | e2e | medium | todo |
| T85 | R13 | header solid | scroll to y=0 | the header is transparent again over the hero | state-transition | e2e | low | todo |
| T86 | R13 | statement section 100% of the viewport below the fold | scroll its first line to 50% of the viewport | the first line's words reach opacity 1 while the last line's are still 0.3 | example | e2e | low | todo |
| T87 | R14 | each built page (light and dark) | run axe with the wcag2a, wcag2aa, wcag21aa and wcag22aa tags | 0 violations | a11y | e2e | high | todo |
| T88 | R14 | any page | press Tab once | a visible "Skip to content" link takes focus and jumps to #main | a11y | e2e | high | todo |
| T89 | R14 | desktop home | Tab through the header | focus visits every link in order, each with a visible focus indicator (outline ≥ 2px) | a11y | e2e | high | todo |
| T90 | R14 | all interactive controls | measure the target size | ≥ 24×24 CSS px (WCAG 2.5.8) | a11y | e2e | medium | todo |
| T91 | R14 | FAQ section | activate a question with the keyboard | the answer expands, aria-expanded="true", and other answers stay as they were | state-transition | e2e | medium | todo |
| T92 | R14 | browser zoom at 200% | load / at 1280px | no text is clipped or overlapping (reflow) | a11y | manual | medium | todo |
| T93 | R15 | production build on Lighthouse CI (mobile, 3 runs, median) | audit / and /design-partners | LCP ≤ 2500 ms, CLS ≤ 0.1, TBT ≤ 200 ms (lab proxy for INP) | performance | e2e | high | todo |
| T94 | R15 | each built page loaded | record network requests | every request goes to the site origin (fonts self-hosted, no analytics beacons except the configured cookieless one) | security | e2e | high | todo |
| T95 | R15 | home page build | sum the JS bytes shipped | ≤ 30 KB gzipped | performance | integration | medium | todo |
| T96 | R15 | built HTML | check for document.cookie writes and Set-Cookie headers | none | security | integration | medium | todo |
| T97 | R16 | /defense | read the Fit section | it says EdgeSync is not a cross-domain solution (CDS) and not an orchestrator | example | e2e | high | todo |
| T98 | R16 | /defense | read the security posture list | FIPS 140-3 build: Planned; SBOM and signed releases: Planned; STIG guide: Planned; Iron Bank: Roadmap | example | e2e | high | todo |
| T99 | R16 | /defense text | count "Department of War" and "Department of Defense" occurrences | 0 of each; "DoD" is used | example | integration | low | todo |
| T100 | R16 | /defense | check imagery | no flags, seals, weapons, camouflage or fake C2 screens (reviewed by eye) | example | manual | high | todo |
| T101 | R16 | /defense | read the public-sector contact form | the CUI notice precedes its submit button | example | e2e | high | todo |
| T102 | R17 | /industrial | read the h2 headings | the problem, example workflows, integration and deployment sections are present | example | e2e | medium | todo |
| T103 | R17 | /solutions/industrial | follow the last CTA | lands on /roles | example | e2e | medium | todo |
| T104 | R18 | /docs/ | read the sidebar groups | Introduction, Tutorials, How-to guides, Concepts, Reference | example | e2e | medium | todo |
| T105 | R18 | any /docs page | read the docs header | it contains Docs, Concepts, Guides, Reference, GitHub and "← Back to site" linking to / | example | e2e | medium | todo |
| T106 | R18 | a docs page with frontmatter `status: planned` | render it | a "Design (planned)" badge appears above the title | decision-table | component | high | todo |
| T107 | R18 | a docs page with no status in its frontmatter | build | the build fails, naming the page ("status required") | error | integration | medium | todo |
| T108 | R18 | built docs | GET each docs page's .md twin | 200 and the same title | property | integration | low | todo |
| T109 | R19 | blog collection with 1 post `draft: true` and 1 published | build /blog | only the published post is listed, and the draft has no route | decision-table | integration | high | todo |
| T110 | R19 | blog collection with 0 published posts | build | /blog shows "No posts yet" text, not an empty grid | zombies-zero | integration | medium | todo |
| T111 | R19 | a post with a pubDate in the future | build | it isn't listed and has no route | time | integration | medium | todo |
| T112 | R20 | site served | GET /this-page-does-not-exist | status 404; body shows "404" and a link back home; same header and footer | example | e2e | medium | todo |
| T113 | R21 | dist | crawl every internal href and src | every target exists (0 broken) | property | integration | high | todo |
| T114 | R21 | dist | find anchors with href "#", "", "/" whose text isn't "EdgeSync" or "Home" | none | security | integration | medium | todo |
| T115 | R21 | dist | inspect external links with target=_blank | each has rel containing "noopener" | security | integration | low | todo |
| T116 | R22 | config `banner.enabled` = false (default) | render any page | no top banner element | decision-table | component | low | todo |
| T117 | R22 | config `banner.enabled` = true, with text and href | render any page | the banner shows the configured text and link above the header | decision-table | component | low | todo |
| T118 | R23 | /how-it-works | read the h2 headings | the 6 kept C1 sections, in order | example | e2e | medium | todo |
| T119 | R23, R6 | /how-it-works | find each capability item | every item has a status chip with an allowed status | property | e2e | high | todo |
| T120 | R23 | /how-it-works | read the "what we don't guarantee" list | it is present and includes exactly-once delivery | example | e2e | medium | todo |
| T121 | R24, R8 | `POST /api/apply` with a JSON body missing `email` (client validation bypassed) | the Worker handles it | 422 with `{"errors":{"email":"required"}}`; nothing is forwarded | error | integration | high | todo |
| T122 | R24 | the same IP has sent 5 valid submissions within 10 minutes | send a 6th | 429 with a `Retry-After` header; nothing is forwarded | boundary | integration | high | todo |
| T123 | R24 | the same IP has sent 4 submissions within 10 minutes | send a 5th | 200 and the submission is forwarded once | boundary | integration | high | todo |
| T124 | R24 | `FORM_WEBHOOK_URL` is unset | POST a valid submission | 503 with `{"error":"unavailable"}`; the page shows the "email us" fallback with the address as text | error | integration | high | todo |
| T125 | R24, R7 | the webhook returns 500 | POST a valid submission | the Worker returns 502; neither the response body nor the logs contain the webhook URL | security | integration | high | todo |
| T126 | R24 | `public/_headers` deployed with `wrangler pages dev ./dist` | GET / | the response has `Strict-Transport-Security` (max-age ≥ 31536000), `Content-Security-Policy` with `default-src 'self'` and no `unsafe-eval`, `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` | security | integration | high | todo |
| T127 | R24 | `GET /api/apply` | the Worker handles it | 405 with `Allow: POST` | partition | integration | low | todo |
| T128 | R25 | home at 1440×900, JS on, motion allowed | scroll to the end | no block is left `pending` and every shown block is fully opaque | state-transition | e2e | medium | todo |
| T129 | R25, R13 | home with reduced motion | load the page | no element has a reveal state | decision-table | e2e | high | todo |
| T130 | R25, R12 | home with JavaScript off | load the page | no element has a reveal state | decision-table | e2e | high | todo |
| T131 | R25 | home capability row 3 | hover it | its amber rule and tint are drawn (::before opacity 1) | example | e2e | low | todo |
| T132 | R26 | home how-it-works section | read the code window | three window dots and the title "inventory.go" | example | e2e | low | todo |
| T133 | R27 | home, inner pages with a photo hero | load each page | the hero band has a loaded photo (natural width > 0) inside an aria-hidden wrapper | example | e2e | medium | todo |
| T134 | R27 | home use-case cards | read each card | each card opens with a loaded photo that has non-empty alt text | example | e2e | low | todo |
| T135 | R27 | every photo hero at 1440×900 and 390×844 | hide the text, then sample the background behind the lede | white text on the brightest sampled pixel (95th percentile) is at least 4.5:1 | boundary | e2e | high | todo |
| PAGE-T1 | R28 | production preview | request /legal/privacy, /legal/terms, /legal/accessibility, /security, /contact, and /blog/ | each response status is 200 | zombies-many | e2e | high | todo |
| PAGE-T2 | R28 | home footer | read the Legal and Company links | Privacy, Terms, Accessibility, Contact, Security, and Blog each href to a URL that returned 200 | example | e2e | high | todo |
| PAGE-T3 | R30 | /contact with JavaScript off | read the page | the CUI notice is visible, the consent checkbox links to /legal/privacy, and hello@edgesync.example is visible as text | example | e2e | high | todo |
| PAGE-T4 | R30 | /contact with JavaScript off, a valid name, email, message, and consent | submit the form | the browser lands on the contact endpoint success state; an empty email stays on /contact | example | e2e | high | todo |
| PAGE-T5 | R31 | /security | read the page | it contains the heading "Vulnerability disclosure", security@edgesync.example, and "We will not pursue legal action against researchers who report vulnerabilities in good faith and follow this policy." | example | e2e | high | todo |
| PAGE-T6 | R31 | production build, clock fixed at 2026-12-07 | GET /.well-known/security.txt | the body contains "Contact: mailto:security@edgesync.example" and an Expires date after 2026-12-07 | time | integration | high | todo |
| PAGE-T7 | R32 | each of /legal/privacy, /legal/terms, /legal/accessibility | read the main text | it includes "Draft pending counsel review." | example | e2e | high | todo |
| PAGE-T8 | R33 | /blog/ | read the post titles | they are exactly "Why we're building EdgeSync", "Exactly-once is a lie: at-least-once with idempotent apply", "Conflict policies you can explain to an accreditor", "How we test sync: deterministic simulation and DDIL fault profiles", in that order | example | e2e | high | todo |
| PAGE-T9 | R33 | /blog/ | search the page text, then GET /blog/prototype-v0-1 | "Prototype v0.1" is absent, and the GET status is 404 | example | e2e | high | todo |
| PAGE-T10 | R29 | built HTML of the new pages | scan for Bayou, PowerSync, NATS, JetStream, HLC, and SPIFFE | the scan reports no hits | guard | unit | high | todo |
| TEAM-T1 | R34 | /about | read the team list | the eight names are Jonathan Ellis, Mei Laurent, Andre Walsh, Camille Duarte, Omar Farid, Lena Voss, Patrick Nguyen, and Amina Diallo, in that order, each with its role; each portrait has natural width greater than 0, alt text equal to that name, and the eight image files differ | example | e2e | high | todo |
| TEAM-T2 | R34 | the eight placeholder seats | build the team list, then change the CEO name to "Casey Quinn" | all eight spec names are included first; after the change only the CEO card shows "Casey Quinn" and the other seven names stay | example | unit | medium | todo |
| TEAM-T3 | R35 | /roles | read the role links | there are three, in order, pointing at /roles/devops-engineer, /roles/backend-engineer, and /roles/data-ai-engineer | example | e2e | high | todo |
| TEAM-T4 | R35 | production preview | GET /roles/team-lead | the status is 404 | partition | e2e | medium | todo |

## Coverage

- Endpoint rate limit (R24): both sides of the 5-per-10-minutes limit (T122, T123); 4 of 4 failure partitions (invalid body, unconfigured, upstream error, wrong method).
- Rules: 27 of 27 have at least one case, and each has a refusal or failure case where one exists (R6, R7, R8, R9, R18, R19, R20 have explicit failures).
- Form (R8): 5 of 5 partitions (empty, invalid email, valid, over-length, bot), 6 of 6 boundaries (0/500/501 chars, whitespace name, 809/810 is layout), 4 of 4 submit transitions (idle → sending → success | error, plus double submit).
- Breakpoints (R12): both sides of 810 and 1200, plus 320 as the minimum.
- Hero carousel (R13): 5 of 5 transitions (auto-advance, wrap, pointer-pause, focus-pause, manual select), plus reduced motion and no-JS.
- Mobile menu (R2): 3 of 3 transitions (open, Escape-close, focus trap).
- security.txt expiry (R9): both sides of `Expires`.

## Open questions

- Q1: Where does the design-partner form send submissions? Suggested: a configurable `PUBLIC_FORM_ENDPOINT` (a server-side endpoint or HubSpot Free, as Part F suggests). Until it's set, the form shows "Applications open soon. Email <address>" and doesn't submit. Answer: Forms post to the site's own Cloudflare endpoints (`/api/apply`, `/api/contact`), which forward to `FORM_WEBHOOK_URL`, a Cloudflare secret. Until it's set, the endpoint returns 503 and the form shows an "email us" fallback (T124). (Accepted 2026-12-06, updated for the Cloudflare host.)
- Q2: Which email addresses go on /contact and /security, and in security.txt? Suggested: hello@, security@ and privacy@ on the final domain, kept in one config file. Answer: Accepted as suggested.
- Q3: What is the public GitHub org URL? The roadmap keeps repos private until D5. Suggested: hide the GitHub icon behind a config flag until the org is public. Answer: Accepted as suggested.
- Q4: Which accent color, signal amber or teal? Suggested: signal amber (#E8A33D) on the Northridge warm neutrals. Answer: Accepted: signal amber.
- Q5: Blog posts: C5 gives titles only. Should the MVP ship the blog with posts 1–4 as drafts (not built) and an empty-state page, or wait for written posts? Suggested: build the blog infrastructure with an empty state, and publish posts as they are written. Answer: Accepted as suggested.
- Q6: The confidential denylist (T34) must not live in the website repo, because the list itself would reveal the build approach. Suggested: supply it through the CI secret `CONFIDENTIAL_TERMS` and a local untracked `.confidential-terms` file. Answer: Accepted as suggested.
- Q7: Booking link for "Book a 30-minute technical call" (B11). Suggested: a Cal.com URL in config; the link stays hidden until it is set. Answer: Accepted as suggested.
- Q8: Should the docs ship only the Introduction plus planned-labelled concept pages, given the "no docs for features that don't exist" rule? Suggested: Introduction, Concepts (consistency model and conflict policies, labelled Design (planned)) and Reference (protocol spec outline). Tutorials and How-to guides are stubs hidden from navigation until they're real. Answer: Accepted as suggested.

## Out of scope

- Real form delivery and auto-reply email (G2 "form tested end to end"). The endpoint logic is covered by T121–T125 with a stubbed webhook; real delivery to the chosen inbox is checked by hand at launch.
- Hero comprehension tests and 5-second tests with real users (A1, G2). Done by people, not by code.
- Counsel review of the CUI notice, legal pages and claims (G1). Done by people.
- Interactive two-node browser demo (Part D, Phase 2).

## Discovered while coding

- None yet.

## Lint notes

- The linter's "vague Then" warnings on T1, T4, T5, T14, T19, T25, T37, T40, T41 and T66 are false positives. Each of those Then cells lists the exact expected values (route sets, link names in order, field types, error text), so they were left as they are.
