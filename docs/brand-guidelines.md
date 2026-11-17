# Brand Guidelines v1.0 — Steady (working name for the AI Wealth Companion)

> Last updated: 2026-11-16
> Status: Draft
> Source: AI_Wealth_Companion_Blueprint.docx (v4)

## Quick Reference

| Element | Value |
|---------|-------|
| Primary Color | #0F4C45 |
| Secondary Color | #C8793A |
| Accent Color | #2E7D5B |
| Primary Font | Inter |
| Heading Font | Fraunces |
| Voice | Calm, Plain, Honest |

Positioning: a companion, not a robo-advisor. It never holds or moves money. It tells you the few things that matter, in plain words, with its working one tap away. Silence is a feature.

---

## 1. Color Palette

### Primary Colors

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Deep Teal | #0F4C45 | rgb(15,76,69) | Primary actions, headings, the one-action card |
| Teal Dark | #0A3631 | rgb(10,54,49) | Hover and pressed states |
| Teal Light | #D8E8E4 | rgb(216,232,228) | Soft fills, selected states |

### Secondary Colors

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Clay | #C8793A | rgb(200,121,58) | Highlights, the Stretch status, warm accents |
| Clay Dark | #8F4F1F | rgb(143,79,31) | Clay text on light backgrounds |
| Clay Light | #F6E4D3 | rgb(246,228,211) | Soft clay fills |

### Accent Colors

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Funded Green | #2E7D5B | rgb(46,125,91) | Funded and on-track states, progress |
| Green Light | #DDEFE6 | rgb(221,239,230) | Soft success fills |

### Neutral Palette

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Paper | #FAF8F4 | rgb(250,248,244) | Page background (warm, never pure white) |
| Surface | #FFFFFF | rgb(255,255,255) | Cards |
| Ink | #16211F | rgb(22,33,31) | Body text and numbers |
| Ink Muted | #5A6865 | rgb(90,104,101) | Captions, freshness stamps |
| Line | #E4E0D8 | rgb(228,224,216) | Dividers, card borders |

### Semantic Colors

| State | Hex | Usage |
|-------|-----|-------|
| Funded | #2E7D5B | Goal fully funded |
| On track | #2F6F8F | Goal on pace |
| Stretch | #B9722C | Goal needs more than the current pace |
| Not feasible | #B4472F | Goal not feasible as set; levers shown |
| Info | #2F6F8F | Neutral information, User-entered tag |

### Accessibility

- Ink on Paper: above 14:1 (AAA).
- Deep Teal on Paper: above 8:1 (AAA).
- Status colors are never the only signal: each carries a label and an icon.
- Minimum body size 16px, touch targets 44px.

---

## 2. Typography

```css
--font-heading: 'Fraunces', Georgia, serif;
--font-body: 'Inter', system-ui, -apple-system, sans-serif;
--font-mono: 'JetBrains Mono', ui-monospace, monospace;
```

Fraunces is used for headlines and the big numbers, so the home screen reads like a letter, not a trading terminal. Inter is used for everything else. Numbers use tabular figures. Monospace appears only inside the Working layer.

| Element | Desktop | Mobile | Weight |
|---------|---------|--------|--------|
| Display number | 56px | 40px | 500 |
| H1 headline | 36px | 28px | 500 |
| H2 | 24px | 20px | 500 |
| Body | 16px | 16px | 400 |
| Small | 14px | 14px | 400 |
| Freshness stamp | 12px | 12px | 500 |

---

## 3. Voice

**Calm, plain, honest.** It sounds like a sensible friend who happens to be good with money.

| Do | Don't |
|----|-------|
| "Your money grew about 11% a year." | "Your XIRR is 11.2%." |
| "I don't know. This one needs a CA." | Guess on tax edge cases |
| "Not feasible as set. Here are three levers." | Soften a shortfall |
| "Nothing to do this week." | Invent an action to look useful |
| "Reported: the RBI named crude as the driver." | "Markets fell because of crude." |

Rules from the blueprint, applied to words:
- Headline, number, reason, action in about 40 words.
- One action per brief at most. Silence is a valid answer.
- Never promise a return. Always a range: conservative, base, optimistic.
- Jargon only with a one-line explanation.
- No judgement about spending. Show what each choice costs.
- Never say "buy" about a single stock, fund or property.

---

## 4. Messaging

**Tagline:** Under fifteen minutes a week. Still in control.

**Pillars**
1. One honest picture: every asset and liability, reported and cautious views side by side.
2. Built around your targets: every rupee has a job.
3. Quiet by default: one brief, rare alerts.
4. Show the working: every number is computed, dated and sourced.

---

## 5. Visual Identity

- **Feel:** warm paper, deep teal, generous whitespace, one focal card per screen.
- **Logo:** a wordmark in Fraunces with a small level-line mark: two horizontal strokes, the lower one slightly shorter, meaning balance and steadiness.
- **Shape:** 14px card radius, 999px pills for status chips, 1px Line borders instead of heavy shadows.
- **Motion:** 150-200ms, ease-out, progress bars fill once on load. Respect reduced motion.
- **Icons:** 1.5px outlined, rounded caps (Lucide).
- **Charts:** one series colored, the rest muted. Direct labels, no legends where avoidable.

### Status chips

| Status | Color | Icon |
|--------|-------|------|
| Funded | Funded Green | check |
| On track | On track blue | trend-up |
| Stretch | Stretch amber | gauge |
| Not feasible | Not feasible red | alert |

### Confidence and freshness

- Confidence chip: High, Medium or Low.
- Valuation tags: Live, Statement (date), Estimated (date, method), User-entered.
- Driver labels: Reported, Coincident, Unknown.

---

## 6. Layers of detail

| Layer | Shows | Reached by |
|-------|-------|-----------|
| Glance | Goal status, net worth, the one action | Home |
| Brief | Weekly brief, daily digest | Tab |
| Why | Reasons, drivers, sources, confidence | One tap |
| Working | Formulas, assumptions, raw numbers, tool log | Second tap |
