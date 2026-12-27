## Button

Three buttons, all 44px or higher.

- **Primary** (one per panel): Standard is a filled `accent` pill or 12px rounded button with `on-accent` text. Kids is `kids-fill` with `kids-on` text, a 3px `kids-line` outline and the hard shadow.
- **Large primary** (52px): "Explore in 3D" on a selected river.
- **Round icon button** (44px, 36px on phone): moon or sun, (i), zoom plus and minus. `surface` fill with an `ink` icon. Kids adds the outline and hard shadow. The (i) button is filled `ink` while its dialog is open.

Icons are 2.2px round-cap strokes, no tile behind them.

## SegmentedControl

A pill with 2 or 3 options, used for the chart period.

- Standard: 24h, 7d, 30d. The selected option is a filled `accent` pill with `on-accent` text. Quiet track in `surface-2`.
- Kids: only "1 hour" and "1 day". The selected option is `kids-fill`.

## Logo

The logo, placed straight on the map with no box behind it. Top left, 30px high on desktop and 18px on a phone.

- On the map screen it sits on the map, above the soft round glow (MapHero), so use the ink artwork (`assets/Logo/logo-ink.svg`), the same in Standard and Kids. Use the white artwork (`logo-white.svg`) only on dark areas such as Night.
- No shadow, outline or glow on the logo, in any mode.
- On a river screen the logo is replaced by RiverBar.
- Never put the logo in a white box and never add a tagline to it.

## TopControls

The three controls at the top right of every screen: the Kids mode switch, the day and night button, and the (i) About button. 16px from the screen edges, 10px apart.

- "Kids mode" is one on/off switch in a pill on `surface`. Off is Standard (`ink-3` track). On is Kids (`kids-fill` track). Changing it keeps the current screen: only the look changes. The browser keeps it for the next visit.
- The round button switches day and night, nothing else. It shows a moon in Day and a sun in Night. Until it is pressed, the page follows sunrise and sunset in BC. After that the visitor's choice stays until the page is closed.
- The (i) button opens one panel with the licences and what the data is. It is the same on every screen.
- Buttons are 44px. Do not add other controls here.

On a phone the switch, the moon and the (i) button stay in one row, 36px high, beside the logo or the river bar.

## RiverBar

The top-left box on river screens: a back button (‹ Map), a divider and the river name. 52px high, `surface`, `radius-md`, `panel` shadow.

- It replaces the logo on every screen after the map.
- In Kids the box has the 3px `kids-line` outline, `radius-kids` and the `kids-box` shadow.

## RiverLabel

The label next to a river pin on the map. Pressing it opens that river straight away: there is no card and no choice of mode.

- Default: `surface`, `radius-sm`, a white arrow in an `accent` circle. In Kids a plain chevron.
- Under the pointer, on keyboard focus, and just pressed: `ink` fill with a `surface` ring and circle. In Kids `kids-fill`.
- Pressing it makes it 5% smaller and sends out a ring from the pointer. The map then fades into the river. The camera does not move.
- In Standard one ring goes out from every name, once, shortly after the map opens. No ring or change of size under reduced motion.
- 48px high with `std-title`. On a phone 36px with `std-label`.
- In Kids the label has a 3px `kids-line` outline and the hard shadow.
- Labels are only river names. Town names on the map are plain text, never boxed.

## MapHero

The introduction on the left of the map screen: it says what the app does. Text sits straight on the map, over a soft round glow in `wash` that fades to nothing on every side. On a phone it is a band at the top. No box.

- First line `ink`, second line `accent`. Large heading 72px on desktop, body 18px. A tablet held upright has the text at the bottom.
- Sample copy here; the real text comes from the code.
- In Kids the heading is Nunito in `ink`, with a `kids-fill` line under the second line.
- Kids has no body text. **KidsSteps** takes its place: four pictures on a path (click a river name, follow the river in 3D, check water levels and flow, collect salmon stamps). Below 1024px they are in one row. On a phone on its side there is no room for them: the line "Tap any river name to start." takes their place. The map and river pictures (`public/guide`) are taken from the app.
- The first step is 50% bigger (25% in the row) with a `kids-line` frame like the river names, because it is the one to do now. Pressing it opens the Cowichan River.
- Both modes say "Click any river name to start." beside the Cowichan label, with an arrow (**MapCallout**). On a phone and in a small window the line is under the body text in Standard, and in the first step in Kids. It says "Tap" on a touch screen.
- **RiverPreview** (Standard): the river under the pointer, below the text: name, time, water level, flow rate and a small line of the level over 30 days. The callout fades out meanwhile. Not on a touch screen, a phone on its side or a screen held upright: there a tap opens the river.

- **River list**: in the place of the names on the map, under the text or beside it. It is there on a very small screen (the `listed` variant in `app/globals.css`), and on every screen when the map cannot be shown. Then a line says why.
- The soft wash is under the river names, the pins and the Mapbox logo.

## SceneControls

Small things that sit on the 3D scene.

- **Back to surface** and **Salmon** pills (white, 48px high).
- **Scroll hint**: white text and a moving arrow that dips into the water, in the middle of the bottom. It is a button that goes there. Mouse: "Scroll down to explore underwater" with the arrow below. Finger: "Swipe up to explore underwater" with the arrow above. Kids ends with "to meet the salmon!". The arrow stands still under reduced motion.
- **Note**: "Illustrative watershed · Not to scale" or "Illustrated fish · Not a live count", 12px white, bottom right on desktop, centred on a phone. Required wording, always visible.

The bottom of every scene fades to dark ink so the white text stays readable.

On a phone on its side the reading card and the chart start below the river bar, and the hint is to the right of the card. "Back to surface" is to the right of the salmon, or below them when the screen is narrower than 560px. What does not fit scrolls inside its panel.

On a phone the river bar and TopControls share one 36px row, the reading card sits above the scroll hint, and these have no Kids outline.

## InfoBar

The river screen's resting panel (Level 1 and Level 2). The same card in Standard and Kids: Kids changes only how the chart is drawn (bars and plain comparisons) and the fonts.

The latest observation card. Two cells separated by a hairline: Water level and Flow rate, each an icon, a label and a big tabular number with a small unit. Below, "Observed Dec 22 · 10:00 am PT" with a clock, then one primary button ("30-day trends" in Standard, "Compare" in Kids) and "Sample data" on the right.

Standard and Kids use the same card. Only the outline, shadow and button style differ. Never write "Live".

## StatusCard

The same card in every data state, never a blank space.

- **Loading**: grey bars where the numbers go and "Loading river data…".
- **Error**: warning icon, "Can't reach river data", a primary "Try again" button.
- **No readings**: clock icon, "No readings available", "Check again".
- **Missing value**: a dash in `ink-3` with a line saying which reading is missing. The other value stays.
- **Older reading**: from three hours, "Last reading 3 hours ago" with a 3px `ink` bar on the left. From two days it counts days.
- **Chart did not load**: the chart panel says "Can't load the chart", with "Try again" (ChartStatus).
- **Salmon did not load**: the salmon panel says "Can't load the salmon records.", with "Try again".
- **Zero flow**: shows 0 m³/s as a normal value.

## SpeciesPanel

The species selector, bottom left on the underwater scene. White text with no card: the species name ("Pink salmon") with a round chevron to fold it away, "Last recorded in 2015" and up to five round pictures with names. The first one is selected from the start. The selected one is larger, white, with a dark ring and a white ring. No source line here (it is in the Sources panel). When folded, only a "Salmon" pill remains. "Back to surface" is in the middle: at the bottom on desktop, above the species name on a phone.

## SalmonBook

Kids under water: "My salmon book" takes the place of the round pictures. A white card with one stamp for every species recorded in this river. The line above it says "Last recorded here in 2015".

- **Not met yet**: a dashed frame on `surface-2`.
- **Met**: a postage stamp, `accent` at 24% on `surface`, a little tilted, with a check mark. It lands with a small press, which stops under reduced motion.
- **Selected**: a white stamp on `ink`, straight.
- The top right counts the stamps ("3 of 5 stamps"). The line at the bottom says what is left, then "You met all five kinds of salmon!". A river with three species is complete at three.
- The salmon that is selected at the start gives the first stamp. Stamps stay when the river changes, until the page is closed.

## ChartPanel

Standard mode chart panel. Metric tabs (Water level, Flow rate) with a chevron to close, the current value as the one big number, the period switch, a single line chart and the place and "Sample data" footer.

- Line and end point are `accent` (3px line); the area under it is `accent` at 16%. Gridlines are dashed `line`. Axis text is `ink-3` 11px.
- The selected tab has a 2px `ink` outline, never a filled tile.
- Do not colour a rise or a fall.

Under the chart: the lowest and the highest reading with the day, and "Data table", closed at first. The table has every hour for 24h, and the lowest and highest of each day for 7d and 30d.

## WaterCompare

Kids water level: two blocks of water side by side, the real time of the earlier reading (for example "62 min ago") and "Now" (or "Yesterday" and "Today"). Each block has a wavy surface drawn in `ink`, filled with a soft `accent` gradient (darker for now). A dashed line carries the earlier level across, an up arrow shows the gain and a pill inside the new block says "+18.2 cm". Below, a soft yellow box compares the change with a real object ("About 2 five-dollar bills end to end!", with the picture and "×2"). Same picture for a rise and a fall. Between two ranges it shows a tape measure and "The water rose by 3.5 cm!" or "The water dropped by 3.5 cm!". The ranges are in `kidsText.ts`.

Numbers are `ink`, 800 weight. The wave and the gradient are the only decoration.

## FlowCompare

Kids flow rate: two horizontal bars for "How much water flows by in one second?", earlier and now, in litres. The earlier bar is `accent-bg` with an `accent` end mark; the new bar is solid `accent`, both with a soft stripe. Underneath, a soft yellow box says what the current flow could fill and how fast, from a 1 L bottle to a ball as wide as Science World's dome, and a second line says how the flow changed ("3,300 litres more per second than yesterday at this time."). If the earlier reading is missing, only the current flow and its comparison show. The ranges and sources are in `kidsText.ts`.

## GuideAccordion

The River guide dialog: a title with a close button and three accordions: "What is water level?", "What is flow rate?", "How to read salmon records", then "Sources and licences" and "Made by Shiho · Portfolio" as link rows. The map credits also have "Made by Shiho". One accordion is open at a time. Each opens to one sentence, a small line diagram in `ink` strokes (a gauge with a reference mark, a 1 m³ = 1,000 L cube, an example fish) and one more line. Rows are separated by `line` hairlines. Content is the same in Standard and Kids.

## SourcesPanel

Sources and licences. Each section sits in its own rounded box (surface-2, radius 12; Kids add the 2px ink outline). Desktop: Water level and flow rate beside Salmon records, then Map and Elevation side by side in one box with a line between them, then Software. Mobile: one column of boxes. Headings are 14px bold, lines 12px, links in accent bold with an external-link icon. It opens from the (i) button and the River guide, and is the same on every screen. Keep all required credits and licence names here, and keep Mapbox's own logo and attribution visible on the map.

## Scene

Colours for the map and the 3D scenes. They are soft and light: pale blue water, green land that gets slightly darker with height. The UI never uses these as fills; panels stay white (`surface`). The river line on the map is `accent`, 4px, with round caps.

Night keeps the same shapes and darkens the whole scene; the panels switch to the night tokens.

## Cover
