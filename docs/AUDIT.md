# Audit of completeenergygroup.com.au

Crawled 6 December 2026. Search Console was not available from this environment. Export Performance → Search results and the Pages report before launch, and treat those queries as the list to protect. The clusters below are the queries the old templates were aimed at.

## Platform

WordPress, Elementor, Renuma theme, Rank Math. `lang` and Open Graph locale were `en-US`. The contact mailbox on the contact page was `info@solargalaxy.com.au`, a different domain from the site. Testimonials included lorem ipsum. Three blog posts, the `/team/` profiles, `/project/` items and several `/service/` URLs were theme filler.

## Real inventory

Home, about, residential and commercial, contact, and flat product URLs for panels (Jinko, LONGi, Trina, JA Solar, Sharp, Suntech), inverters (Sungrow, GoodWe, Fronius, Enphase, SAJ), batteries (Powerwall 2 and 3, BYD, Sungrow, Growatt, LG RESU, Alpha ESS) and system sizes (6.6, 10, 13.3, 25, 30, 50 kW). Services worth keeping: brokerage, STC trading, modelling, engineering, project management, maintenance, storage and EV charging. Published phone `1300 339 596`. Published addresses in Sydney, Ingleburn, Melbourne, Brisbane, Perth and Adelaide.

## Claims not carried forward

"Top 10 solar companies", "100% satisfaction", "685+ projects" and "20 years" were on the old pages without a public register. They are not repeated. Accreditation numbers, the ABN and which offices are staffed were not on the pages in a verifiable form. `content/site.json` leaves those fields empty until the documents are supplied.

## Logo

Original files are `public/brand/logo-black.png` and `public/brand/logo-white.png`, taken from the live site. A vector source file was not published. The build crops the mark for icons. Dominant greens are about `#448172` and `#4fa05a`. Elementor defaults (`#6EC1E4`, `#61CE70`) were theme tokens, not the logo.

## Redirects

`content/redirects.json` is the only map. Real product and service URLs 301 to the new information architecture. Theme filler returns 410. WordPress admin, login and `xmlrpc.php` are forbidden in `.htaccess`.

## Keyword clusters to protect

- Solar cost and size: 6.6 kW, 10 kW, 13.3 kW, commercial 25/30/50 kW, "solar panels" plus a city.
- Batteries: Tesla Powerwall 3, Powerwall 2 comparison, BYD, Sungrow, Growatt, LG RESU, Alpha ESS.
- Inverters and modules: brand pages plus Sungrow vs Fronius and Jinko vs LONGi.
- Rebates: STCs and one page per state, with official sources and no frozen dollar amount.
- Local: the six published cities, with distributor and irradiance that differ per page.
- Business: brokerage, STC trading, modelling, engineering, maintenance.

Confirm this list against the Search Console export before spending the first quarter's content budget.
