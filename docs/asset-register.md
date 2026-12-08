# Client-provided AHABA asset update — 8 December 2026

This current client asset set supersedes the provisional wordmark and generated concept photography as the preferred imagery for the website. The earlier generation records below remain historical provenance; do not delete their originals.

The user supplied 74 event photographs and the official AHABA logo in public/assets/images/. The supplied logo explicitly expands AHABA as **Afrika Hair and Beauty Awards**. No identities, dates, venues, award categories or winner status were inferred from the photographs. Descriptions in the manifest are based on visible subjects only.

## Client source preservation and web derivatives

- All 75 supplied JPG originals are preserved at **assets/client-originals/** outside the public web root, including AHABA_LOGO.jpg, OD1.jpg, OD2.jpg and all Afrika Hair And Beauty Awards numbered images. Their combined original size is 1,058,621,266 bytes. No originals were deleted or overwritten.
- 72 photographs were curated into **public/data/client-media.json** with stable source-number identifiers, dimensions, descriptive alt text, captions, category and responsive variants.
- 144 WebP derivatives are available in public/assets/images/: client-NNN.webp and client-NNN-640.webp (OD1 uses client-od1). Full images are capped at 1600px on the long edge; small variants at 640px. Aspect ratios and photographic content are preserved. Full derivatives total 10,977,316 bytes; small variants total 2,580,552 bytes.
- EXIF orientation was applied before resizing. Metadata including EXIF was not copied into public derivatives. No retouching, cropping, AI alteration or subject changes were applied.
- Source photo 188 and OD2 depict alcohol product displays. They were omitted from the public curated manifest because a sponsor relationship has not been confirmed. Their originals remain preserved and their derivatives are retained in assets/client-uncurated/ for possible later review.
- Client provision establishes project provenance; the client should confirm photographer permissions, model/image releases and rights for production publication. Independent licensing verification was not performed.

## Official logo

**public/assets/images/ahaba-logo.webp** and **ahaba-logo.png** preserve the complete supplied 1600 × 676 image without cropping, recolouring, redesign or background removal. The WebP is lossless. Alternative text: “AHABA — Afrika Hair and Beauty Awards”.

Observed original logo colours: background **#F7F7F7**, ink **#060709**, ribbon gold approximately **#E1B73E** through **#F6E54F**. The mark uses expressive high-contrast fashion capitals with a gold ribbon and a bold, tracked sans-serif descriptor. Use the full asset on a light surface, with its aspect ratio intact and sufficient legibility; do not invert or recreate it.

## Selection and reproduction workflow

Contact sheets of all photographs are stored at docs/client-media-review/contact-sheet-1.jpg, contact-sheet-2.jpg and contact-sheet-3.jpg. Internal inventory: docs/client-media-review/inventory.json, including original file path, dimensions, bytes and curation status.

Strong art-direction candidates: client-271 (sculptural hair portrait), client-306 (creative hair and fashion), client-301 (floral couture), client-309 (landscape fashion presentation), client-338 (trophy group photograph). Do not infer identities, winners, dates or sponsor relationships from these images.

Reproduction: use scripts/prepare-client-media.py with the bundled Python/Pillow runtime. Run normally to regenerate derivatives and the manifest; --contact-sheets-only updates review sheets; --refresh-manifest-only reuses optimised files. Production serving requires none of these tools. The script reads assets/client-originals/ preferentially, falling back to public/assets/images/ only for a fresh import. Original files are never modified by the script.

## Asset checks performed

- PASS: all 72 curated manifest entries resolve to both responsive files (144 files checked).
- PASS: all 144 derivative dimensions match the manifest.
- PASS: all 144 derivatives contain no copied EXIF metadata.
- PASS: all 75 supplied original JPG files are outside the public web root; no source JPG remains there.
- PASS: all three contact sheets and the full official logo were visually reviewed.
- PASS: source 188 and OD2 are excluded from the public curated manifest.
- NOT PERFORMED: independent photography rights/release verification; client content approval; production deployment.

---

# Asset register

Round-2 update, 7 December 2026: the user confirmed the AHABA Awards brand and ahabawards.com domain and requested removal of all public AI-generated mentions. Public captions, alt text, lightbox data and metadata now use descriptive editorial wording; this internal provenance record and the original generation prompts remain retained. Illustrative imagery must not be described as actual events, nominees or participants. The first-round provisional identity notes below are historical; the current AHABA wordmark is original project artwork using the confirmed name, pending final design approval.

All editorial images below are generated concept imagery for initial client review. They do not document real events, participants, awards, speakers or exhibitions. Client approval is required before production use. Do not describe them as event photographs.

| Asset | Source and licensing status | Dimensions | Bytes | Status |
|---|---|---:|---:|---|
| public/assets/images/hero.webp | OpenAI built-in image_gen; original generated for this project; no third-party reference imagery used | 1536 × 1024 | 124722 | Client approval required |
| public/assets/images/hero-800.webp | Responsive resize of hero.webp | 800 × 533 | 23944 | Client approval required |
| public/assets/images/artistry.webp | OpenAI built-in image_gen; original generated for this project; no third-party reference imagery used | 1024 × 1536 | 118558 | Client approval required |
| public/assets/images/artistry-600.webp | Responsive resize of artistry.webp | 600 × 900 | 34072 | Client approval required |

Generation date: 2 December 2026. Built-in image_gen mode was used. Full PNG originals are preserved in assets/generated/hero.png and assets/generated/artistry.png outside the public web root. Pillow from the bundled Codex runtime performed only RGB conversion, WebP compression and resizing; no compositional edits were performed. No photography was copied from aihbf.com.

## Final prompt: hero

Use case: photorealistic-natural. Asset type: premium African hair and beauty editorial website hero concept, 1536x1024 landscape. Primary request: a striking editorial close portrait of an adult Black African woman with rich dark skin, sculptural natural afro hair arranged as an oversized circular halo. Elegant bare shoulders with minimal black couture clothing, refined bronze and copper makeup, authentic visible skin texture. Scene/backdrop: seamless near-black studio background. Composition: subject centered-right in the right two thirds, keep generous clean dark negative space on the left for website copy. Full head and halo comfortably framed, shoulders visible. Lighting/mood: directional soft warm editorial light with subtle golden rim, luxurious confident fashion magazine photography. Colour palette: near-black, rich dark brown, restrained copper. Constraints: one adult woman, realistic anatomy, no text, no logo, no watermark, no border, no split panels. This is illustrative concept photography, not a real event.

## Final prompt: artistry

Use case: photorealistic-natural. Asset type: portrait editorial concept photograph for African hair and beauty website, 1024x1536 portrait. Primary request: an adult Black African woman in profile and three-quarter pose with an elaborate sculptural braided updo, artfully woven tight cornrows and large elevated braid forms, rich dark skin with authentic skin texture. Understated elegant black couture and sculptural gold earrings. Scene/backdrop: warm ivory seamless studio background. Lighting/mood: warm directional soft professional studio lighting, considered luxury fashion magazine portrait. Composition: head and upper torso visible, hairstyle completely within frame with comfortable breathing room, poised calm expression, exquisite craft of braiding apparent. Constraints: one adult woman, realistic anatomy and braid structure, no text, logo, watermark, borders or panels. This is illustrative concept imagery, not a real event photograph.

## Local fonts and vector artwork

- Manrope variable WOFF2, regular; Playfair Display variable WOFF2, regular and italic. Downloaded from the official Google Fonts CSS service on 2 December 2026, stored in `public/assets/fonts/`. Both families use the SIL Open Font License; the original licence files are included beside the fonts as `manrope-OFL.txt` and `playfairdisplay-OFL.txt`. Sources: https://github.com/google/fonts/tree/main/ofl/manrope and https://github.com/google/fonts/tree/main/ofl/playfairdisplay. No external font request is made by the website.
- The provisional typographic monogram, favicon and select chevron are original project SVG/CSS artwork. Replace the monogram/favicon with approved client identity before launch. The wordmark and monogram letters can be changed in `public/data/site.json` and regenerated.
- The gallery uses three original concept images across six editorial crops. These are not six separate shoots, people, events or creative commissions. Approved event media and consent records remain outstanding.

## Review notes
## Additional concept asset: creative beauty

| Asset | Source and licensing status | Dimensions | Bytes | Status |
|---|---|---:|---:|---|
| public/assets/images/detail.webp | OpenAI built-in image_gen; original generated for this project; no third-party reference imagery used | 1024 × 1536 | 149426 | Client approval required |
| public/assets/images/detail-600.webp | Responsive resize of detail.webp | 600 × 900 | 38062 | Client approval required |

Full original preserved at assets/generated/detail.png. The generated portrait was visually inspected and depicts an adult model with short natural hair and copper/gold graphic makeup against a dark background. It is illustrative concept photography rather than event coverage. Optimisation uses the same RGB conversion and WebP compression process described above.

### Final prompt: detail

Use case: photorealistic-natural. Asset type: creative beauty editorial concept portrait for a premium African hair and beauty website, 1024x1536 portrait. Primary request: an adult dark-skinned Black African woman with very short natural hair, expressive copper and gold graphic eye makeup, a black sculptural couture neckline and shoulders, elegant strong portrait. Scene/backdrop: deep near-black seamless studio background. Style: original luxury beauty magazine photography, authentic rich dark skin texture, contemporary precise makeup artistry with intentional geometric copper and gold accents around the eyes, composed confident expression. Composition: three-quarter frontal portrait, full head and upper torso framed with comfortable breathing room. Lighting/mood: dramatic yet refined warm studio lighting, subtle edge light, deep shadows, face clearly visible. Constraints: one adult woman, realistic anatomy, no trophy, no award, no crown, no branding, no text, logo, watermark, border, or panels. This is illustrative editorial concept imagery, not a real event or real artist commission.

Both original outputs were visually inspected. The hero provides dark space to the left and a copper-lit natural afro portrait to the right. The artistry portrait shows a sculptural braided updo against warm ivory. Descriptive alternative text must describe the image without asserting a real identity, artist or event. Replace concept assets with client-approved event and creator photographs before publishing factual event coverage.



