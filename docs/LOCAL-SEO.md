# Local SEO and citations

Do this after `npm run launch:check` passes and a person confirms which offices in `content/site.json` are staffed. A Google Business Profile should exist only for a location customers can actually visit or that is a genuine service-area business. Virtual offices and serviced floors are a policy risk. The site schema uses `Place` until `staffed` is set to true on that city in `content/locations.json`, at which point it switches to `Electrician`.

## NAP

Use one spelling everywhere:

- Complete Energy Group
- `phoneDisplay` in `content/site.json`
- The `addressLines` of each office in `content/site.json`

## Profiles to open or correct

Google Business Profile (staffed locations only), Apple Business Connect, Bing Places, True Local, Yellow Pages, Hotfrog, Localsearch, ProductReview, and the Clean Energy Council installer directory once an accreditation number is on file. Manufacturer directories (Tesla, Sungrow, Fronius and others) only where the company is actually listed by that manufacturer.

## Reviews

Ask after commissioning, not before. Link to the Google profile for that location. Publish a review on `/reviews/` only when the customer agrees to be identified or the third-party listing is the source. Do not add `aggregateRating` until that is true. The schema builder has no rating block.

## Measurement

Search Console and Bing Webmaster Tools: verify using the tokens in `content/site.json` (`googleSiteVerification`, `bingSiteVerification`). GA4 loads only after consent, and only if `NEXT_PUBLIC_GA_ID` is set at build time. Events already instrumented: `phone_click` and `generate_lead`. Import qualified leads back into ads as offline conversions if ads are running. A monthly note should cover indexed pages, the queries from the audit clusters, and calls plus verified form leads.
