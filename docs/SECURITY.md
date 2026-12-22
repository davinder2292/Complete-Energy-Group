# DNS, email and hosting security

Put the live PHP config outside the web root at `ceg-private/config.php`, copied from `php/config.example.php`. Set `app_env` to `production`, a long `lead_secret`, the Turnstile secret, the MySQL DSN, and `otp_required` true. Import `php/sql/schema.sql`. Point `notify_email` and `mail_from` at the same domain as the site.

## Records to publish

Replace `completeenergygroup.com.au` with the canonical host if it ever changes. Use one domain for the site and for email. Retire the `solargalaxy.com.au` mailbox reference.

```
completeenergygroup.com.au.  CAA 0 issue "letsencrypt.org"
completeenergygroup.com.au.  CAA 0 iodef "mailto:security@completeenergygroup.com.au"
completeenergygroup.com.au.  TXT "v=spf1 include:_spf.example.net -all"
_dmarc.completeenergygroup.com.au. TXT "v=DMARC1; p=reject; rua=mailto:dmarc@completeenergygroup.com.au; adkim=s; aspf=s"
```

Add the host's DKIM selector as a TXT record and test it before setting DMARC to `p=reject`. Turn on DNSSEC at the registrar if it is offered. Submit the domain to the HSTS preload list only after every subdomain answers over HTTPS. The Apache header already sends the preload directive.

`/.well-known/security.txt` points at the contact page so no mailbox is scraped from the HTML.

## What the form refuses

Signed short-lived tokens, an origin check, a honeypot, a minimum time on page, Cloudflare Turnstile in production, Australian phone rules, suburb/postcode/state matching against the bundled Australia Post locality list, a disposable-domain list, an MX check that downgrades the score, rate limits, 30-day duplicate suppression, and SMS verification before a hot or warm lead is emailed. Raw IP addresses are not stored. A hash is. Unqualified file or database rows are removed by `php/bin/purge.php` after the retention window (default 24 months).

Production without a private config returns 503 rather than accepting leads with the example secret.
