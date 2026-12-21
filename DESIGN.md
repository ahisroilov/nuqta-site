# DESIGN.md - Motif landing (motiif.one)

> Single source of truth for the visual design of the Motif website.
> Every UI decision must come from the tokens and rules in this file. No hardcoded values in components.
> **Claude Code: whenever a design decision is added or changed, update this file in the same step. Code and DESIGN.md must never drift apart.**

Reference studied: plasma.org (measured with computed styles, Dec 2026). We borrow its *principles* (warm neutrals, light serif display + quiet sans UI, tone rhythm, restraint), not its identity, imagery, copy or fonts.

---

## 1. Design intent

Motif is "a calm focus app". The site must feel like the product: quiet, warm, precise, confident.

- **Calm, not empty.** Few elements, large type, generous space.
- **Warm, not sterile.** Cream paper and warm ink instead of pure white and pure black.
- **Editorial, not SaaS.** A light serif for display, a small tight sans for UI. Never a bold sans headline.
- **Color lives in the product.** Marketing chrome is neutral (paper / ink / night). Indigo and amber appear only inside product UI (notch dot, progress, overrun timer).
- **Real things, not decoration.** Real product UI, real numbers (25 ms, 54 MB, $9.99), real person (Ahror). No fake stats, logos or testimonials.

The test for every section: *would this look at home printed in a well-designed magazine?* If it looks like a template, it is wrong.

---

## 2. What changes from the current site

The current copy and content are strong (honest, concrete, specific). Keep them. The visual layer is what reads as "template":

| Current | Problem | Target |
|---|---|---|
| Inter 700 headlines, tight | Looks like every Apple-clone / AI-generated SaaS page | Light serif display (300), Google Sans Flex for UI and body |
| Pure white `#fff` everywhere, gray `#f5f5f7` sections | Sterile, no mood | Cream paper + warm sunken tones + dark "night" sections |
| Indigo accent on nav button, CTA, step numbers, links | Default "AI indigo", diluted across chrome | Indigo only inside product UI; CTAs are ink/cream pills |
| One tone (light) top to bottom | No rhythm, page feels flat and long | Alternating tones: night → paper → night card → paper → night |
| Step numbers "1 2 3" in indigo sans | Template pattern | Serif numerals, ink-3 color |
| Section headings left, 40px bold | Template pattern | Serif 300, large, sometimes two-tone (second line muted) |

Keep: the interactive product mockups, the Tech specs table, the developer note, footnotes.

Remove: the live notch pinned at the top of the page (and its "That bar at the top is Motif. Point at it." caption). The notch appears only inside product mockups.

---

## 3. Color tokens

```css
:root {
  /* Paper (light tone) */
  --paper:      #FCFBF8;  /* page background */
  --paper-2:    #F5F2EC;  /* sunken sections, cards on paper */
  --paper-3:    #ECE7DF;  /* second card tint, pressed states */

  /* Ink (text on paper) */
  --ink:        #1C1917;                  /* headings, primary text, primary button bg */
  --ink-2:      rgba(28, 25, 23, 0.72);   /* body text, lead paragraphs */
  --ink-3:      rgba(28, 25, 23, 0.64);   /* captions, meta, muted heading line (>= 4.8:1 on all paper tones) */
  --line:       rgba(28, 25, 23, 0.10);   /* hairlines, dividers, card borders */

  /* Night (dark tone) */
  --night:      #0C0B0B;  /* dark sections */
  --night-2:    #1A1716;  /* cards on night, dark card inset on paper */
  --on-night:   #F7F4EE;  /* text + primary button bg on night */
  --on-night-2: rgba(247, 244, 238, 0.72);
  --on-night-3: rgba(247, 244, 238, 0.56);
  --line-night: rgba(247, 244, 238, 0.12);
  --glass:      rgba(255, 255, 255, 0.10); /* secondary button on night, + backdrop blur 8px */

  /* Product-only colors (never on chrome, CTAs, headings or links) */
  --signal:     #5B5BD6;  /* notch dot, progress bar, selected chip - matches the app icon */
  --signal-soft:#ECECFB;  /* selected row tint inside product mockups */
  --overrun:    #E8A03A;  /* amber, timebox overrun only */

  /* Focus ring (accessibility, the one place a color touches chrome) */
  --focus:      #5B5BD6;
}
```

Rules:
- Never `#FFFFFF` as a page background and never `#000000` as text.
- Text on paper: `--ink`, `--ink-2`, `--ink-3` only. Text on night: `--on-night*` only.
- Links in body text: `--ink` with 1px underline at `text-underline-offset: 3px`, no color change. Hover: underline color `--ink-3` → `--ink`.
- Gradients: only tone-to-tone transitions between sections (e.g. `--night` → `--paper` over ~400px). No colorful gradients, no gradient text.

---

## 4. Typography

### Families

| Role | Font | Notes |
|---|---|---|
| Display (h1-h3, big numbers, stat values, serif numerals) | **Fraunces** (variable, Google Fonts) at weight **300**, `font-variation-settings: "opsz" 144, "SOFT" 50, "WONK" 0` | Free stand-in for the light editorial serif Plasma uses (ABC Arizona, commercial). If budget allows later, a licensed light serif can replace it by changing one token. |
| UI + body | **Google Sans Flex** (variable, Google Fonts, OFL) at **400 / 500 only**, `font-optical-sizing: auto` | Never 600/700. Weight is not how we create hierarchy; size and color are. Until the display serif is in place it also sets the headings, at 500. |
| Product mockups | **Geist** (the Windows app's own font) | Mockups may use 600-700 because they mirror the real app. Never outside mockups. |

```css
:root {
  --font-display: "Fraunces", Georgia, serif;
  --font-sans: "Google Sans Flex", "GSF Fallback", "Segoe UI", system-ui, sans-serif;  /* --font in style.css */
  --font-app: "Geist", "Segoe UI", system-ui, sans-serif;                                /* product mockups only */
}
```

Self-host everything as `woff2` in `fonts/` with its OFL text, `font-display: swap`, Latin subset. Preload Google Sans Flex on every page. `GSF Fallback` / `GSF Fallback Large` are Segoe UI with adjusted metrics (`size-adjust`, `ascent-override`), so text does not move when the font arrives.

### Scale (measured from Plasma, adapted, fluid between 375px and 1440px)

| Token | Size | Line height | Tracking | Use |
|---|---|---|---|---|
| `--t-display` | `clamp(48px, 4.2vw + 28px, 76px)` | 1.0 | -0.04em | h1 only |
| `--t-h2` | `clamp(38px, 3vw + 24px, 58px)` | 1.02 | -0.032em | section headings |
| `--t-h3` | `clamp(30px, 1.6vw + 22px, 42px)` | 1.1 | -0.03em | card titles, FAQ heading on mobile |
| `--t-stat` | `clamp(26px, 1vw + 20px, 30px)` | 1.2 | -0.04em | stat values (serif) |
| `--t-lead` | 18px | 26px | -0.015em | paragraph under a heading |
| `--t-body` | 16px | 24px | -0.01em | body, list items |
| `--t-small` | 14px | 20px | 0 | nav, buttons-small, captions |
| `--t-micro` | 12px | 16px | 0 | footnotes, legal |

Rules:
- All display text is **weight 300**. Headings are never bold.
- Google Sans Flex tightens itself at large sizes (optical size), so it gets little tracking: body -0.01em, lead -0.015em, sans headings -0.01em to -0.015em, 14px and below 0. Never Inter-style tight tracking. The display tracking in the table is for the serif only.
- **Italic accent:** one word or phrase per page may be set in display italic for emphasis. The hero is the place: `Your focus, *beautifully pinned.*`
- **Two-tone headings:** a heading may have a second line in `--ink-3` (or `--on-night-3`): "Your current task / *stays at the top of the screen*" style. Use on at most 2-3 headings.
- **Big numbers are heroes.** Timer values (`38:12`, `+04:10`), the price (`$9.99`), and specs (`25 ms`, `54 MB`) are set in the display serif at h2-display size where they are the point of a section.
- Max line length: 36ch for headings, 60ch for body (`max-width: 560px`-`600px` for paragraphs).
- Use real typographic characters: `’` `“ ”` `–` `·` `→` `×`. Tabular numerals (`font-variant-numeric: tabular-nums`) for timers and prices.

---

## 5. Spacing and layout

8px base. Allowed values only:

```css
:root {
  --s-1: 4px;  --s-2: 8px;  --s-3: 12px; --s-4: 16px; --s-5: 20px;
  --s-6: 24px; --s-8: 32px; --s-10: 40px; --s-12: 48px; --s-16: 64px;
  --s-section: clamp(72px, 6vw + 40px, 104px);   /* default section padding-y */
  --s-section-lg: clamp(96px, 10vw + 40px, 160px); /* "breathing" sections: developer note, final CTA */
  --gutter: clamp(16px, 3vw, 34px);              /* page side padding */
}
```

Containers:
- `--w-page: 1360px` (outer frame, cards that run near full width)
- `--w-content: 1200px` (most sections)
- `--w-text: 600px` (centered heading + lead blocks)

Layout patterns:
- **Centered block:** heading + lead + CTA, centered, `--w-text`. Hero, product intro, final CTA.
- **Split 5/7:** text left, product visual right (or reversed). Feature sections.
- **Heading-left / content-right:** serif heading in the left column (sticky on desktop), content on the right. FAQ and Tech specs.
- **Inset dark card on paper:** a `--night-2` card with `border-radius: 24px`, inset by `--gutter` from the edges. Use once or twice (Privacy section).
- Gaps inside groups: `--s-2` to `--s-6`. Between heading and lead: `--s-5`. Between lead and CTA: `--s-10`.

Whitespace is the main design tool. When in doubt, add space, remove an element.

---

## 6. Tone rhythm (section order)

Each section declares a tone: `tone-night` or `tone-paper` (or `tone-paper-2`). Tokens swap per tone so components never need dark variants.

1. **Hero** - night. Dim atmospheric background (warm, low-saturation desk/workspace scene or the wallpaper darkened). No live notch. Serif h1 with italic phrase, lead, primary cream pill + glass secondary ("See it work"). Micro line: "Pay once. One license for 3 PCs. Windows 11."
2. **Proof strip** - night. Four serif stat values with small sans labels: `25 ms` to open, `54 MB` idle, `0` notifications, `$9.99` once. (Plasma's "150+ / 20+ / 3%" pattern, but with Motif's real numbers.)
3. **Product video** - in the hero, right under its buttons (see Video); transition night → paper behind it. It replaces the monitor mockup: one large product picture there, not two.
4. **A closer look** - paper. Horizontal snap carousel, cards in `--paper-2`, radius 24px.
5. **How it works** - paper-2. Three steps, serif numerals in `--ink-3`.
6. **Notch states** - paper. The timer value set huge in serif as the visual anchor.
7. **Switch tasks** - paper.
8. **Task hub** - paper-2.
9. **Privacy** - inset night card on paper.
10. **Tech specs** - paper. Heading-left / table-right, hairline rows.
11. **Why one-time + developer note** - paper, `--s-section-lg`. Photo of Ahror, small, rounded 16px, real.
12. **FAQ** - paper. Heading-left ("Questions you might have"), accordion right.
13. **Final CTA** - night. Centered: serif "Motif", the italic tagline, `$9.99` large in serif, cream pill.
14. **Footer** - paper. Logo, 3 link columns, footnotes in `--t-micro`.

Never put two night sections next to each other except 1 → 2.

---

## 7. Components

### Buttons (always pills)
| Variant | Height | Padding | Font | Colors |
|---|---|---|---|---|
| Primary L | 56px | 16px 24px | 16px / 500 / -0.01em | paper: bg `--ink`, text `--paper` · night: bg `--on-night`, text `--ink` |
| Secondary L (night) | 56px | 16px 24px | same | bg `--glass` + `backdrop-filter: blur(8px)`, text `--on-night` |
| Secondary L (paper) | 56px | 16px 24px | same | bg `--paper-3`, text `--ink` |
| Small (nav) | 36px | 8px 16px | 14px / 500 | same rules as primary |

- `border-radius: 9999px`. No borders, no shadows, no icons except an optional `→` / `›`.
- Hover: background shifts one step (ink → `#2E2926`, cream → `#FFFFFF`), `transform: scale(1.02)`. Active: `scale(0.98)`.
- Same width for paired CTAs in the hero (Plasma sets both to equal width; it looks deliberate).

### Navigation (dynamic header)
- Layout: logo left, links centered, "Buy" small pill right. 14px / 500, gap `--s-8`. Height 64px desktop, 56px mobile. No indigo.
- `position: fixed; top: 0; inset-inline: 0; z-index: 50`.

**Three states**
| State | When | Look |
|---|---|---|
| `top` | scrollY < 8px | Transparent over the night hero, text `--on-night-2`, logo `--on-night`, Buy pill cream. No border. |
| `pinned` | scrolling **up** anywhere below the top | Visible. Over night sections: `--night` at 72% + `backdrop-filter: blur(12px)`, border `--line-night`. Over paper sections: `--paper` at 80% + blur 12px, border `--line`, text `--ink-2`, Buy pill ink. |
| `hidden` | scrolling **down** and scrollY > 80px | `transform: translateY(-100%)`. Stays in the DOM, still reachable by keyboard. |

**Behavior rules**
- Direction is decided by accumulated delta, not single events: hide after 8px of continuous downward scroll, show after 8px of continuous upward scroll. Prevents jitter on trackpads.
- Scroll listener is `passive` and throttled with `requestAnimationFrame`. Only toggle classes (`is-top`, `is-hidden`, `is-dark` / `is-light`); never write inline styles per frame.
- Tone (dark / light look) follows the section under the header: detect with an `IntersectionObserver` on sections with `data-tone="night"|"paper"`, rootMargin set to the header's 64px band. No scroll math for tone.
- Never hide when: the mobile menu is open, focus is inside the header (`:focus-within`), or the pointer is over it.
- At the very top it is always visible (`top` state), even after scrolling down and back.
- Clicking a nav anchor scrolls the page down, which hides the header; that is expected. Sections get `scroll-margin-top: 80px` so headings are not hidden behind it when it reappears.
- Transition: `transform var(--d-slow) var(--ease-out), background-color var(--d-base) var(--ease-out), border-color var(--d-base) var(--ease-out)`.
- `prefers-reduced-motion: reduce` → no slide; the header stays visible (`pinned` state only, tone switching still applies, instantly).
- Mobile: same behavior. The open menu is a full-height sheet in the current tone; body scroll is locked while open.

**Status in code (2026-12-21)**
- Done: the three states and all hide/show rules (`app.js`, shared by every page), `scroll-margin-top: 80px`, reduced motion. "Pinned" is the state with neither `is-top` nor `is-hidden`.
- Not yet, it comes with the tokens and tones: 64px / 56px height, centered links, the ink and cream Buy pill, `is-dark` / `is-light`. Until then the header keeps its current 48px (+ 1px border) light look; `top` is transparent with no border over the light hero.
- There is no mobile menu yet. Any element in the header with `aria-expanded="true"` already keeps it visible.
- `body` has `padding-top` equal to the header height on every page, because the story page would start under it on phones.

### Cards
- Radius: 24px (large section cards), 16px (inner cards, photos), 12px (small UI elements).
- Background tint for separation, not shadows. Border optional: `1px solid var(--line)`.
- Only product mockups get a shadow (they represent real windows):
  `box-shadow: 0 2px 6px rgba(17,14,14,.04), 0 24px 56px -8px rgba(17,14,14,.10);`

### Stats
Serif value (`--t-stat` or larger) above a 14px sans label in `--ink-3` / `--on-night-3`. Left-aligned, gap `--s-12` between items.

### Accordion (FAQ, "What goes online")
- Rows separated by `1px solid var(--line)`, padding 16px 0.
- Question: 14-16px / 500 `--ink`. Answer: 14px `--ink-2`, max 60ch.
- Indicator: thin `+` that rotates 45° to `×` (200ms, see motion).

### Tables (Tech specs)
- No boxes, no zebra stripes. Hairline rows. Term column 14px `--ink-3`, value 16px `--ink`.

### Keycaps (`Ctrl` `Shift` `Space`)
- 12px / 500, padding 2px 8px, radius 6px, bg `--paper`, `1px solid var(--line)`, subtle bottom border 2px. Ink color, not indigo.

### Product mockups
- Must match the real Windows app exactly. They are the only place `--signal`, `--signal-soft`, `--overrun` appear.
- The notch exists only inside mockups (never as a live element on the page). It is a black pill; on night backgrounds add a `0 0 0 1px var(--line-night)` ring.

### Video (home page hero)
- The original 12 s notch recording: `img/motif-notch.webm` + `.mp4`, 1600×900, silent. `autoplay muted loop playsinline preload="metadata"`, explicit width/height, radius 24px, page width, mockup shadow.
- Poster = the first frame as WebP (`img/motif-notch.webp`). On phones the frame is 46:45, cropped to the middle.
- It plays only while it is on screen and the tab is visible. `prefers-reduced-motion`: no autoplay, the poster with a 56px round play button; a click starts it with the browser's own controls.

### Month overview calendar (features page)
A calm example month, not a dense one. Full content width, under its heading.
- **Data:** about 60% of days filled, weekends mostly empty, max 2 chips a day, never "+N more". Task names max 14 characters and never cut. Every status appears; exactly one dropped item; Gym repeats on the same weekdays. Focus totals only on past days, short (`3h`, `2h 30m`); together with today they add up to the header's total.
- **Card:** radius 24px, 1px `--line`, padding 24px. Header: month, and `42 done · 39h focus` small and muted.
- **Day:** min height 116px (never under 104px), padding 12px, radius 12px, very light fill, 8px between days. No grid lines. Days outside the month: a very faded number only.
- **Chip:** height 24px, radius 8px, 1px hairline, 12px / 500, 6px status dot, 6px between chips. Done = muted dot and text; active = `--signal` dot on a soft `--signal` background; planned = hollow dot + muted time; dropped = muted, struck through; repeating = the repeat icon instead of a dot. No colored left edge.
- **Past days:** a 3px bar at the bottom, width = focus time / 4h, `--signal` at 35%.
- **Today:** the date in a 24px `--signal` circle, nothing else.
- **Legend:** one row under the calendar with the 5 statuses.
- **1060px and narrower:** only the current week, as a strip that scrolls sideways and opens on today (whole names do not fit seven columns there).

### Imagery
- Low saturation, warm, slightly dark. Real photo of Ahror (not AI-generated).
- Icons (if any): one set, 1.5px stroke, 20px, `--ink-3`. Prefer no icons in feature lists; let the headings speak.

---

## 8. Motion

```css
:root {
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);   /* Plasma's main curve (expo-out) */
  --ease-soft: cubic-bezier(0.22, 0.61, 0.36, 1);
  --d-fast: 150ms;  --d-base: 200ms;  --d-slow: 300ms;  --d-reveal: 600ms;
}
```

- Hover / press: `--d-base` + `--ease-out` on `background-color, color, transform`.
- Menus, accordions: `--d-slow` opacity + height.
- **Scroll reveal:** content blocks fade up once, `opacity 0 → 1` + `translateY(16px → 0)`, `--d-reveal` (600ms), `--ease-out`. Only opacity and transform: no scale, blur or sideways motion.
  - A block is a heading with its paragraph, a card, a product visual or video, a step, a stat row, a spec table, the FAQ group. Never single lines of text.
  - Blocks side by side in one row follow each other by 70ms, max 4 steps.
  - One shared `IntersectionObserver` in `app.js` (threshold 0.15, rootMargin `0px 0px -8% 0px`), then `unobserve`. The hidden start state exists only under `html.js-reveal`, which the script adds.
- Content must be visible without JS and when jumping to an anchor (`#faq`, `#pricing`). Reveal only blocks that are below the viewport on load; anything already in view, or reached by a jump or a restored scroll position, is shown immediately without animation.
- Hero: background fades in over 1.2s; heading appears with it. Nothing bounces, nothing loops, except the product video and small state dots inside product mockups.
- Header hide/show: `translateY(-100%)` ↔ `0`, `--d-slow` + `--ease-out` (see Navigation).
- `@media (prefers-reduced-motion: reduce)` → no transforms, no reveal, instant states.

---

## 9. Banned patterns

Do not ship any of these:
- Bold sans headlines; weights 600/700 in marketing text
- Pure white page background, pure black text
- Indigo/violet on CTAs, nav, headings, links or step numbers
- Colorful or animated gradients, gradient text, glow effects, glassmorphism cards (glass is allowed only for the secondary button on night)
- Emoji as icons; mixed icon sets
- Generic 3-column "icon + title + text" feature grids as the main feature presentation
- Heavy drop shadows on cards; `rounded-2xl` on everything regardless of size
- Fake testimonials, fake logos, fake user counts
- Vague copy ("Supercharge your productivity", "Unlock your potential")
- Scroll animations on every element; parallax; cursor effects
- Center-aligned long paragraphs (over 3 lines)
- More than one italic phrase per screen
- Text that explains the page itself ("The long version of the home page", "This page covers all of it", "Here are the essentials"), and small labels above a page heading that repeat its name. A page starts with its heading, then its content.

---

## 10. Accessibility and quality bar

- Contrast: body text ≥ 4.5:1, large display text ≥ 3:1. Verified 2026-12-20: `--ink` 14.2-16.9, `--ink-2` 6.2-6.8, `--ink-3` 4.8-5.2 on all paper tones; `--on-night` 16-18, `--on-night-2` 8.8-9.4, `--on-night-3` 5.8-6.0 on night tones; `--focus` 5.2 on paper. Re-check after any color change.
- Visible focus ring on every interactive element: `outline: 2px solid var(--focus); outline-offset: 3px`.
- Hit targets ≥ 44px on mobile.
- Mobile first check at 375px: hero heading max 3 lines, CTAs full width and stacked, carousel swipeable.
- Performance: no layout shift from fonts (size-adjust fallbacks), images in AVIF/WebP with explicit width/height, LCP < 2s.
- Every page: favicon, OG image (1200×630, uses the tokens), real `<title>` and description, 404 page in the same style.

---

## 11. Workflow for Claude Code

1. Implement tokens first (CSS custom properties in one `tokens.css`), then base typography, then components, then sections in the order of section 6.
2. One section at a time. After each section: screenshot at 1440px and 375px, compare against this file and the reference screenshots in `/references`, fix, then **stop and wait for confirmation**.
3. Any new value (color, size, radius, duration) must be added to this file first, then used.
4. At the end: critique pass as a senior product designer. List the 10 things that most look template-made or AI-generated, and fix them.
5. Keep a short `## Changelog` at the bottom of this file with dated one-line entries for every design decision change.

## Changelog
- 2026-12-20: Initial version, based on plasma.org study and the current motiif.one audit.
- 2026-12-20: Removed the live notch from the page (mockups only). Header is now dynamic: hides on scroll down, reappears on scroll up, tone follows the section underneath.
- 2026-12-21: Built the dynamic header (behavior only; the new look waits for the tokens, see Navigation > Status in code) and removed the live notch. Without the notch the hero starts 96px below the header (64px on phones), like the other pages.
- 2026-12-21: Google Sans Flex replaces the system font (and Inter in this file); Geist for product mockups. Scroll reveal on every page. The hero video is back under the buttons. Month overview calendar rebuilt (spec in section 7). Page-explaining text removed and banned.
- 2026-12-21: Removed the monitor mockup from the home page; the video right above it already shows the notch and the Command bar.
- 2026-12-21: New app icon "Plush m" (the app's DESIGN_SPEC §7.11): `icon.svg` is its flat small version (header, footer, favicon), `img/icon-160.webp` the plush render (hero, buy block, share image). FAQ answer and the guide's tray line describe the new icon.
- 2026-12-21: The navbar brand is the plush icon at 28px (`img/icon-160.webp`), like the app's sidebar; the footer and favicon keep the flat `icon.svg`.
