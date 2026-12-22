# Launch

## Staging

Build with `npm run build`. Upload `out/` to a staging host. Add `noindex` by setting every page's `noindex` is not required if the staging host is password protected. Prefer HTTP basic auth. Do not point the production domain at staging.

## Before the cutover

- `npm run build && npm run launch:check` passes. It fails while `content/site.json` still carries Solar Galaxy's phone number or office addresses, while the ABN, Clean Energy Council number or licences are empty, or while the private config is missing or not set to production.
- Private `ceg-private/config.php`, MySQL schema, Turnstile keys, SMS provider, SPF, DKIM and DMARC.
- Search Console export compared with `docs/AUDIT.md`.
- `content/redirects.json` still matches the live URL list. Re-crawl the old site the week of launch.
- ABN, licences and staffed flags filled in, or deliberately left blank.
- Real photography dropped in `content/media/source` with alts in `content/media/alts.json`, then `npm run images`.

## Cutover

Deploy `out/` to the Apache document root. The generated `.htaccess` forces HTTPS, removes `www`, adds trailing slashes, 301s old URLs, 410s filler, and sets security headers. Per-page Content-Security-Policy meta tags carry script hashes so inline Next.js and JSON-LD boot without `unsafe-inline`. `frame-ancestors` stays on the HTTP header.

Confirm `https://completeenergygroup.com.au/sitemap.xml`, a sample 301, a 410, and a refused lead (disposable email). Submit the sitemap in Search Console and Bing. Run `INDEXNOW_KEY=... npm run indexnow` after the key file is hosted at `/{key}.txt`.

## Rollback

Keep the previous document root for seven days. If rankings or forms break, point the docroot back. Do not delete the 301 map.
