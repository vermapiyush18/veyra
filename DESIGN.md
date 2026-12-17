# VEYRA · Hearth

A humane dark system for every page except `/` and `/welcome`, which keep their
existing design untouched. Hearth is warm, quiet and handmade: coffee-black
ground, parchment ink, one clay-rose signal, Young Serif over Instrument Sans,
soft 12–14px surfaces, a fine grain on wells, and motion that answers rather
than performs.

## Tokens

All colour, type, radius and motion values live in `src/app/hearth.css` as
`--h-*` tokens. Tailwind exposes them as `hearth-*` colours, `font-hearth` and
`font-hearth-display`. Never write a literal colour or font family in a
redesigned page.

| Token | Value | Use |
| --- | --- | --- |
| `--h-paper` | warm near-black | page ground |
| `--h-paper-deep` | darker warm black | inputs, sunken wells |
| `--h-surface` | one step up | cards, bands |
| `--h-raised` | two steps up | hover, selected |
| `--h-ink` | parchment | headings, primary text |
| `--h-ink-2` | warm off-white | body on dark |
| `--h-muted` | warm grey | secondary text |
| `--h-muted-2` | dim warm grey | captions, meta |
| `--h-clay` | oyster clay rose | the one signal |
| `--h-clay-2` | lighter clay | hover |
| `--h-clay-ink` | dark text on clay | primary button label |

## Type

- Display: Young Serif 400, sentence case, roman, line-height 1.04,
  `letter-spacing: -0.012em`. One colour per heading. Never bold, never italic
  inside a roman heading.
- Body: Instrument Sans 400/500, 16–17px, line-height 1.6.
- Labels, captions, table heads, tags: Instrument Sans 500, one step smaller,
  sentence case, untracked. Never uppercase, never tracked capitals, never mono.
- Figures: Instrument Sans 500 with `font-variant-numeric: tabular-nums`.
  A display figure may use Young Serif.

## Layout

- Container: `max-w-hearth` (1240px), gutters `clamp(1.25rem, 4vw, 3rem)`.
- One column gap below the hero. Sections use `py-20 md:py-28`.
- Radii: 14px on cards and media, 10px on inputs, pill on controls.
- Depth is lightness plus a 1px `--h-line` edge. No glow, no glass, no heavy
  shadow. A single low shadow is allowed under a card that overlaps media.
- Grain: `.h-grain` on wells and bands only, never under running text or over a
  photograph.
- Images: rounded 14px, 1px inset ring of ink at 8%, caption below in
  `--h-muted`.

## Motion

- 140–200ms, `--h-ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`).
- Only `transform`, `opacity`, `background-color`, `border-color`, `color`.
- Buttons press to `scale(0.98)`. No scroll reveals. Content is always visible.
- `prefers-reduced-motion: reduce` removes transforms and leaves colour.

## Controls

- Primary: clay fill, clay-ink label, pill, 48px tall.
- Secondary: 1px line-strong ring, ink label, transparent ground.
- Ghost: ink label, hover surface.
- Inputs: paper-deep ground, 1px line-strong, 10px radius, clay focus ring.
- Every control has hover, focus-visible, active, disabled, loading and error
  states. Focus appears instantly.

## Voice

Plain, specific, unhurried. Name the thing, the person, the next step. No
eyebrows, no tracked labels, no middle-dot meta strings, no invented metrics or
testimonials.

## Scope

- `(pages)` route group: all public pages except `/`.
- Admin and client workspaces: same tokens, denser layout.
- `/` and `/welcome`: untouched. Do not edit their files, layout, tokens or
  components. Shared components used by `/` must not change.

## SEO / AEO / GEO

Every page keeps its `generateMetadata`, canonical URL, Open Graph and Twitter
card. Structured data is added per page:

- `BreadcrumbList` on every inner page.
- `ItemList` on index pages.
- `Service` on service detail.
- `Article` + `BreadcrumbList` on project detail.
- `BlogPosting` + `BreadcrumbList` on article detail.
- `Person` + `BreadcrumbList` on team detail.
- `FAQPage` wherever a visible FAQ is rendered.
- `Organization` on about/contact.

Semantic HTML, one `h1` per page, real `alt` text, internal links, and visible
answers in the HTML (no client-only content).
