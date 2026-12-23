# BC River Atlas

An interactive 3D atlas of BC rivers: water level, discharge and salmon records, with a Standard mode and a Kids mode over the same data. This is the design system for the map screen and the screens after it. Desktop and phone layouts, Standard and Kids, Day and Night.

## Content fundamentals

- English, plain and short. Say what the data is: "Water level", "Discharge", "Latest observation · Dec 11, 2026 · 16:20 UTC".
- Never write "Live". Always "Latest observation" with the UTC time.
- Required wording, exactly: "Illustrative watershed · Not to scale" and "Illustrative fish · not an observation or population count".
- Required credits: "Data Source: Environment and Climate Change Canada", "Salmon counts: Fisheries and Oceans Canada.", the Mapbox logo, and a "Sources & licences" dialog in About.
- Kids mode uses the same cards as Standard. Only the charts change: plain comparisons such as "Up 18 cm in a day". Short words, no baby talk.
- Do not add anything for decoration: no extra headings, hints, icon tiles or dashed frames.

## Visual foundations

- **Small UI over a big scene.** Panels never cover more than a corner. Sizes: river bar 52px high, buttons 44px, panels 360 to 400px wide, all 16px (`space-4`) from the screen edge.
- **Information in levels.** Level 1 is one number or one question (`ink`, `std-hero` or `kids-question`). Level 2 is supporting data (`ink-2`, `std-body`). Level 3 is meta (`ink-3`, `std-meta`: time, source, units). Everything else is behind a button.
- **Colour.** Teal system: `accent` for Standard actions and selection, `kids-fill` yellow for Kids. The palette is fixed: no other hues in the UI. Do not use red or green to show a rise or fall.
- **Light** is switched by one button (day and night). There is no menu.
- **Standard** panels are `surface` with `radius-md` and a soft `panel` shadow. **Kids** boxes are `surface` with a 3px `kids-line` outline, `radius-kids` and the hard `kids-box` shadow; yellow marks the tag, the selected choice and the primary action.
- **Type.** Standard: Figtree (headings 650, body 450, buttons 650). Kids: Nunito (headings 800, body 550, buttons 750). Numbers use tabular figures. The logo is Chango, drawn as outlines.
- **Day and Night** are two themes of the same tokens (`day`, `night`). Text is 4.5:1 or better in both.
- **Motion** is minimal and stops under reduced motion.

## Iconography

The icon set is supplied as files under `assets/UI`, `Map`, `Kids`, `Salmon` and `River-guide`. Use them as they are: 2px-class round-cap strokes in `ink` (`#10302F`), no filled tile behind them, and `currentColor` when embedded inline. Fish and the 3D scenes are drawn in code.

## Components

- **Navigation**: Logo, TopControls, RiverBar, RiverLabel, MapHero, SceneControls.
- **Actions**: Button, SegmentedControl.
- **Cards**: InfoBar (latest observation), StatusCard (loading, error, missing, older, zero), SpeciesPanel.
- **Charts**: ChartPanel (Standard line chart), WaterCompare and FlowCompare (Kids).
- **Dialogs**: GuideAccordion, SourcesPanel.
- **Illustration**: Scene (map and scene colours). Icons, salmon and guide diagrams are the supplied SVG files under `assets/`.

Each README states its rules. Colours, type styles, spacing, radius and shadows are in `tokens.json`.

## Scene colours

The map and 3D scenes use soft, light colours (`sea-*`, `land-*`, `water-*`, `tree`, `rock`). They match the map direction: pale blue sea, light green land, one teal river line (`accent`). Panels stay white on top. Night darkens the scene (`sky-night`, `water-night`) and switches the UI tokens.

## Fonts

Figtree (Standard), Nunito (Kids), Chango (logo only, drawn as outlines). Sizes in use: 11 axis, 12 notes, 13 captions, 14 body, 15 buttons, 17 titles, 20 dialog titles, 32 to 36 big numbers.

## Usage rules

1. Text on `surface` is `ink`, `ink-2` or `ink-3` only.
2. Text on `kids-fill` is `kids-on`.
3. Text on a filled `accent` is `on-accent`.
4. One accent action per panel.
5. The map, pins and 3D scenes are drawn by Mapbox and Three.js, not by this system. Keep Mapbox's own logo and attribution visible at the bottom.
