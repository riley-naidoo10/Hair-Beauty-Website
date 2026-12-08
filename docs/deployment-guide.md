# Deployment and release guide

## Current state

This is the round-3 **AHABA — Afrika Hair and Beauty Awards** client-media review build. It uses the supplied logo and curated client photos. Settings use `https://ahabawards.com` and retain `indexable: false`. Web3Forms multipart submission is configured with the client-provided public access key and optional image support; no actual enquiry or inbox verification has been performed. No hosting/DNS changes, domain purchase, production deployment, CMS credentials or analytics account has been configured by this work. Deploy only `public/`; the intended review archive is `output/ahaba-awards-review.zip`. Never deploy `references/`, `docs/`, `assets/client-originals/`, `assets/generated/`, `scripts/`, `tmp/`, test output, version-control internals or account credentials.

## Hosting requirements

Any static host that serves HTML, CSS, JavaScript, WebP, SVG and WOFF2 over HTTPS is suitable. No Node/Python server, framework, database or build command is required in production. Preserve `.html` routes and relative asset paths. Redirect HTTP to HTTPS and choose one canonical hostname. Enable host-level custom response headers; `public/_headers` is a template for hosts supporting that format. The optional project preview helper applies these headers locally; Python's basic `http.server` does not. Translate headers into the selected host's configuration and verify actual production responses.

Preview locally from the project root:

```powershell
python scripts/preview.py --port 4173
```

Open `http://127.0.0.1:4173/`. The basic alternative is `python -m http.server 4173 --bind 127.0.0.1 --directory public`. Do not expose the project root with a general file server. Stop the server with Ctrl+C.

## Production gates

1. The brand/domain and use of supplied client images/logo are confirmed. Obtain final design, copy, captions and programme approval; resolve the content/asset registers and add verified public contacts/social destinations. Keep unknown names, awards, event dates and history unpublished rather than inferring them from photographs.
2. Obtain client approval of the draft privacy policy, including the responsible organisation, lawful purposes, processors, retention, rights/contact and applicable POPIA requirements.
3. Verify Web3Forms service acceptance, text-only and image delivery, recipient inbox routing, account attachment entitlement and failure handling. The user confirms attachments are enabled; offline checks do not prove live entitlement or delivery. Complete secure CMS/admin integration if required for launch; no operational CMS exists yet. See `cms-integration.md`.
4. Obtain domain/hosting authority and client UAT/design sign-off. Agree rollback and release ownership. No part of this guide authorises live deployment or DNS changes.

## Domain, SEO and indexing

The configured intended origin is `https://ahabawards.com`, confirmed by the user. During authorised deployment, verify the final canonical hostname and HTTPS routing; update `seo.productionOrigin` only if that approved origin changes. Set `seo.indexable` to `true` only for an approved public release. Run:

```powershell
python scripts/generate-pages.py
```

Review the generated canonical URLs, metadata, social image URLs, `robots.txt` and `sitemap.xml`. Canonicals/social image URLs and the sitemap now use `https://ahabawards.com`; this describes the intended public origin, not a completed deployment. The sitemap includes the nine core pages and omits the draft Privacy page. Pages/robots remain protected from indexing because `indexable` is false. The generator creates sitemap URLs when an origin is provided; the indexable setting controls robots and page directives.

Remove the staging `X-Robots-Tag: noindex, nofollow` line from `_headers` for the approved production release. Regeneration does not remove that header. Keep noindex for all review/staging hosts and use host access control where available. Robots directives are not access control. Confirm no conflicting host headers or robots directives survive at the production URL. Decide whether the final approved Privacy page should be included in the sitemap; the current generator omits the draft privacy page.

DNS changes must follow the selected host's exact verified records. Preserve unrelated email records. Record current DNS first, set the chosen host's requested records, wait for verified routing and issue/verify the TLS certificate. Do not redirect to a hostname before its HTTPS endpoint is ready.

## Enquiries, CMS and CSP

`forms.js` validates fields, consent and an optional single JPEG/PNG/WebP of at most 5,000,000 bytes, then sends a multipart POST to `https://api.web3forms.com/submit`. It checks file extension, MIME type and header signature, disables repeat sends while pending and uses a 30-second request timeout. A success message requires both an HTTP success response and JSON `success === true`. Uncertain/network/timeout responses avoid claiming delivery and keep details available rather than automatically retrying. There are no autoresponders configured by this code. Phone, organisation and image remain optional.

The current CSP allows only the exact `https://api.web3forms.com` service in `connect-src` and `form-action` in addition to same-origin connection needs. Preserve that narrow allowlist. The native submit control starts disabled and is enabled by JavaScript so file/consent checks run before submission; without JavaScript the form explains how to enable validation. Offline/mocked checks do not verify Web3Forms availability, spam handling, account settings or recipient inbox routing. `_headers` remains a host configuration template until production responses are verified.

The Web3Forms access key is intentionally public routing configuration, as described in the [official FAQ](https://docs.web3forms.com/getting-started/faq). Keep Web3Forms account credentials, CMS management tokens and webhook secrets private in protected account/host storage. An authenticated CMS is a separate service with editor/publisher roles, safe export and verified persistence. The enquiry attachment is not a competition-entry service.

The draft privacy page now describes Web3Forms and optional image processing. The vendor FAQ identifies US-East servers; its current [privacy policy](https://web3forms.com/privacy) describes broader subprocessors and submission retention. Confirm actual account arrangements, retention, recipient access and appropriate international processing requirements before approving the notice. The draft does not establish legal compliance.

## Analytics and Search Console

No tracking is loaded. `analyticsId` is a placeholder, not a working integration. Obtain account access and an approved measurement/privacy plan before implementing analytics. Add only the required script and network origins to CSP, update the privacy/consent experience if needed and verify actual events without sending personal form data. Verify Search Console ownership using the account/domain owner's approved method, then submit the generated production sitemap. Do not claim configuration merely because a setting exists.

## Release and rollback

- Back up the approved source, public output, CMS export/media and host configuration; keep secrets separate.
- Review QA results and complete client UAT. Record authorised release/version and the person responsible for rollback.
- Upload the approved `public/` output to the chosen static host. Use an atomic/versioned release where supported.
- Verify all ten pages, navigation, imagery/fonts, enquiry delivery, HTTPS, security headers, redirects, sitemap, robots and canonical tags at the actual public URL.
- Verify no confidential document or directory listing is exposed; request a known private reference path and expect a non-public response.
- Confirm production status and monitoring with the client. Roll back to the prior complete release if a material defect appears; restore indexing and service configuration consistently with that version.

Actual production testing, DNS changes, delivery verification, monitoring activation and client handover require authorised human/account access and have not been performed.
