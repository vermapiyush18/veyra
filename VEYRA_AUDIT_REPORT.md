# VEYRA STUDIO: Audit Report and Creative/Technical Blueprint

**Repository:** `/home/piyush-verma/VEYRA_STUDIO`
**Prepared:** 2026-12-12
**Mode:** Read-only audit
**Deliverable:** This report is the only new file created. No application source files, dependencies, database migrations, Supabase settings, Git history, or deployments were changed.

---

## 0. Scope, method, and status

The audit reviewed the existing VEYRA STUDIO codebase, content architecture, public experience, team/3D system, admin/client systems, security posture, and production readiness. The purpose is to define a premium, immersive, futuristic creative-technology studio experience while preserving the working Next.js/Supabase architecture.

The audit was source- and content-based. No production environment access, browser screenshot capture, device lab, or real-device performance test was performed.

**Verified checks in this session:**

- `npx tsc --noEmit --incremental false` passed.
- `npm run lint` passed, with the Next.js lint deprecation notice.
- `npm test` has one failing migration-guard test.
- `npm audit --omit=dev` reports one critical advisory.
- Git branch is `main`, with a single commit `f48d466 Initial commit`; the working tree was clean before this report was created.
- Node `v22.22.1`, npm `9.2.0`.
- `.env.local` exists; values were inspected only for presence and were not printed.
- No local custom 3D/image/media assets were found outside `.next` and `node_modules`.
- No `.next/BUILD_ID` was present; production build status was not verified in this read-only pass.

**Stack observed:**

- Next.js `15.5.29` App Router
- React `19.2.0`
- TypeScript `5.6.3`
- Tailwind CSS `3.4.17`
- Framer Motion `11.15.0`
- GSAP `3.12.5`
- React Three Fiber `9.8.2`
- drei `10.3.0`
- three `0.171.0`
- Supabase SSR `0.12.7`
- Supabase JS `2.119.2`
- Zod `4.6.7`
- Vitest `5.1.2`

---

## 1. Executive verdict

The backend, admin, client, privacy, and content architecture is strong enough to preserve. The public experience is a competent but generic dark agency template, and it is currently unreachable because every public route is behind `/welcome`. The right strategy is a presentation-layer and 3D rebuild, not an application rewrite.

Fix before design work:

1. Public-route gating.
2. Migration-test failure and storage RLS verification.
3. Critical dependency advisory.
4. Public signup policy contradiction.
5. Production readiness and stale documentation.

---

## 2. Audit report

### 2.1 Confirmed working

- Next.js 15 App Router, React 19, TypeScript, Tailwind, Supabase, R3F/drei/three, Framer Motion, GSAP, Zod, and Vitest are installed and coherently used.
- Public content is data-driven with sensible defaults and empty states; published-only queries, SEO metadata, JSON-LD, sitemap, robots, redirects, and security headers exist.
- Admin and client systems are substantially built: server-side guards, role separation, generic CRUD with validation and RLS, private client files, consent-gated team publishing, upload validation, inquiry handling, data-request flows, and read receipts.
- Team 3D already has a useful base: consent-gated publication, lazy IntersectionObserver loading, error boundary, reset, fullscreen, OrbitControls, auto-rotation settings, and fallbacks.
- Accessibility basics exist: skip link, focus-visible styling, mobile focus trap, reduced-motion handling, semantic forms, and readable empty states.
- TypeScript and lint pass. One migration guard test fails.
- The public route structure is broad and coherent: about, blog, contact, cookies, data requests, insights, privacy, process, profile, projects, services, team, and terms, plus admin, client, welcome, auth, and API routes.
- `/blog` and `/blog/[slug]` re-export the insights pages; `/insights` redirects to `/blog` permanently.
- Security headers are configured in `next.config.mjs`, including CSP, frame denial, content-type protection, referrer policy, permissions policy, and production HSTS.
- Public media URL handling, storage bucket routing, private original isolation, and consent-aware team model publication are implemented.
- The admin team editor supports private originals, public model endpoints, and model display settings.
- Inquiry handling includes privacy consent, request type, a custom requirement path, honeypot protection, origin checks, rate limiting, and optional Resend notifications.

### 2.2 Problems, prioritized

| Priority | Finding | Evidence and impact | Recommended action |
|---|---|---|---|
| **P0** | Anonymous visitors cannot see the public site. All gated pages, including `/`, redirect to `/welcome`; this also happens when Supabase is unconfigured. | `src/lib/supabase/middleware.ts:32`, `:53-55`, `:85`; matcher covers all HTML routes in `src/middleware.ts:9`. Contradicts README public-site description and sitemap. | Replace blocklist gating with an explicit public allowlist. Gate only `/admin`, `/client`, `/profile`. |
| **P0** | Migration guard fails. Required storage RLS token is absent from `0011`. | `npm test`; `supabase/migrations/0011_least_privilege_grants.sql` lacks `alter table storage.objects enable row level security`. Docs claim storage RLS is covered. | Verify actual storage RLS state in the correct migration, add the statement if safe, or correct the test/docs. Do not assume production is secure. |
| **P1** | Critical dependency advisory. | `npm audit --omit=dev`: `cross-spawn` command/argument injection on Windows, via `@react-three/drei`/`cross-env` and ESLint. | Run `npm audit fix`, verify lockfile, test on Windows CI. |
| **P1** | Public signup UI contradicts policy. | Header and `/welcome` expose “Create account”; login supports `mode=signup`; README/owner docs say keep public signup disabled. | Remove public signup links/UI; keep account creation admin/invite-only; disable signup in Supabase Auth. |
| **P1** | Production readiness is overstated. | No `.next/BUILD_ID`; production migrations, Resend, OAuth, SMTP, domain, and credentialed flows are unverified; docs claim completed status and test counts that no longer match. | Build/test in staging, apply migrations deliberately, configure email, rerun verified checks, update docs. |
| **P2** | Visual language is generic and repetitive. | System `Segoe UI`; repeated `PageIntro`; rounded surface cards; gradient text; blue/violet glow blobs; numbered eyebrows used everywhere; Lucide icons. | Replace with a distinctive art direction, new type system, editorial layouts, and one ownable motif. |
| **P2** | Home 3D is expensive and behaviorally wrong. | Five transparent transmission icosahedra, three point lights, environment rendering, pointer parallax, always-on full-screen canvas, DPR up to 1.5, no offscreen pause/unmount. | Replace with one performant custom scene; remove pointer-following; pause offscreen; scroll-driven camera; creative quality tiers. |
| **P2** | Team profile does not meet the requested hierarchy. | Current page shows portrait + info first, then a 4:3 model panel below (`src/app/(site)/team/[slug]/page.tsx:96-158`). Desktop should be model-centered with profile right; mobile should be model first, info below. | Rebuild profile as a model-first stage at desktop and mobile. |
| **P2** | Team index lacks the signature illuminated ring lineup. | `src/components/team/TeamCards.tsx` is a 240–270px card carousel with circular avatars. | Build a full-bleed horizontal circular lineup with illuminated rings, drag/scroll, and accessible controls. |
| **P2** | 3D interaction and accessibility gaps. | Model is pointer/drag-only; wrapper has `aria-label` but no focusable stage; no keyboard rotation, pinch/zoom guidance, loading announcement, or quality fallback beyond error boundary. | Add keyboard controls, instructions, status announcements, reduced-motion behavior, poster fallback, and mobile quality settings. |
| **P2** | No local custom visual assets or fonts. | No `public/` directory; no local GLB/GLTF/HDR/KTX2/WebP/AVIF/MP4 files; no `next/font`. Team models depend on Supabase storage. | Add self-hosted fonts, custom procedural/GLB art, posters, and fallback imagery. |
| **P2** | Image delivery is unoptimized. | Most public images use raw `<img>`; no width/height contract for CMS media. | Add a shared responsive media component using `next/image` where safe, with fixed aspect ratios and explicit `sizes`. |
| **P2** | Excessive continuous/ambient effects. | Continuous `logo-sheen`, pointer parallax, large blur glows, decorative animations. | Remove non-meaningful continuous motion; animate on load, scroll, focus, or state change only. |
| **P2** | Repository hygiene and privacy risk. | `Jashan Back.jpeg`, `Jashan Front.jpeg` at repo root; `.bak`/`.before-*` login variants; backup/migration copies. | Confirm consent; move private originals outside the repository; remove dead copies only after owner approval. |
| **P2** | Legal and operational content is still starter-level. | Privacy/cookies/terms are templates; Resend keys empty; no verified ownership email flow. | Legal review, email setup, and production checks before launch. |

### 2.3 Incomplete

- No actual full-body custom team models or custom scene assets.
- No public signup policy enforcement at both UI and Supabase level.
- No browser/E2E/visual regression suite; no real-device or integrated-GPU performance testing.
- No production build verification or live migration verification.
- No working owner email notifications or OAuth/password-reset verification.
- No custom brand typography, custom service iconography, or art-directed project imagery.
- Production application of migrations `0010`–`0012` remains an owner action; `0013_studio_taxonomy_seed.sql` is present locally and documentation is inconsistent about the latest migration set.
- Legal content requires review; it is currently starter/template copy.
- Team 3D content depends on owner-approved models and consent.
- No verified end-to-end checklist for anonymous public access, admin access, client access, upload, inquiry, and email delivery.

### 2.4 Recommended improvements

- Treat the site as an editorial, cinematic product rather than a collection of cards.
- Keep the backend and content model; replace only the public presentation layer and 3D experience.
- Make the team experience the signature: illuminated lineup plus a model-first profile stage.
- Use one high-quality WebGL scene on the homepage and one on team profiles. Do not force WebGL into every section.
- Make performance and accessibility part of the visual direction, not post-launch cleanup.
- Replace generic blue/violet gradients and repeated cards with an ownable material and typography system.
- Remove pointer-following scene behaviour and continuous decorative animation.
- Establish a production-quality 3D asset pipeline with consent, compression, fallback posters, and model budgets.
- Update the documentation to reflect the actual repository state, test result, migration set, and production readiness.

### 2.5 Risks and dependencies

- **Public gate:** the largest business risk; the site is effectively private.
- **Migration/docs mismatch:** do not deploy until storage RLS and migrations are verified.
- **Privacy:** never generate recognizable team members or publish models without consent; keep originals private.
- **3D performance:** transmission, large GLBs, high DPR, and persistent canvases will fail on integrated Intel graphics and mid-range mobile.
- **CSP and 3D decoders:** current CSP allows only self/Supabase connections. Do not rely on external Draco/HDR CDNs; bundle Meshopt or self-host decoders.
- **Content truth:** keep empty states and only publish approved team profiles, testimonials, metrics, and case studies.
- **Dependency risk:** the `cross-spawn` advisory is critical on Windows and is present through production development tooling paths.
- **Unverified production:** email, auth, migrations, deployment, and real-device performance remain external dependencies.
- **Repository privacy:** private photographs at the root and multiple stale backup files create avoidable consent and maintenance risk.
- **Documentation drift:** docs currently overstate test/build/production status, which increases the risk of an unsafe launch.

---

## 3. Creative blueprint

### A. Creative direction: “The Quiet Instrument”

VEYRA should feel like a precision instrument for building ambitious digital work: quiet, expensive, exact, and slightly otherworldly. The visual world contrasts **obsidian mass, mercury light, bone-coloured typography, and a single ember signal**. It avoids neon cyberpunk, blue/violet AI gradients, glass cards, floating blobs, cursor trails, and particle fields.

**Ownable motif:** an elliptical **aperture ring** derived from the V monogram. It appears as a thin illuminated ring in navigation, section markers, team portraits, loaders, and the hero sculpture. It is the one recurring signature—used sparingly, not as decoration everywhere.

**Mood:** architectural, editorial, tactile, cinematic. Think a private research studio showing its work, not a SaaS landing page.

**Photography and art direction:** low-key, edge-lit, macro chrome and mineral surfaces; warm ember highlights; deep blacks with retained detail. Project screenshots keep their real colours but sit in consistent full-bleed frames. Avoid fake holograms and stock “futuristic” imagery.

**Copy direction:** shorter, declarative, human. Replace “We build digital experiences that move the future” with something more specific and ownable, e.g. “Intelligence, given form.” Keep the CMS tagline if required, but stop overusing generic claims. No invented statistics or testimonials.

**Suggested palette:**

| Token | Value | Use |
|---|---|---|
| Void | `#050607` | Page ground |
| Obsidian | `#0B0D10` | Raised surfaces |
| Graphite | `#181C21` | Media beds, borders |
| Bone | `#EDE8DF` | Primary warm-white text and inverted panels |
| Ash | `#9BA3AC` | Secondary text |
| Mercury | `#E8EDF2` → `#7E8995` | Metallic accents, monogram |
| Ember | `#DD7A47` | Single active/signal accent |

Keep the existing electric-blue only if the owner insists on brand continuity; the structure should not depend on it. Use ember for index numbers, active lines, one 3D light, and critical actions. No multi-colour gradient text.

**Typography:**

- **Satoshi** or **General Sans** for display and body; self-hosted WOFF2, weights 400/500/700.
- **Instrument Serif Italic** for occasional editorial statements and project pull quotes.
- **IBM Plex Mono** or **Geist Mono** for small technical labels, indexes, and metadata.
- Replace system Segoe UI with a proper `next/font/local` setup and `font-display: swap`.
- Fluid scale: hero `clamp(3.5rem, 8vw, 8rem)`; section headings `clamp(2.25rem, 4vw, 4.5rem)`; body `1rem/1.7`; prose `68–72ch`. Display tracking around `-0.04em`; UI lettering normal; labels uppercase with `0.16–0.2em`.

**Layout system:**

- 12-column grid, max width `1560px`, generous gutters, full-bleed media for contrast.
- Asymmetric compositions: 5/7 and 7/5 splits instead of centred stacks.
- Thin 1px rules, tabular index numbers, calibrated whitespace, no shadows except physical media edges.
- Use large quiet bands, then one dramatic full-bleed moment per page.
- Remove repeated PageIntro templates; each page gets a distinct editorial opening.
- Buttons become precise bone/outline controls with an animated hairline, not glowing pills.
- One inverted bone-coloured contact section can provide a memorable tonal break; keep the rest dark.

**Do:**

- Use restraint, asymmetry, material contrast, typographic scale, and one recurring aperture motif.
- Let 3D and motion create depth at key moments.
- Let real work and real people carry the visual story.
- Keep navigation and conversion paths obvious.

**Do not:**

- Recreate Active Theory or another studio’s visual identity.
- Use scene-filling particle systems, pointer parallax, fake holograms, or constant 3D movement.
- Put every section in a rounded card or glass panel.
- Use gradient text everywhere, blue/violet glows, or generic AI/agency language.
- Invent metrics, client names, testimonials, or team details.

### B. Design system

Build a small, strict system:

- **Primitives:** `SectionLabel`, `EditorialHeading`, `SignalRing`, `Rule`, `MediaFrame`, `IndexRow`, `ProjectChapter`, `ServiceIndexRow`, `TeamRingRail`, `ModelStage`, `PageVeil`, `Field`.
- **Radii:** 2px for controls, 8px for media where necessary, no universal 24px cards.
- **Motion tokens:** 140ms UI, 480ms reveals, 800–1200ms cinematic transitions; easing `cubic-bezier(0.16, 1, 0.3, 1)`. All motion disabled or reduced under `prefers-reduced-motion`.
- **No glassmorphism** except a functional scrolled header; no repeated blur halos; no continuous logo shimmer.
- **Iconography:** custom 20px line glyphs for the eight service families and process stages. Keep Lucide in admin for speed.
- **Accessibility:** WCAG AA contrast; visible focus; keyboard model controls; text alternatives for all 3D/visual content; no important information only on hover.

### C. Page-by-page experience

**Global shell**

- Header: 64–76px, transparent over the hero, solid obsidian on scroll; numbered nav items; one small “Start a project” action; profile menu; no public “Create account” UI.
- Mobile menu: full-screen editorial index with large serif labels, contact details, and a clear close/focus trap.
- Footer: oversized closing statement, direct email, location, social links, legal links, and a small aperture mark. Remove the boxed CTA card.
- Page transitions: a brief 400ms veil/mask with the monogram; no blocking preloader.
- Keep skip link, announcement support, auth-aware header, and CMS logos.

**Home**

1. **Hero stage:** 100svh desktop / 90svh mobile. Headline lower-left, small studio descriptor, two CTAs, technical label top-right. The 3D object is a brushed-metal **Monolith with a circular aperture**, slowly turning, with one ember rim light. Scroll pushes the camera through the aperture. No pointer parallax. Text is server-rendered first; 3D fades in after readiness.
2. **Thesis:** a quiet, near-typographic panel with one large serif/sans statement and a short studio manifesto. Maybe a subtle aperture line drawing, no WebGL.
3. **Selected work:** replace three cards with a vertical editorial index of 3 featured projects. Each row has index, title, category/year, and a full-width or 5/7 image. Hover/focus expands media and moves metadata; touch shows the same hierarchy without hover dependency.
4. **Capabilities:** sticky left heading, right-hand numbered service rows. Hover/focus reveals a small monochrome system diagram; no WebGL and no card grid.
5. **Process:** a pinned “signal path” section on desktop: seven stages on one line/path, active stage expands as the user scrolls. Vertical, accessible stack on mobile. No scroll hijacking.
6. **Proof:** one approved testimonial, oversized serif, no carousel unless multiple exist.
7. **Journal:** editorial rows with date, category, title; no card stack.
8. **Close:** full-width invitation with direct email and project CTA; optionally inverted bone panel.

**Work index and case studies**

- Title: “Selected work / 001–00N”; compact intro; sticky filter rail.
- Replace `ProjectCard` grids with full-bleed alternating project chapters. Keep filtering, empty states, categories, technologies, and pagination/ordering logic.
- Case study hero: cinematic cover, project title, client/year/scope/stack metadata.
- Sticky chapter index on desktop; narrative sections in 5/7 or 7/5 columns.
- Present objectives, challenges, solutions, craft, features, results, gallery, and links with strong typography; never wrap every block in the same card.
- Preserve `/projects/[slug]`, external-link safety, JSON-LD, and gallery behaviour.

**Services**

- Index: a numbered capability directory grouped by category, with sticky category labels and one abstract diagram per row. Replace the eight-card grid.
- Detail: large service title, custom glyph, generated abstract capability map, scope list, technologies, related services, and prefilled inquiry CTA. Preserve all current fields and routes.
- Add related published work only if a reliable relationship exists; otherwise do not invent it.

**Team index — the signature lineup**

- Full-bleed horizontal rail of large illuminated circles, not cards. Each portrait sits inside a thin double ring with a slow conic light arc, an index number, name/role beneath, and a small “3D” marker when a published model exists.
- Desktop: drag scroll with snap, wheel/shift-wheel support, and arrow buttons; keyboard focus lights each ring.
- Mobile: horizontal snap with smaller rings, clear controls, and no autoplay.
- Keep the consent note as restrained editorial copy, not a disclaimer card.
- No multiple WebGL contexts on this page; rings are CSS/SVG. This protects performance and keeps the 3D moment for profiles.

**Team profile — model-first**

- Desktop: 60/40 split. Model stage occupies the left/centre with a spotlighted circular platform and metallic floor line. Right column contains index, name, role, short intro, bio, socials, and CTA.
- Mobile: model stage first, then profile information; details and contributions below. This directly addresses the current portrait-first layout.
- Replace the current 4:3 “interactive 3D” section below the portrait with the primary stage.
- Model interaction: drag to rotate, pinch/scroll to zoom where appropriate, arrow keys to rotate, `R` reset, `F` fullscreen, visible “Drag to rotate” prompt, `aria-live` load/status message.
- Respect reduced motion: disable auto-rotation; show a static poster or allow manual rotation.
- Keep consent-gated publication and private originals untouched.

**About**

- Studio dossier, not a values-card page: one oversized manifesto statement, a single tactile image/sculpture, numbered principles as editorial rows, factual timeline, capabilities index, and team link.
- Keep existing data and empty states; remove generic “Vision/Mission” card symmetry.

**Process**

- “Operating system” approach: seven stages as a sticky vertical sequence on desktop with one continuous line and active-stage expansion. Mobile becomes a clean stacked sequence. Use the aperture as a progress marker, not as decoration.

**Insights/blog**

- Index becomes an editorial archive: date, category, title, reading hint; optional image preview on focus/hover.
- Article: 68ch prose, wide media breaks, large serif pull quotes, reading progress, author/date, related posts. Preserve current sanitization and `prose-veya` behavior.

**Contact**

- Split composition with an oversized invitation and direct contact details; form sits on a restrained raised plane, not inside a decorative glass card.
- Keep project/consultation mode, privacy consent, custom requirement, attachment, validation, and honeypot/API behavior.
- Add a clear response expectation only if it is factually true.

**Auth, welcome, legal, errors**

- Once public access is restored, `/welcome` becomes an optional branded sign-in/onboarding page, not the gate for the whole site.
- Restyle login/admin/client only at the shell/token level; do not risk working workflows.
- Restyle privacy, cookies, terms, and data-request pages with readable editorial layout. Content still needs legal review.
- Add a custom 404 with “Signal lost” language and useful links.

### D. Motion and 3D system

**Principles**

- Motion communicates hierarchy or state; it is not ambient decoration.
- No cursor-reactive camera, no floating particle swarms, no objects following the pointer.
- One scroll-driven camera story on the homepage; one manual/inspectable model story on team profiles.
- Pause all rendering when offscreen or the tab is hidden. Unmount 3D when leaving the section.
- Static poster fallbacks are first-class, not error states.

**Scene inventory**

1. **Home “Aperture” scene**
   - A single sculpture: obsidian monolith with a circular aperture, brushed-metal ring, floating inner sphere or polished disc, one ember light.
   - Camera starts close on the ring edge, pulls back to reveal the monolith, then moves through the aperture as the pinned section progresses.
   - Procedural geometry preferred to avoid a large GLB; target under 100k triangles and 3–6 draw calls.
   - No transmission, refraction, real-time shadows, or external HDR. Use lightformers/procedural environment and a baked contact shadow.
   - Canvas only spans the hero/thesis sequence; unmount after it.
   - Mobile: same composition simplified; DPR 1; reduced geometry; poster fallback on weak devices.

2. **Team profile “Presence” stage**
   - Full-body model on an illuminated circular plinth with a precise rim light and subtle floor gradient.
   - Slow autonomous rotation by default; drag/pinch and keyboard controls; no camera pointer-follow.
   - Reuse and upgrade `TeamModelViewer` / `TeamModelScene`; replace the current 4:3 wrapper with a viewport stage.
   - One model per page; load when stage enters view; pause offscreen; dispose on navigation.

3. **Team index**
   - CSS/SVG illuminated rings only. No WebGL. A single optional inline preview would add complexity without enough payoff.

4. **Services, process, about**
   - Custom SVG line systems, CSS masks, and typographic motion. No additional WebGL canvases.

**Motion system**

- Use GSAP ScrollTrigger for the homepage pinned camera and process progress; use Framer Motion for UI reveals.
- Keep a scroll-progress ref and update the Three scene inside `useFrame` without React state churn.
- Reveal images with clip-path or opacity/translate; avoid every section using the same fade-up.
- Page transition: 400ms mask, then content; reduced motion removes it.
- Remove continuous `logo-sheen`; animate the monogram only on load/hover.
- Use `prefers-reduced-motion`, `saveData`, and WebGL capability checks to choose the experience tier.

### E. Custom asset specifications

| Asset | Specification |
|---|---|
| Home aperture sculpture | Procedural or custom GLB; ≤100k tris; 2–3 PBR materials; no transmission; 2K max textures if external; 2–4MB maximum for GLB; one ember emissive element; export Y-up, metres, centred. |
| Team full-body models | 20–50k tris; 1–2 materials; 1K/2K texture atlas; 1.5–4MB Meshopt GLB; mobile LOD under 15k tris; feet at origin, +Z forward, 1.7–1.9m height; neutral clothing; no props; no face likeness or texture without explicit written approval. |
| Team abstract fallback | A chrome/ceramic presence shell or sculptural bust; clearly abstract; never presented as a real person’s likeness; same model interface. |
| Hero/team posters | AVIF/WebP; 1920×1080 and mobile crops; under 150KB desktop / 80KB mobile; used for reduced motion, slow connections, and no-WebGL. |
| Service glyphs | Custom 20px and 40px SVG line set, consistent 1.5px stroke, no Lucide dependency on public pages. |
| Project media | Owner-approved screenshots/photography; fixed 16:9 and 4:3 crops; explicit alt text; no heavy filters over client work. |
| Fonts | Self-hosted subset WOFF2: Satoshi/General Sans, Instrument Serif, IBM Plex Mono. Verify licenses and avoid runtime font CDNs. |
| OG/social images | Art-directed 1200×630 frames using the obsidian/mercury/ember system and project-specific covers. |

Model files must continue through the existing consent-controlled admin flow. The original private models remain private; only approved public derivatives are served from `team-3d-models`.

### F. Component and technical plan

**Reuse unchanged**

- Data access in `src/lib/data/public.ts`, types, media helpers, environment helpers, SEO helpers, auth/session guards, admin CRUD APIs, inquiry/data-request APIs, upload validation, admin/client routes, tests, and database schema.
- Existing project/service/team routes and content contracts.
- Existing forms and validation logic; restyle only.

**Replace**

- `globals.css` and `tailwind.config.ts` tokens/typography.
- `Header`, `Footer`, `PageIntro`, `SectionHeading`, `ProjectCard`, `TeamCards`, `TeamModelViewer`, `TeamModelScene`, `CrystalHero`, `CrystalScene`.
- Repeated page intros, gradient text, glow blobs, and generic surface cards.

**Add**

- `SignalRing`, `EditorialHeading`, `MediaImage`, `ProjectChapter`, `ServiceIndex`, `StickyChapterNav`, `TeamRingRail`, `TeamProfileStage`, `ModelControls`, `PageVeil`, `HomeApertureScene`.
- A controlled scroll-progress hook for the homepage scene.
- A WebGL capability/reduced-motion quality selector.
- A shared accessible 3D controls layer.

**Remove or retire**

- Pointer parallax and pointer-follow camera.
- Always-on crystal scene.
- Continuous logo sheen.
- Oversized blur ellipses and glass panels.
- Repeated 16:9 card grids where an editorial index is stronger.
- Public signup links and public “Create account” copy.

No new database columns are required for the visual rebuild. Reuse `model_settings`; if the model stage later needs a stage theme or quality override, add optional JSON fields with safe defaults rather than a schema migration. Keep all UI changes behind existing route/data boundaries; do not touch API contracts during the visual phase.

### G. Mobile and performance strategy

**Budgets**

- LCP ≤2.5s on a mid-range phone/4G; CLS ≤0.05; TBT ≤200ms; INP ≤200ms.
- Public page JS target under ~180KB gzip before the dynamic 3D chunk.
- Home scene ≤100k tris, ≤6 draw calls, no real-time shadows, DPR capped at 1.5 desktop / 1 mobile.
- Team GLB ≤4MB, mobile LOD ≤1.5MB; one active WebGL context at a time.
- 60fps target on desktop; minimum 40fps on integrated Intel at 1080p; graceful downgrade below threshold.

**Techniques**

- Dynamically import all 3D; render hero text immediately, then fade in canvas.
- Use `frameloop` control, IntersectionObserver, `visibilitychange`, and unmounting to stop offscreen rendering.
- Avoid transmission, reflections, environment baking at high resolution, and continuous lights.
- Use Meshopt-compressed GLBs and self-host/bundle decoders; do not rely on a CDN under the current CSP.
- Apply `next/image` or a shared responsive image component with aspect-ratio wrappers and explicit `sizes`.
- Self-host fonts with `next/font/local`; avoid layout shift.
- Remove expensive `backdrop-blur` except the scrolled header; remove decorative large blurs.
- Add mobile quality tiers: high/medium/poster; allow “Load 3D” on weak connections.
- Use `content-visibility` carefully for below-fold sections; test it with sticky/scroll elements.
- Respect `prefers-reduced-motion`, `saveData`, and limited device memory.

**Mobile requirements**

- Team profile: model first, info below; touch drag, pinch zoom, reset, no hidden gesture-only controls.
- Team lineup: snap rail with explicit arrow controls and focusable rings.
- No horizontal page overflow, no tiny controls, no hover-only information.
- Test 360, 375, 390, 768, 1024, 1440, and 1920 widths.

### H. Backend and security preservation

- **Public access:** add an explicit public allowlist (`/`, `/about`, `/projects*`, `/services*`, `/team*`, `/process`, `/blog*`, `/contact`, `/privacy`, `/cookies`, `/terms`, `/data-requests`); keep `/admin*`, `/client*`, `/profile` protected. Gate APIs by their existing authentication rules, not by page gating.
- **Signup:** remove all public account-creation links; keep Supabase public signup disabled; make client access admin-issued/invite-only.
- **Migration guard:** verify whether `storage.objects` RLS is enabled in the correct migration. If not, add it with owner review; if yes, correct the guard test and documentation. Never deploy assumptions about RLS.
- **Dependencies:** run `npm audit fix` for the cross-spawn advisory, verify on Windows CI, and lock the resolution.
- **CSP/3D:** keep `script-src` restrictive; use bundled Meshopt decoders, self-hosted assets, and no external HDR/CDN dependencies. Add `wasm-unsafe-eval` only if a verified required decoder needs it.
- **Privacy:** keep private originals in the private bucket; publish only consent-confirmed derivatives; never generate a real member’s likeness; do not commit the Jashan original photographs.
- **Uploads:** preserve existing MIME/size/magic-byte checks and path namespacing.
- **Production:** apply migrations deliberately, run build and full checks, configure Resend/SMTP/OAuth, and verify owner-only actions before launch.

### I. Phased implementation

| Phase | Scope | Exit criteria |
|---|---|---|
| **0. Unblock** | Public gate fix, signup policy, migration guard verification, dependency fix, docs truth-up. | Anonymous homepage 200; admin/client still protected; all tests pass; audit cleared. |
| **1. Foundation** | New tokens, fonts, logo treatment, header/footer, motion primitives, media component, buttons, page transitions, 404. | Design system demonstrable on one page; mobile/accessibility baseline passes. |
| **2. Home** | Aperture scene, hero, thesis, selected-work index, capability directory, process signal, proof, journal, close. | Home is fully usable without 3D; 3D pauses/unmounts; LCP budget met. |
| **3. Team** | Ring lineup, model-first profile, upgraded viewer controls and quality tiers, consent/empty/fallback states. | Team index and profile meet desktop/mobile layouts; keyboard and reduced-motion paths work. |
| **4. Work and services** | Archive, case-study chapters, service directory/detail, project media treatment. | All CMS states render; external links safe; routes and metadata unchanged. |
| **5. Studio pages** | About, process, insights, contact, legal shell, auth/welcome alignment. | All public routes visually complete; forms and admin unaffected. |
| **6. Hardening** | Mobile, performance, accessibility, SEO, fallback testing, production build, staging verification. | Acceptance suite below passes; no regressions in admin/client/inquiry flows. |

### J. Testing and acceptance criteria

- Anonymous visitors see `/`, `/about`, `/projects`, `/services`, `/team`, `/process`, `/blog`, and `/contact` without an auth redirect.
- `/admin`, `/client`, and `/profile` remain guarded; unauthorized roles receive the correct redirects.
- Public signup is inaccessible and Supabase public signup is disabled.
- All existing Vitest tests pass, including the migration guard; `npm run build` succeeds; `npm audit` has no high/critical findings.
- Team profiles appear only when `visibility = published` and consent is confirmed; private originals never resolve publicly.
- Team profile: model loads only when published, is the primary desktop/mobile experience, and supports drag, pinch/zoom, keyboard, reset, fullscreen, and clear fallback.
- Team lineup: illuminated circular rail works with mouse, touch, keyboard, and reduced motion; no WebGL on the lineup page.
- Home 3D: no pointer-following, pauses offscreen, unmounts after the sequence, falls back to a poster on no-WebGL/reduced-data devices, and sustains at least 40fps on integrated Intel at 1080p.
- No horizontal overflow at 360–1920px; all forms, filters, CMS empty states, and external links work.
- Lighthouse/mobile targets: LCP ≤2.5s, CLS ≤0.05, TBT ≤200ms on the target test profile.
- Accessibility: keyboard-only traversal, visible focus, 3D instructions and status announcements, alt text, heading order, and AA contrast.
- CSP produces no console violations; no external 3D decoder CDN is required.
- SEO: canonical URLs, metadata, JSON-LD, sitemap, robots, blog/insights redirects, and OG images remain correct.
- No real team face, portrait, or private model is generated or published without documented consent.

---

## 4. Owner decision required

The blueprint assumes the marketing site is public and only `/admin`, `/client`, and `/profile` are gated, with public signup disabled. Is that correct, or is the current `/welcome` gate intentional?

If the public site is meant to stay private, the navigation, SEO, content, and conversion strategy must be revised before implementation.

---

## 5. Immediate next actions

1. Confirm the public/private access decision.
2. Fix the public-route gate before any visual implementation.
3. Resolve the migration guard and verify storage RLS in a controlled environment.
4. Run `npm audit fix` and verify the lockfile/build on Windows and Linux.
5. Remove public signup entry points and align Supabase Auth with the invite-only policy.
6. Approve the art direction, typography licenses, and custom 3D asset pipeline.
7. Add the custom fonts, poster assets, service glyphs, and 3D model specifications.
8. Begin implementation with Phase 0, then Phase 1; do not deploy the visual rebuild until the full acceptance criteria pass.
