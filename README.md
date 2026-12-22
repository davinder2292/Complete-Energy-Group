# Complete Energy Group

Static Next.js site for Apache, with a PHP enquiry API. Pages are pre-rendered HTML. Content lives in `content/` and is rejected at build time if titles, descriptions, review dates or redirects are off.

```bash
npm install
npm test
npm run php:smoke
npm run dev
npm run build
```

`npm run build` writes `out/`. Upload that directory. Copy `php/config.example.php` to `ceg-private/config.php` outside the web root and import `php/sql/schema.sql`. See `docs/LAUNCH.md`, `docs/SECURITY.md`, `docs/LOCAL-SEO.md` and `docs/90-DAY.md`.

Local form testing uses PHP's built-in server after a build, because Next does not execute PHP:

```bash
php -S 127.0.0.1:8088 -t out
```

Set the dev origin in the private config if you are not using the built-in server's local allowance. Production without that private file does not accept leads.

Calculators are labelled planning tools. The site does not publish rebate dollar amounts, star ratings, or accreditation numbers that are not in `content/site.json`.
