# Strapivo Website
Static marketing site for Strapivo with an AI-gated CMS — no database, GitHub as data store, Claude as the approval layer.

## How we work here
Standard session protocol applies. On `checkpoint`: update files, banana-hunt until two clean rounds. On `resume`: read this file + TASKS.md, report where we left off and what's next.

## Current focus
Site is live and public on Vercel (`strapivo-website`, prod READY) at https://strapivo.com — `VERCEL_TOKEN` is set and the GitHub Actions deploy runs on push to `main`. Responsive pass complete across all sections. Legal pages COMPLETE and live: Imprint (`/imprint`), Privacy Policy (`/privacy`), Terms (`/terms`), plus a consent banner (`consent.js`) that gates PostHog (opted-out by default) with a "Cookie settings" control to withdraw consent. No separate cookie policy — covered in the Privacy Policy. Remaining infra (all gated on secrets only the user can provide): set Vercel env vars, register the GitHub + Telegram webhooks, end-to-end CMS smoke test.

## Tasks
See [TASKS.md](TASKS.md) — Active section is the source of truth for what's next.

## Mini-brains
- [memory/cms-architecture.md](memory/cms-architecture.md) — how the CMS works end-to-end, file structure, design decisions
- [memory/infra-status.md](memory/infra-status.md) — what's built, what's not, key identifiers (repo, Vercel scope, domain)
- [memory/env-vars.md](memory/env-vars.md) — all environment variables needed, status of each, webhook registration commands

## Website v3 (`v3/13b-sketchbook`) Deterministic Design & Copy Rules
Every agent editing `v3/13b-sketchbook/` MUST read `v3/13b-sketchbook/ink.css` first and follow these rules without exception:

### Visual & Component System (strictly native to `ink.css` + `ink.js`)
- **Palette:** Cool paper `#F6F9FB` (`var(--paper)` with `var(--grain)`), ink `#0A0A0A` (`var(--ink)`), soft ink `#49525C` (`var(--soft)`), Strapivo azure `#006FD1` (`var(--az)` / hover `#0059AB`), red dot `#D2452F` (`var(--red)`), and the soft blue section wash (`#E3EFFA` / `rgba(0, 111, 209, 0.11)`) used in the MCP Q&A strip and Strategic Memory band.
- **Typography:**
  - `Inter` (`font-weight: 500` on `h1`/`h2`/`h3`, `400` on body) is the only prose and heading font.
  - `Nanum Pen Script` (`.hand`, typically in `var(--az)`) is for handwritten margin notes, diagram labels, and subtle callouts.
  - `JetBrains Mono` (`.mono`) is ONLY for tiny metadata (timestamps, footer copyright, small system labels). NEVER use monospace `01` / `02` / `03` numbered editorial columns.
- **Buttons:** Use ONLY the native `.btn` (solid azure, organic border-radius, NO drop-shadow, NO border) and `.btn.line` with `data-ink="box"` (hand-drawn outline via `ink.js`). NEVER invent custom button shadows, borders, sizes, or pill badges.
- **Lines, Borders & Dividers:** NEVER use straight CSS hairlines (`border-top: 1px solid ...`, `<hr>`, or CSS `border-radius: 999px` hairline pills). Every box, underline, divider, arrow, pill outline, and icon uses `ink.js` (`data-ink="box"`, `data-ink="under"`, `data-ink="rule"`, or `I.stage(...)`).
- **Illustrations:** Preserve signature hand-drawn `ink.js` motifs (such as the animated blue Vivo ring, 3x Hero ambient ink dots, and the Strategic Memory padlock) unless Paris explicitly asks to remove a specific motif.

### Copy & Content Guardrails
- **Zero em dashes** (`—`, `&mdash;`, `&#8212;`) anywhere in HTML, CSS, or JS.
- **Zero `mailto:` links:** Every conversation, demo, or pilot CTA opens the Sketchbook modal (`data-modal-plan`).
- **Names & spelling:** `Mathias Maisberger` (one `t`, 8 years as Senior Product Engineer on the Strategyzer platform), `Rapid Visual` (always two words, linked to `https://rapidvisual.ai`, started in 2024 by the same founding team, now evolved into Strapivo). Never mention `Alex Osterwalder`, `Fennowick`, or any AI provider name.
- **SDS wording:** Never use `remain`, `mandate`, `new version of the strategy`, `KPIs`, or `OKRs`. Five stances and colors: `Hold` (yellow), `Adapt` (blue), `Pivot` (red), `Take advantage` (green), `Not yet` (gray).
- **Hosting & scope:** Say `"EU-only, or in the USA."` and `"thousands of sources"`. Never state seat numbers or pen-test claims.

### Workflow & Repo Safety
- **NEVER touch `v3/13-sketchbook/`** (frozen reference).
- **NEVER commit, push, or deploy** without Paris's explicit approval after showing 1440px verification screenshots in chat.
- Fast-forward only on `origin/main` (never include local commit `add83b3`, never force-push).
