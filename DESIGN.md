# Design: nextwave

nextwave should read like a human-edited data publication — closer to Our
World in Data or a newspaper interactive than to an analytics dashboard.
The previous "civic timetable" system was replaced in December 2026 because
it felt machine-assembled: uniform 11–12px type, identical bordered boxes,
a cold gray-blue palette, and a homepage that opened with filters and a
table before explaining anything.

## Principles

1. **Reading first.** Body text is 15–16px with generous line-height.
   Headlines use a real scale (44 / 36 / 28 / 22 / 18) so hierarchy is
   visible at a glance. Chinese text gets slightly looser leading and is
   never letter-spaced.
2. **Story before controls.** The front page opens with a plain-language
   headline and lede — what this atlas is, what the current edition
   contains, how to read the scores — and only then the ledger.
3. **Warmth through restraint.** Warm paper ground (`#faf7f0`), warm ink
   (`#26211a`), one deep-green accent (`#1c5c40`) for links and focus.
   Color otherwise belongs to the data: the six exposure tiers keep their
   calibrated inks from `@nextwave/shared`.
4. **Whitespace is structure.** Sections are separated by space and a
   single rule (often a 2px ink rule, newspaper style), not nested cards.
   Chips and badges are used sparingly; barrier tags and counts are plain
   words and figures.
5. **Serif headlines, humanist body, mono for machines.** Headlines and
   the wordmark use a system serif stack (Georgia / Songti SC / Noto Serif
   SC — no extra download). Body is Atkinson Hyperlegible Next with a CJK
   sans stack. JetBrains Mono appears only for codes, hashes, API paths,
   and figures that must align.
6. **Honest data, plainly labeled.** Every score traces to a source;
   unverified occupations stay visibly dashed with a submission invitation.
   Tier meaning is never carried by color alone: pattern swatch + tier
   code + bilingual label + numeric score, always together.
7. **Accessibility is the floor.** WCAG AA contrast, visible focus rings,
   full keyboard paths (`/` and `⌘K` focus search, Enter/Space open a row,
   Escape closes overlays), `prefers-reduced-motion` honored, no
   horizontal overflow at 390px.

## Tokens

Defined in `apps/web/src/index.css` (Tailwind v4 `@theme` for the type
scale, CSS variables for color):

- Ground `#faf7f0`, surface `#fffdf7`, subtle `#f3eee1`
- Ink `#26211a`, secondary `#4d463b`, muted `#655c4e`
- Hairline `#e2dac7`, strong border `#bfb193`
- Accent `#1c5c40`, accent-soft `#e6efe7`, sorted-column tint `#f5eedd`
- Type: 13 captions / 15 secondary / 16 body / 18 ledes / 22 / 28 / 36 /
  44 headlines

## Layout

- **Masthead:** paper background, serif lowercase wordmark with a plain
  subtitle, text-link navigation (active = green underline), pill search,
  double rule underneath.
- **Front page:** narrative intro, then filter rail (quiet list, active
  item marked with a green bar) beside the distribution summary, a
  footnote-style API/RSS strip, and the occupation ledger. Table headers
  sit on a 2px ink rule; rows breathe (15px titles, roomy padding).
- **Secondary pages** (submit, subscribe, API, sources): 1100px column,
  serif page headline, 16px lede, rule-topped sections, 44px form inputs.
- **Drawer:** paper surface, serif occupation title, sections divided by
  rules; citations keep their excerpts in a soft warm block.

## Don'ts

- No dark dashboard chrome, decorative gradients, glows, or KPI tiles.
- No uppercase kickers above headings; lead with the heading.
- No mono font for prose; no chips where plain words work.
- Never capitalize `nextwave`.
- Never invent a score, salary, or layoff figure to fill a gap.
