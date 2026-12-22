import { mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const root = process.cwd();
const outDir = path.join(root, "exports");
const outFile = path.join(outDir, "ceg-website-overview.pdf");
const logoPath = path.join(root, "public", "brand", "logo-white.png");

function buildHtml(logoDataUri: string, date: string): string {
  return `<!doctype html>
<html lang="en-AU">
<head>
  <meta charset="utf-8" />
  <title>Complete Energy Group — Website Overview &amp; Launch Readiness</title>
  <style>
    @page {
      size: A4;
      margin: 0;
    }

    * {
      box-sizing: border-box;
    }

    :root {
      --ink: #0B1F1A;
      --ink-soft: #17332B;
      --paper: #F6F4EE;
      --card: #FFFFFF;
      --moss: #448172;
      --leaf: #4FA05A;
      --amber: #E9B949;
      --muted: #52635D;
      --line: #DFDDD5;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: var(--paper);
      color: var(--ink);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 10.5pt;
      line-height: 1.5;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .page {
      position: relative;
      width: 210mm;
      min-height: 297mm;
      max-height: 297mm;
      overflow: hidden;
      padding: 18mm 18mm 20mm 18mm;
      background: var(--paper);
      page-break-after: always;
      break-after: page;
    }

    .page:last-child {
      page-break-after: auto;
      break-after: auto;
    }

    /* Cover page */
    .page-cover {
      padding: 0;
      background: var(--ink);
      color: var(--paper);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .cover-top {
      padding: 20mm 18mm 14mm 18mm;
      background: radial-gradient(circle at 85% 18%, rgba(79, 160, 90, 0.22), transparent 52%),
                  radial-gradient(circle at 12% 85%, rgba(233, 185, 73, 0.14), transparent 45%),
                  var(--ink);
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .cover-brand {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .cover-brand img {
      height: 36px;
      width: auto;
      display: block;
    }

    .cover-tag {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid rgba(246, 244, 238, 0.22);
      color: var(--amber);
      font-size: 8.5pt;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .cover-hero {
      margin-top: 22mm;
    }

    .cover-hero h1 {
      margin: 0;
      font-size: 30pt;
      line-height: 1.08;
      letter-spacing: -0.02em;
      font-weight: 700;
      color: var(--paper);
    }

    .cover-hero h1 span {
      color: var(--amber);
    }

    .cover-lead {
      margin: 16px 0 0 0;
      max-width: 155mm;
      font-size: 11.5pt;
      line-height: 1.55;
      color: rgba(246, 244, 238, 0.82);
    }

    .pillar-grid {
      margin-top: 18mm;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }

    .pillar-card {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(246, 244, 238, 0.14);
      border-radius: 12px;
      padding: 13px 15px;
    }

    .pillar-card .kicker {
      font-size: 8pt;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--amber);
    }

    .pillar-card h3 {
      margin: 4px 0 4px 0;
      font-size: 12pt;
      color: var(--paper);
    }

    .pillar-card p {
      margin: 0;
      font-size: 9.2pt;
      line-height: 1.45;
      color: rgba(246, 244, 238, 0.78);
    }

    .cover-summary {
      background: var(--paper);
      color: var(--ink);
      padding: 14mm 18mm 16mm 18mm;
      border-top: 3px solid var(--amber);
    }

    .cover-summary h2 {
      margin: 0 0 8px 0;
      font-size: 12.5pt;
      color: var(--ink);
    }

    .cover-summary p {
      margin: 0 0 12px 0;
      font-size: 9.8pt;
      color: var(--muted);
    }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-top: 10px;
    }

    .stat {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 10px 12px;
    }

    .stat .num {
      font-size: 16pt;
      font-weight: 700;
      color: var(--ink);
      line-height: 1.1;
    }

    .stat .lbl {
      margin-top: 3px;
      font-size: 8pt;
      color: var(--muted);
      line-height: 1.3;
    }

    /* Interior page header & footer */
    .page-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      padding-bottom: 10px;
      margin-bottom: 14px;
      border-bottom: 1.5px solid var(--line);
    }

    .page-head .section-kicker {
      font-size: 8.5pt;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--moss);
    }

    .page-head .doc-ref {
      font-size: 8.5pt;
      color: var(--muted);
    }

    .page-title {
      margin: 0 0 6px 0;
      font-size: 20pt;
      line-height: 1.15;
      letter-spacing: -0.015em;
      color: var(--ink);
    }

    .page-intro {
      margin: 0 0 16px 0;
      font-size: 10.2pt;
      color: var(--muted);
      max-width: 165mm;
    }

    .card-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 14px;
    }

    .card-grid.single {
      grid-template-columns: 1fr;
    }

    .card {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 13px 15px;
    }

    .card h3 {
      margin: 0 0 6px 0;
      font-size: 11pt;
      color: var(--ink);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      background: rgba(68, 129, 114, 0.12);
      color: var(--moss);
    }

    .badge.amber {
      background: rgba(233, 185, 73, 0.24);
      color: #7A5908;
    }

    .card p {
      margin: 0 0 6px 0;
      font-size: 9.4pt;
      color: var(--muted);
    }

    .card ul {
      margin: 6px 0 0 0;
      padding-left: 16px;
      font-size: 9.2pt;
      color: var(--ink);
    }

    .card li {
      margin-bottom: 4px;
    }

    .card li:last-child {
      margin-bottom: 0;
    }

    .callout {
      background: var(--ink);
      color: var(--paper);
      border-radius: 12px;
      padding: 13px 16px;
      margin-top: 10px;
    }

    .callout .callout-title {
      font-size: 8.5pt;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--amber);
      margin-bottom: 4px;
    }

    .callout p {
      margin: 0;
      font-size: 9.4pt;
      line-height: 1.48;
      color: rgba(246, 244, 238, 0.86);
    }

    .metrics-table {
      width: 100%;
      border-collapse: collapse;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 10px;
      overflow: hidden;
      font-size: 9.2pt;
      margin-bottom: 14px;
    }

    .metrics-table th,
    .metrics-table td {
      text-align: left;
      padding: 8px 12px;
      border-bottom: 1px solid var(--line);
    }

    .metrics-table th {
      background: rgba(11, 31, 26, 0.05);
      font-size: 8.2pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--ink);
    }

    .metrics-table tr:last-child td {
      border-bottom: none;
    }

    .checklist-group {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 12px 15px;
      margin-bottom: 10px;
    }

    .checklist-group h3 {
      margin: 0 0 6px 0;
      font-size: 10.6pt;
      color: var(--ink);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .check-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .check-list li {
      position: relative;
      padding-left: 20px;
      margin-bottom: 5px;
      font-size: 9.2pt;
      color: var(--ink);
    }

    .check-list li:last-child {
      margin-bottom: 0;
    }

    .check-list li::before {
      content: "";
      position: absolute;
      left: 0;
      top: 3px;
      width: 11px;
      height: 11px;
      border: 1.5px solid var(--moss);
      border-radius: 3px;
      background: var(--paper);
    }

    .check-list li span {
      color: var(--muted);
    }

    .page-foot {
      position: absolute;
      left: 18mm;
      right: 18mm;
      bottom: 10mm;
      display: flex;
      justify-content: space-between;
      font-size: 8pt;
      color: var(--muted);
      border-top: 1px solid var(--line);
      padding-top: 6px;
    }
  </style>
</head>
<body>

  <!-- PAGE 1: COVER & EXECUTIVE SUMMARY -->
  <section class="page page-cover">
    <div class="cover-top">
      <div class="cover-brand">
        <img src="${logoDataUri}" alt="Complete Energy Group" />
        <span class="cover-tag">Client Overview &amp; Launch Guide</span>
      </div>

      <div class="cover-hero">
        <h1>Website Architecture,<br />Quality &amp; <span>Launch Readiness</span></h1>
        <p class="cover-lead">
          A plain-English summary of how the new Complete Energy Group website is built for
          security, search visibility, speed, and mobile usability — followed by the exact items
          needed from your team to go live.
        </p>

        <div class="pillar-grid">
          <div class="pillar-card">
            <div class="kicker">01 &middot; Security</div>
            <h3>Hardened by design</h3>
            <p>Static HTML public pages with zero CMS attack surface, strict browser security headers, and multi-layer spam protection on enquiries.</p>
          </div>
          <div class="pillar-card">
            <div class="kicker">02 &middot; SEO</div>
            <h3>Built to rank &amp; migrate safely</h3>
            <p>Pre-rendered pages, structured data, 301/410 redirect protection, automated content guardrails, and a 95%+ Lighthouse SEO target.</p>
          </div>
          <div class="pillar-card">
            <div class="kicker">03 &middot; Speed</div>
            <h3>Instant static delivery</h3>
            <p>No database wait times, responsive AVIF/WebP images, self-hosted fonts, and a sub-2-second Largest Contentful Paint budget.</p>
          </div>
          <div class="pillar-card">
            <div class="kicker">04 &middot; Responsive</div>
            <h3>Seamless on every screen</h3>
            <p>Mobile-first layouts, interactive solar calculators, two-step quote flow, and 95%+ automated accessibility compliance.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="cover-summary">
      <h2>Why a static-first architecture?</h2>
      <p>
        Instead of running a heavy WordPress database for every visitor, the entire website is
        compiled in advance into clean, static HTML files hosted on Apache, paired with a
        dedicated, locked-down PHP API solely for quote enquiries. The result is faster page loads,
        stronger security, and lower ongoing maintenance.
      </p>
      <div class="stats-row">
        <div class="stat">
          <div class="num">87</div>
          <div class="lbl">Pre-rendered static pages ready for Apache</div>
        </div>
        <div class="stat">
          <div class="num">95%+</div>
          <div class="lbl">Enforced Lighthouse SEO &amp; Accessibility floor</div>
        </div>
        <div class="stat">
          <div class="num">&lt; 2.0s</div>
          <div class="lbl">Target Largest Contentful Paint budget</div>
        </div>
        <div class="stat">
          <div class="num">0</div>
          <div class="lbl">WordPress plugins or public DB endpoints</div>
        </div>
      </div>
    </div>
  </section>

  <!-- PAGE 2: SECURITY -->
  <section class="page">
    <div class="page-head">
      <span class="section-kicker">01 &middot; Security</span>
      <span class="doc-ref">Complete Energy Group &middot; ${date}</span>
    </div>
    <h1 class="page-title">How the website is secure</h1>
    <p class="page-intro">
      Security is built into both the public website and the enquiry pipeline, removing the most
      common attack vectors seen on traditional CMS websites while protecting customer data.
    </p>

    <div class="card-grid">
      <div class="card">
        <h3>No CMS or database on public pages <span class="badge">Core</span></h3>
        <p>Public pages are pre-built HTML files served directly by Apache, not generated by WordPress.</p>
        <ul>
          <li>Eliminates plugin vulnerabilities, theme exploits, and SQL injection on page loads.</li>
          <li>Legacy WordPress paths (<code>wp-admin</code>, <code>wp-login</code>, <code>xmlrpc.php</code>) are explicitly blocked in <code>.htaccess</code>.</li>
          <li>No admin login surface is exposed on the public website.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Strict browser &amp; server headers <span class="badge">HTTP</span></h3>
        <p>Every page ships with modern browser defences enforced automatically at build and server level.</p>
        <ul>
          <li><strong>Content-Security-Policy (CSP):</strong> Per-page SHA-256 script hashes allow only trusted scripts to run — no unsafe inline execution.</li>
          <li><strong>HTTPS &amp; HSTS:</strong> Forces encrypted HTTPS, removes <code>www</code> duplicates, and includes HSTS preload directives.</li>
          <li><strong>Clickjacking defence:</strong> <code>frame-ancestors</code> header prevents the site from being embedded inside malicious frames.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Multi-layer enquiry protection <span class="badge">Forms</span></h3>
        <p>The quote form filters out bots, fake numbers, and spam before anything reaches your sales team.</p>
        <ul>
          <li>Short-lived signed form tokens, strict same-origin checks, honeypot field, and minimum time-on-page check.</li>
          <li>Cloudflare Turnstile bot verification in production.</li>
          <li>Australian phone format check, suburb/postcode/state matching, disposable email blocking, and MX record scoring.</li>
          <li>IP &amp; phone rate limiting, 30-day duplicate suppression, and SMS OTP confirmation for mobile leads.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Privacy &amp; data hygiene <span class="badge">Compliance</span></h3>
        <p>Customer information is minimised, protected at rest, and never exposed to scrapers.</p>
        <ul>
          <li><strong>Secrets outside web root:</strong> Database credentials, Turnstile keys, and signing secrets live in <code>ceg-private/config.php</code> outside public folders.</li>
          <li><strong>Fail-safe production mode:</strong> Without the private config, the enquiry API safely returns 503 rather than running with default keys.</li>
          <li><strong>Hashed IPs &amp; auto-purge:</strong> Raw visitor IP addresses are never stored, no email address is exposed in HTML for scrapers, and old records auto-purge after 24 months.</li>
        </ul>
      </div>
    </div>

    <div class="callout">
      <div class="callout-title">Business impact</div>
      <p>
        Your team receives only verified, genuine Australian enquiries, while your brand is protected
        against website defacement, ransomware plugins, and spam floods — without needing weekly
        WordPress security patches.
      </p>
    </div>

    <div class="page-foot">
      <span>Complete Energy Group — Website Overview</span>
      <span>Page 2 of 6</span>
    </div>
  </section>

  <!-- PAGE 3: SEO -->
  <section class="page">
    <div class="page-head">
      <span class="section-kicker">02 &middot; Search Engine Optimisation</span>
      <span class="doc-ref">Complete Energy Group &middot; ${date}</span>
    </div>
    <h1 class="page-title">How the website is SEO-friendly</h1>
    <p class="page-intro">
      Every page is engineered for Google, Bing, and modern AI search engines — while protecting
      existing rankings during the transition from the previous site.
    </p>

    <div class="card-grid">
      <div class="card">
        <h3>Pre-rendered HTML &amp; clean URLs <span class="badge">Crawlability</span></h3>
        <p>Search engines receive complete, indexable HTML on the very first byte without waiting for JavaScript.</p>
        <ul>
          <li>83+ dedicated content pages covering residential solar, commercial energy, batteries, inverters, panels, EV charging, rebates, and Australian locations.</li>
          <li>Consistent canonical trailing-slash URLs prevent duplicate-content penalties.</li>
          <li>Automated <code>sitemap.xml</code>, <code>robots.txt</code>, and <code>llms.txt</code> (for AI search discovery) generated at build time.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Rich structured data (JSON-LD) <span class="badge">Schema</span></h3>
        <p>Machine-readable metadata helps search engines display richer, more trustworthy results.</p>
        <ul>
          <li><strong>Organization &amp; Location schema:</strong> Links brand identity, phone, ABN, and office locations (upgrading to <code>Electrician</code> schema for confirmed staffed offices).</li>
          <li><strong>Page-specific schema:</strong> Breadcrumbs, FAQs, Product/Equipment pages, and Guides are all marked up cleanly.</li>
          <li><strong>Open Graph:</strong> Custom social preview images are generated automatically for every page.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Safe legacy URL migration <span class="badge">Rankings</span></h3>
        <p>Switching platforms can hurt rankings if old URLs break. This site prevents that.</p>
        <ul>
          <li><strong>301 permanent redirects:</strong> Real legacy product and service URLs redirect cleanly to their new homes via <code>.htaccess</code>.</li>
          <li><strong>410 Gone responses:</strong> Old WordPress theme filler pages return 410 so Google drops junk URLs quickly instead of wasting crawl budget.</li>
          <li><strong>IndexNow ready:</strong> A built-in script notifies Bing and participating search engines immediately after launch.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Automated SEO &amp; quality guardrails <span class="badge">CI</span></h3>
        <p>Content quality is checked automatically on every build — broken metadata cannot slip through.</p>
        <ul>
          <li>Build-time validation enforces title and meta description length limits and required review dates.</li>
          <li>Blocks placeholder text and unverified marketing claims automatically.</li>
          <li>Lighthouse CI enforces a minimum <strong>95% SEO score</strong> across key page templates.</li>
        </ul>
      </div>
    </div>

    <div class="callout">
      <div class="callout-title">Australian local &amp; rebate relevance</div>
      <p>
        State and city pages are written specifically for Australian electricity distributors (Ausgrid,
        Endeavour, Energex, Western Power, SA Power Networks, CitiPower, TasNetworks, Evoenergy) and
        current federal/state incentive rules — avoiding generic, thin SEO copy.
      </p>
    </div>

    <div class="page-foot">
      <span>Complete Energy Group — Website Overview</span>
      <span>Page 3 of 6</span>
    </div>
  </section>

  <!-- PAGE 4: SPEED & PERFORMANCE -->
  <section class="page">
    <div class="page-head">
      <span class="section-kicker">03 &middot; Speed &amp; Performance</span>
      <span class="doc-ref">Complete Energy Group &middot; ${date}</span>
    </div>
    <h1 class="page-title">How the website is fast</h1>
    <p class="page-intro">
      Fast websites convert more visitors and rank higher in Google's Core Web Vitals. Every layer
      of this site is tuned to minimise download size and eliminate server wait times.
    </p>

    <table class="metrics-table">
      <thead>
        <tr>
          <th>Performance metric</th>
          <th>Enforced target</th>
          <th>What it means for visitors</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Lighthouse Performance</strong></td>
          <td>&ge; 90 / 100</td>
          <td>Top-tier overall loading speed on both desktop and mobile networks.</td>
        </tr>
        <tr>
          <td><strong>Largest Contentful Paint (LCP)</strong></td>
          <td>&le; 2.0 seconds</td>
          <td>The main hero headline and imagery appear almost immediately.</td>
        </tr>
        <tr>
          <td><strong>Cumulative Layout Shift (CLS)</strong></td>
          <td>&le; 0.1</td>
          <td>Pages do not jump around while loading — buttons stay where you tap.</td>
        </tr>
        <tr>
          <td><strong>Time to Interactive (TTI)</strong></td>
          <td>&le; 3.5 seconds</td>
          <td>Calculators, menus, and quote forms respond promptly to user input.</td>
        </tr>
      </tbody>
    </table>

    <div class="card-grid">
      <div class="card">
        <h3>Zero server rendering delay <span class="badge">Static</span></h3>
        <p>Because every page is pre-compiled into HTML, Apache serves files straight from disk or cache.</p>
        <ul>
          <li>No PHP or database queries run when a visitor browses the site.</li>
          <li>Handles traffic spikes from ad campaigns effortlessly without slowing down.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Next-gen responsive images <span class="badge">AVIF / WebP</span></h3>
        <p>The built-in image pipeline automatically optimises every photo before deployment.</p>
        <ul>
          <li>Generates modern <strong>AVIF</strong> and <strong>WebP</strong> formats at 640px (mobile) and 1280px (desktop) widths.</li>
          <li>Browsers download only the smallest format and size they need, with lazy loading for below-the-fold imagery.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Lean assets &amp; self-hosted fonts <span class="badge">Lightweight</span></h3>
        <p>No bloated page builders, third-party widget scripts, or slow external font chains.</p>
        <ul>
          <li>Fonts are self-hosted and preloaded to prevent text flicker.</li>
          <li>Analytics loads only with consent and never blocks initial rendering.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Continuous speed checks <span class="badge">Verified</span></h3>
        <p>Performance budgets are codified in <code>lighthouserc.cjs</code> rather than left to guesswork.</p>
        <ul>
          <li>Home, Solar, Quote, and Guide templates are audited automatically before release.</li>
          <li>Any regression in image weight or layout shift is caught before deployment.</li>
        </ul>
      </div>
    </div>

    <div class="page-foot">
      <span>Complete Energy Group — Website Overview</span>
      <span>Page 4 of 6</span>
    </div>
  </section>

  <!-- PAGE 5: RESPONSIVE & ACCESSIBLE -->
  <section class="page">
    <div class="page-head">
      <span class="section-kicker">04 &middot; Responsive Design &amp; Accessibility</span>
      <span class="doc-ref">Complete Energy Group &middot; ${date}</span>
    </div>
    <h1 class="page-title">How the website is responsive</h1>
    <p class="page-intro">
      Most residential solar enquiries start on a phone, while commercial buyers often review
      technical details on desktop. The layout adapts cleanly to every viewport and assistive tool.
    </p>

    <div class="card-grid">
      <div class="card">
        <h3>Mobile-first fluid layouts <span class="badge">All Devices</span></h3>
        <p>Every section, grid, and typography scale is designed for phones first and expanded for tablets and wide monitors.</p>
        <ul>
          <li>Tested across mobile (390px) and desktop (1440px+) viewports.</li>
          <li>Touch-friendly buttons, sliders, and collapsible navigation drawer on smaller screens.</li>
          <li>No horizontal scrolling or cramped tables on mobile devices.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Interactive tools that work on touch <span class="badge">UX</span></h3>
        <p>Key conversion features are tailored for quick, frustration-free use on a smartphone.</p>
        <ul>
          <li><strong>Two-step quote form:</strong> Splits Contact and Property details into manageable steps with mobile-friendly numeric and telephone keypads.</li>
          <li><strong>Solar &amp; battery calculators:</strong> Responsive sliders and state selectors with live feedback.</li>
          <li><strong>Interactive Australian office map:</strong> Crisp vector SVG that scales sharply on any retina screen.</li>
        </ul>
      </div>

      <div class="card">
        <h3>Accessibility built in (95%+ floor) <span class="badge">WCAG</span></h3>
        <p>Accessible websites serve every customer well and reduce legal/compliance risk.</p>
        <ul>
          <li>Lighthouse CI enforces a minimum <strong>95% Accessibility score</strong>, alongside automated axe-core checks in Playwright tests.</li>
          <li>Semantic HTML landmarks, descriptive image alt text, and skip-to-content navigation.</li>
          <li>Full keyboard navigation and ARIA labels on menus, FAQs, and form validation messages.</li>
        </ul>
      </div>

      <div class="card">
        <h3>High-contrast, legible typography <span class="badge">Brand</span></h3>
        <p>The visual system balances executive polish with effortless readability in bright outdoor light.</p>
        <ul>
          <li>High-contrast deep green (<code>#0B1F1A</code>) and warm paper (<code>#F6F4EE</code>) palette with clear amber call-to-action buttons.</li>
          <li>Respects user motion preferences (reduced motion support) for comfortable browsing.</li>
        </ul>
      </div>
    </div>

    <div class="callout">
      <div class="callout-title">Consistent experience from ad click to enquiry</div>
      <p>
        Whether a homeowner taps a mobile search result or a facilities manager downloads a
        commercial solar guide at their desk, the site loads cleanly, reads clearly, and makes
        requesting a design effortless.
      </p>
    </div>

    <div class="page-foot">
      <span>Complete Energy Group — Website Overview</span>
      <span>Page 5 of 6</span>
    </div>
  </section>

  <!-- PAGE 6: PRE-LAUNCH REQUIREMENTS CHECKLIST -->
  <section class="page">
    <div class="page-head">
      <span class="section-kicker">05 &middot; Pre-Launch Checklist</span>
      <span class="doc-ref">Complete Energy Group &middot; ${date}</span>
    </div>
    <h1 class="page-title">What we need from you to launch</h1>
    <p class="page-intro">
      The website code and structure are complete. Before going live, please provide the real
      Complete Energy Group details below so our automated pre-launch check passes cleanly.
    </p>

    <div class="checklist-group">
      <h3>1. Contact details &amp; office addresses <span class="badge amber">Required</span></h3>
      <ul class="check-list">
        <li><strong>Official phone number &amp; hours:</strong> <span>Replace the temporary legacy number (<code>1300 339 596</code>) with Complete Energy Group's own phone number and answering hours.</span></li>
        <li><strong>Business email address:</strong> <span>An inbox on <code>@completeenergygroup.com.au</code> for receiving enquiry notifications (no third-party domain).</span></li>
        <li><strong>Real office addresses:</strong> <span>Confirm the exact street addresses to publish, and indicate which offices are staffed for walk-in visits vs. appointment-only.</span></li>
      </ul>
    </div>

    <div class="checklist-group">
      <h3>2. Verification numbers &amp; credentials <span class="badge amber">Required</span></h3>
      <ul class="check-list">
        <li><strong>ABN (11 digits):</strong> <span>Verified on ABN Lookup (<code>abr.business.gov.au</code>) under Complete Energy Group's legal entity.</span></li>
        <li><strong>Clean Energy Council (CEC) accreditation:</strong> <span>Official accreditation number(s) for the Accreditations page and structured data.</span></li>
        <li><strong>State electrical contractor licences:</strong> <span>Licence number for each state where Complete Energy Group performs installations.</span></li>
      </ul>
    </div>

    <div class="checklist-group">
      <h3>3. Real photography &amp; brand assets <span class="badge">Recommended</span></h3>
      <ul class="check-list">
        <li><strong>Installation &amp; team photos:</strong> <span>High-resolution original photos (residential, commercial, batteries, inverters, EV chargers, team) to replace the 17 illustrative placeholder images.</span></li>
        <li><strong>Vector logo (SVG):</strong> <span>Optional original vector artwork for sharpest rendering across all icon sizes.</span></li>
      </ul>
    </div>

    <div class="checklist-group">
      <h3>4. Case studies &amp; customer reviews <span class="badge">Optional at launch</span></h3>
      <ul class="check-list">
        <li><strong>Attributable reviews:</strong> <span>Verified Google Business Profile link or written customer quotes with permission to show first name, suburb, and system size.</span></li>
        <li><strong>Project case studies:</strong> <span>Real completed jobs with suburb, system size (kW), commissioning date, and measured generation data.</span></li>
      </ul>
    </div>

    <div class="checklist-group">
      <h3>5. Hosting, DNS &amp; integrations <span class="badge amber">Required for go-live</span></h3>
      <ul class="check-list">
        <li><strong>Production server config:</strong> <span>MySQL database credentials, Cloudflare Turnstile site/secret keys, and SMS OTP provider credentials for <code>ceg-private/config.php</code>.</span></li>
        <li><strong>Domain &amp; email security DNS:</strong> <span>SPF, DKIM, DMARC, and CAA records configured on <code>completeenergygroup.com.au</code>.</span></li>
        <li><strong>Search verification keys:</strong> <span>Google Search Console, Bing Webmaster Tools, and IndexNow verification tokens.</span></li>
      </ul>
    </div>

    <div class="callout">
      <div class="callout-title">Built-in launch gate</div>
      <p>
        All contact details and credentials live in a single configuration file (<code>content/site.json</code>),
        and an automated <code>npm run launch:check</code> verification script confirms that no legacy
        details, missing licences, or placeholder settings remain before the site is deployed.
      </p>
    </div>

    <div class="page-foot">
      <span>Complete Energy Group — Website Overview</span>
      <span>Page 6 of 6</span>
    </div>
  </section>

</body>
</html>`;
}

async function main(): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  const logoBase64 = readFileSync(logoPath).toString("base64");
  const logoDataUri = `data:image/png;base64,${logoBase64}`;
  const date = new Date().toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });

  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    await page.setContent(buildHtml(logoDataUri, date), { waitUntil: "load" });
    await page.pdf({
      path: outFile,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });
  } finally {
    await browser.close();
  }

  const sizeKb = (statSync(outFile).size / 1024).toFixed(1);
  console.log(`wrote ${outFile} (${sizeKb} KB)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
