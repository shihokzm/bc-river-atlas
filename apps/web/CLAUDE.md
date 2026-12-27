# apps/web: working rules for Claude Code

This is the Next.js front end of BC River Atlas (Next.js App Router, Tailwind v4, Mapbox GL JS 3.33.0, Three.js, GSAP ScrollTrigger, Recharts). The design is in `design/` (read `design/design-system.md` first).

## The owner writes the logic. You write the look.

- Do NOT change the data flow or state in `app/page.tsx`: fetching (`fetchLatest`, `fetchRange`, `fetchSpecies`), `stationNumber`, `focus`, `entered`, `progress`, `scroll`, `selectedSpecies`, the GSAP ScrollTrigger. If a visual change needs a new prop or state, stop and say what you need. Do not edit it yourself.
- Do NOT touch `apps/api`, `supabase/`, `.github/`, `public/map/*.json`, `public/licenses/`.
- Do NOT touch the internals of `components/map` and `components/river` (Mapbox style and Three.js). Props may be added only when asked.
- Components for the look take props and draw. No fetching inside them.

## Who writes what

The owner is using this project to learn, so the split matters.

Owner writes (do not write these, even if it looks quick; explain or review if asked):

- custom hooks: `useStationData` (fetching and loading/error state), `useRiverScroll` (ScrollTrigger, scroll and progress)
- the Context for mode (standard/kids) and theme (day/night) and its handlers
- wiring in `app/page.tsx`: which state goes to which component, what happens on click
- logic that is not drawing: choosing the chart period (24h, 7d, 30d), and the numbers for the Kids comparisons (for example "Up 18 cm in a day") as plain functions with tests
- tests and accessibility logic (keyboard, reduced motion) unless asked

Claude Code writes (the owner reviews every diff):

- CSS, Tailwind setup, tokens, fonts, icons
- presentational components: props in, markup out (cards, panels, buttons, the chart's look, dialogs, status cards)
- the Recharts styling (colours, axes, tooltip), not the data
- `className` in `app/page.tsx` when it only changes the look (position, size, spacing). State, handlers and which props go where stay with the owner

When you build a component, list its props in your report so the owner can wire it. If the owner asks "how does this work", explain in plain words and point to the file and line. Do not rewrite the owner's code unless asked; suggest changes as a short diff.

## Never read or print secrets

- Do not open `.env*` files. Do not print environment values. If a value is missing, say which variable name is missing.
- Never commit `.env*` (only `.env.example`, names without values).

## Rules from the design

- Colours, fonts, sizes, radius and shadows come from `design/tokens.json`. Do not invent values. Day and Night are the only themes. Standard and Kids are modes.
- Text: Standard uses Figtree, Kids uses Nunito. The logo is a supplied SVG (Chango outlines): never type it as text, no shadow, no outline.
- Icons: use the supplied SVGs in `design/icons`. Do not draw new icons. Line icons use `currentColor`. (`check` and `sparkle` are the approved additions: they are only in `ui-icons.tsx`.)
- Exception: salmon pictures are `public/salmon/*.svg`, side views of the 3D models in `components/river` (`fishMesh`). Do not use `design/icons/Salmon`. If the models change, export these again.
- No decoration the design does not show: no extra headings, hints, icon tiles, dashed frames (only the salmon book has them), em dashes in copy.
- Required wording exactly: "Latest observation" (never "Live"), "Illustrative watershed · Not to scale", "Illustrated fish · Not a live count", "Data Source: Environment and Climate Change Canada", "Salmon counts: Fisheries and Oceans Canada.".
- Missing values show the same dash the app already uses (see `InfoBar.tsx`). A real 0 stays 0 (use `??`, not `||`).
- Use `new Date()` only inside effects (cacheComponents).
- Respect `prefers-reduced-motion`.

## Working method

- Read `node_modules/next/dist/docs/` for anything Next.js specific before writing it (this Next.js version has breaking changes).
- Work in small steps. Run `pnpm install` once at the repo root first. After each step run, from `apps/web`: `pnpm exec tsc --noEmit`, `pnpm lint` and `pnpm build`, and fix what you broke. (There is no `typecheck` script in this package.)
- Commit one step at a time with a clear message. Push only to the branch you are working on (`feat/redesign` or a branch made from it). Never push to `main`. Never merge or open a pull request unless asked.
- You run in the cloud and have no `.env` files and no API keys. Do not ask for them. Pages that need the API or Mapbox cannot be tested there; say so instead of guessing.
- After each step, list the files changed and anything you were unsure about. If you are not sure, say so. Do not guess.
