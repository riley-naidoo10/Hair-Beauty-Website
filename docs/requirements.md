# Requirements and source review

## Sources and precedence

Reviewed the complete 10-page confidential `references/SOW_Website.pdf` using extracted text and rendered pages. Reviewed the user's complete master specification. The SOW takes precedence for scope; the master specification defines implementation constraints and the permitted treatment of unavailable credentials/content. The public reference `https://aihbf.com/` is visual inspiration only and provides no authorised client content.

Only supplied project source was the SOW. The initial `assets/` directory contained no assets. No approved client logo, corporate identity, photography, contacts, event programme, domain, account credentials or screenshots were supplied.

## Identity and confidential material

The SOW identifies Entity Solutions as supplier and Armugam Holdings Digital Marketing as service provider. Neither is established as the African hair/beauty event client. The commercial contact on SOW page 2 is confidential supplier information, not public event contact information. The client corporate identity is explicitly to be made available later (page 5). Use a centrally replaceable, clearly provisional identity and original editorial positioning. Do not export the SOW, extraction or screenshots into `public/`.

## Scope matrix

| Requirement | Source | Implementation / release gate |
| --- | --- | --- |
| Discovery, sitemap, requirements, implementation methodology | SOW 2.1 | Internal requirements and implementation plan; stakeholder consultation pending |
| Creative direction, responsive design, colour/type/image system, navigable prototype | SOW 2.2 | Implemented public review site acts as high fidelity prototype; client design approval pending |
| Home, About Us, Awards, Workshops, Showcasing, Networking, Competition, Gallery, Contact | SOW 2.4; master 9 | Nine interconnected static pages plus draft Privacy |
| Home / About Us / Features / Competition / Gallery / Contact navigation | Master 9 | Features dropdown contains the four dedicated feature pages |
| CMS, content management, administration interface | SOW 2.3-2.4 | Structured content and integration architecture now; secure authenticated CMS remains outstanding without an approved service/credentials |
| Contact and enquiry mechanisms | SOW 2.3; master 19 | Accessible form, validation, clear disconnected state; approved delivery endpoint and public contacts pending |
| Social media | SOW 2.3 | Integration points; no fabricated profile links |
| Search where required | SOW 2.3 | No general search requirement established; meaningful gallery filters included |
| Foundational SEO, sitemap, alt text, indexing, image performance | SOW 2.6; master 26-27 | Page metadata, social metadata, favicon, staging robots/noindex, domain-dependent canonical/sitemap generation workflow |
| Google Analytics and Search Console | SOW 2.6 | Pending account access, approved domain, privacy/consent decisions; no tracking added |
| Functional, UI, responsive, browser, performance, security, integration, spelling testing | SOW 2.8 | Actual available checks and visual inspections recorded in QA report |
| UAT sign-off and production-ready site | SOW 2.8 | Checklist supplied; client participation and production dependencies outstanding |
| Hosting, deployment, DNS, production tests, monitoring, handover | SOW 2.9 | Deployment preparation only; no live changes authorised by master specification |
| Training, support, updates, backups, uptime monitoring | SOW 2.10 | Maintenance plan and handover documentation; actual training and ongoing operations require human participation/service arrangements |

## Page content requirements

- **Home:** cinematic hero with primary/secondary calls to action; editorial introduction; four distinct feature links; upcoming event announcement; competition and gallery previews; sponsor/exhibitor/professional participation; final engagement invitation.
- **About:** provisional introduction, purpose, history status, vision, mission, values, industry/cultural/educational aims and participation invitation. No invented founding or leadership story.
- **Awards:** introduction and reusable categories, eligibility/nomination, ceremony, nominees, winners and imagery structures. No unapproved categories, judging criteria or winners.
- **Workshops:** workshops, masterclasses, educators, product demonstrations, exhibitors and launches; reusable sessions/speakers; schedule status; enquiries instead of fake registration.
- **Showcase:** hair, beauty/makeup, runway, artists, editorial imagery and exhibition/creative participation, without claiming that concept images depict actual events.
- **Networking:** event/speaker/panel/collaboration/business structures and honest status when nothing is confirmed.
- **Competition:** categories, eligibility/rules, entry, nominees, winners, FAQ and enquiries; filter only when useful; no payments, voting, uploads or fake entry confirmation.
- **Gallery:** category filters, responsive imagery, captions, lazy loading, keyboard/touch lightbox, next/previous, Escape, modal focus and focus restoration. Video only when approved media exists.
- **Contact:** name, email, optional phone/organisation, enquiry category, message and privacy acknowledgement; approved contact channels when supplied; validation and truthful delivery state.
- **Privacy:** clearly draft, client and POPIA review required, accurate account of present processing and future delivery requirements.

## Cross-cutting acceptance criteria

Use HTML/CSS/vanilla JavaScript without runtime dependencies or compilation. Keep structured reusable content for brand, events, awards/categories, nominees/winners, sessions/speakers, competition and gallery. Maintain readable static fallback content where practical. Use British/South African English. Do not invent facts or use private supplier details. Use licensed local or clearly documented generated/temporary imagery with asset register. Responsive target widths: 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 pixels. Target WCAG 2.2 AA, semantic landmarks, consistent headings, skip link, keyboard/touch navigation, visible focus, sufficient contrast, reduced motion and no overflow. Keep animations restrained and optional.

Prepare deployment headers and backend safeguards. Do not add secrets, insecure authentication, unnecessary tracking, untrusted HTML injection or browser personal-data storage. Target Lighthouse 90+ accessibility/best-practices/SEO where measurable; report actual results and limits.

## Scope reconciliation

No conflict exists in the requested page architecture. The SOW anticipates a CMS/framework, while the master specification mandates static public HTML/CSS/vanilla JavaScript and explicitly permits deferred CMS integration when credentials are unavailable. This review delivery therefore cannot claim an operational CMS or administration interface. The SOW anticipates live deployment, UAT sign-off and training; the master explicitly prohibits unauthorised publishing/DNS changes and fabricated approvals. Those are documented release gates, not completed work. Professional photography, recurring hosting/domain fees, premium software/plugins, paid marketing, advanced integrations and mobile applications are excluded unless separately agreed.

## Definition of review readiness

All pages and feasible interactions completed; responsive/functional checks actually run; confidential materials excluded; missing content and services documented; handover and UAT checklist available. Review readiness does not equal production approval, legal approval, functioning CMS, delivered enquiries, live deployment or administrator training.
