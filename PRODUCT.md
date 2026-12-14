# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Independent tradespeople and small construction businesses (1 to 10 people) in French-speaking Belgium: tilers, painters, kitchen fitters, renovators, roofers, facade and garden/terrace contractors. They open the product on their phone, often on site or in the evening after work. Their job: turn a finished job into something that brings in new quote requests ("demandes de devis") without spending their evenings on it.

## Product Purpose
Révélo turns two job-site photos (before and after) into a vertical video for Instagram Reels, TikTok and Facebook in about three minutes, with camera moves, zooms on details the tradesperson points at, a before/after comparison and an end card with their name, phone and call to action. Success means the tradesperson publishes a video for every finished job and receives more quote requests from it.

## Positioning
Only the tradesperson's real photos: nothing is invented by AI, so prospects see exactly the work that was done. Built for construction trades, in French, ready in three minutes without knowing how to edit video. Generic editors (CapCut, Canva) and AI video tools can't truthfully claim all of that at once.

## Operating Context
Photos come from the tradesperson's phone camera. Videos are published from the phone to Instagram, TikTok and Facebook, where the tradesperson adds a trending sound. The current prototype runs entirely in the browser: photos stay on the device, the video is recorded with MediaRecorder and saved as MP4 (WebM fallback). A brand kit (name, phone, logo, colour) is remembered on the device.

## Capabilities and Constraints
- Studio: up to 3 rooms per video, up to 3 pointed details per room, 3 video templates (Chantier, Moderne, Élégant), 4 transitions, 9:16 and 4:5 formats, 3 paces, watermark on the free plan, before/after still image export.
- Delivery constraint: one single HTML file, CSS and JS inline, no frameworks, no CDN other than Google Fonts. The studio's canvas/timeline/export logic, its localStorage keys (`revelo-v3`, `revelo-logo`), hash routing and existing element ids must not change.
- All site copy in French, addressed with "vous" (never "tu"), short sentences, no marketing jargon.
- Open decision: pricing (Gratuit 0 €, Pro 29 €/month or 290 €/year, Clé en main 99 €/month) and the 30-day money-back guarantee are hypotheses to test with the first customers, not commitments.
- Not built yet: accounts, cloud storage, payments (no payment is active; the founder is under 18 until May 2027, so a parent holds payment accounts), own domain.

## Brand Commitments
- Name: Révélo, with accents. Kept deliberately even though an unrelated company, Revelo (revelo.com, engineering talent for AI), uses a near-identical name; always pair the name with what it does ("vidéos de chantier") and use qualified handles/domains (e.g. `@revelo.chantier`).
- Identity "Chantier" (approved, and restored after a trial of another palette): near-black ground `#121211`, safety yellow `#FFC400`, zebra hazard stripes, Anton for headings, Archivo for text, the before/after slider-with-tape-measure symbol.
- Voice: direct, like a tradesperson talking to a tradesperson.

## Evidence on Hand
None yet. There are no customers, testimonials, results or press. The before/after pictures in the product are drawn samples generated in code. Do not fabricate testimonials, customer counts, ratings, results or "most chosen" claims; social proof waits for real customers.

## Product Principles
1. Real work only: show the tradesperson's actual photos and never invent detail.
2. Three minutes from finished job to published video, on a phone.
3. Every video ends with a way to call the tradesperson.
4. Honest by default: no invented proof, numbers come from the user's own inputs.

## Accessibility & Inclusion
WCAG AA contrast, visible focus, 44px touch targets, respects prefers-reduced-motion, mobile-first.
