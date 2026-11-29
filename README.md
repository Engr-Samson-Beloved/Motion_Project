# Motion_Project

For the agreed product direction, delivery milestones and success measures, see
[the conversational motion design product plan](PRODUCT_PLAN.md).

The homepage now offers six remixable video ideas. Selecting one opens its
editable scene plan in `/studio`; the original composition showcase lives at
`/showcase`. Run `pnpm dev` to start the simple creator at `localhost:5173` and
the professional Remotion timeline at `localhost:3001`. The local creator UI
has a switch to the professional timeline. Run `pnpm pro` to start only the
timeline, or `pnpm web` to start only the creator UI. The professional timeline
is a local development tool and is not part of the deployed static site.
The creator automatically saves each successful AI result as a numbered draft.
**My drafts** opens earlier versions. The open working session, including unsent
brief text, is restored after a refresh in the same browser. These local saves
do not sync between devices or survive cleared browser storage. Generation in
progress stops if the page closes; the brief is restored so it can be retried.
For an AI-created draft, use **Edit timeline** inside the creator UI to change
that draft's scenes and timing. Remotion Studio opens repository compositions;
it does not automatically load a browser-generated draft.

Motion graphics built with [Remotion](https://remotion.dev) — video authored as React
components and rendered frame by frame.

## The core idea

A video here is not a timeline file. It is a React component that is re-rendered once
per frame. The only input that changes between frames is the frame number:

```tsx
const frame = useCurrentFrame();   // 0, 1, 2, ... 149
```

Your job is to answer one question: **given frame N, what does the picture look like?**
Remotion calls your component once per frame, screenshots each result, and encodes the
sequence into a video. Animation is therefore just math — mapping a frame number onto a
position, an opacity, a scale.

Two helpers do nearly all the work:

| Helper | What it does | Feels like |
|---|---|---|
| `interpolate(frame, [0, 30], [0, 1])` | Straight-line map from a frame range to a value range | Linear, mechanical |
| `spring({frame, fps})` | Physics-based settle from 0 to 1 | Natural, weighted |

`interpolate` is right for fades and slow drifts. `spring` is right for anything that
should feel like it has mass — entrances, pops, slides.

## File map

```
src/
  index.ts           Entry point. Hands Root.tsx to Remotion. Never needs editing.
  registry.ts        Every composition declared once: size, fps, duration, default
                     props, and the gallery's title, blurb and poster frame.
                     Adding a piece here registers it everywhere. Start here.
  Root.tsx           Maps the registry into <Composition> tags for the CLI.
  WelcomeScreen.tsx  5s welcome title card.
  TextMotion.tsx     4s text reveal.
  LowerThird.tsx     3s broadcast name tag.
  CinemaProbe.tsx    A/B rig for the cinema toolkit. Not a deliverable.
  index.css          Tailwind entry.
  CharacterSheet.tsx One walk cycle at 8 phases. The rig's verification still.
  CharacterLab.tsx   The rig moving: walk, blend, wave. 180 frames.
  lib/cinema/        Brand-agnostic film-look toolkit (see below).
  lib/character/     Jointed 2D character rig and its motion cycles.
  skng/              SkoolConnectNG brand system, scenes and films.
    reel/            Vertical 9:16 cut.
    pulse/           Vertical 60s cut, beat-locked, built from product assets.
    story/           16:9 90s awareness film. Its own palette — see below.
    together/        9:16 30s character-led piece. No product UI.
    tour/            9:16 38s light-mode product tour, from real captures.
    install/         9:16 36s "Add to Home Screen" explainer. iOS drawn, not
                     captured: chrome, share sheet, keyboard, home screen.
    month/           9:16 16s monthly post, plus its still. Re-pointed by one
                     constant; the calendar is computed, not typeset.
    verified/        9:16 30s fast cut. Dark. Sixteen cards of type; the
                     camera steadies as the film goes on, and that is the
                     argument.
    update/          9:16 30s monthly community update. Light. The member
                     count drawn as that many countable dots.
    three/           3D scenes.
public/
  skng-logo.png      The mark on its own. 512x512, 73% transparent.
  skng-lockup-*.png  The full lockup, dark and light. 3375x3375, ~97% transparent.
  bed.mp3            60s music bed at 100 BPM. Beat = 18 frames at 30fps.
  bed90.mp3          90s arranged bed at 120 BPM, for the story film.
  bed30.mp3          30s arranged bed at 120 BPM, for SameQuestion.
  bed38.mp3          38s arranged bed at 120 BPM, for CampusTour.
  bed36.mp3          36s arranged bed at 120 BPM, for AddToHome.
  bed16.mp3          16s arranged bed at 120 BPM, for NewMonth.
  bed-verified.mp3   30s arranged bed at 120 BPM, for Verified. The only bed
                     that uses `tension`, and the reason the parameter exists.
  bed-update.mp3     30s arranged bed at 120 BPM, for MonthlyUpdate. Named for
                     the piece because bed30.mp3 is SameQuestion's.
  screens/           Captured app screens (gitignored). See its README.
  screens/raw/       Untouched captures before patch-screens.js, and any
                     supplied reference art. The two install posters live here.
scripts/
  lib/synth.js       Deterministic music-bed synthesiser. Beds are arrangements.
  lib/png.js         Minimal PNG decode/encode. Alpha boxes, colour probes, fills.
  measure-png.js     Alpha bounding box of a PNG, as canvas fractions.
  make-bed90.js      Arrangement for public/bed90.mp3.
  make-bed30.js      Arrangement for public/bed30.mp3.
  make-bed38.js      Arrangement for public/bed38.mp3.
  make-bed36.js      Arrangement for public/bed36.mp3.
  vo-sheet.js        Voice-over cue sheet from src/skng/story/script.ts.
  capture-screens.js Screenshots the running app into public/screens/.
  probe-screens.js   Geometry and colour of the captures, before using them.
  patch-screens.js   Measures the screen inside each mockup; paints out the
                     capture tool's floating widget. Run after any re-capture.
  restore-binaries.ps1  Undoes the file infector. Run before long renders.
  analyze-ref.js     Reference image/video analyzer. See "References" below.
  check-assets.js    Fails the build if a bed or a logo is missing from public/.
web/
  index.html         Shell for the gallery app.
  main.tsx           Mounts it.
  app.tsx            The gallery grid, and a detail page per composition.
  styles.css         Its styling, on the story film's dark palette.
remotion.config.ts   Bundler + render settings.
vite.config.mts      The gallery's build. Points publicDir at public/, so
                     staticFile() resolves to the same files the CLI sees.
vercel.json          Static deploy, plus the SPA fallback for /c/<id>.
```

`registry.ts` is the spec sheet — change a video's dimensions or length there. The
component files are the artwork — change how things look and move there.

## Compositions

### WelcomeScreen — 1920x1080, 150 frames (5s)

| Frames | Beat |
|---|---|
| 0–30 | Background blooms in: two drifting radial pools, blue and violet, over near-black |
| 6–51 | Circular badge springs in with slight overshoot, showing the brand initial |
| 6–150 | Conic-gradient ring rotates continuously behind the badge |
| 26–~80 | Title reveals letter by letter, 3-frame stagger, each rising 80px through a blur |
| 66–102 | Gradient rule wipes out; tagline rises and fades in |
| 82–112 | Brand lockup fades in, letterspaced caps |
| 134–150 | Everything fades out together |

Props: `title`, `tagline`, `brand`.

### TextMotion — 1920x1080, 120 frames (4s)

| Frames | Beat |
|---|---|
| 0–32 | Title words spring in, staggered 4 frames apart, rising 90px through a blur |
| 22–52 | Gradient rule wipes out horizontally |
| 34–62 | Subtitle rises and fades in |
| 0–120 | Slow 1.0 → 1.06 push-in across the whole scene |
| 106–120 | Shared exit fade |

Props: `title`, `subtitle`.

### LowerThird — 1920x1080, 90 frames (3s)

A broadcast-style name/role tag anchored bottom-left, designed to sit over footage.

| Frames | Beat |
|---|---|
| 0–24 | Accent bar grows upward from the baseline (`scaleY`, origin bottom) |
| 4–34 | Panel expands rightward from the bar (`scaleX`, origin left) |
| 12–44 | Name wipes in left-to-right behind a hard `clip-path` edge |
| 24–54 | Role wipes in the same way, delayed |
| 70–90 | Lockup slides 70px left and fades out |

Props: `name`, `role`.

The type counter-scales against the panel's `scaleX` so the panel can expand without
stretching the letterforms — the reveal is a clip, not a squash.

## How to use it

### Professional design loop

```bash
pnpm pro
```

Opens Remotion Studio at `localhost:3001`. Scrub the timeline to inspect any frame,
edit props live in the right-hand panel, and save a file to hot-reload the preview.

### Render to a file

```bash
npx remotion render WelcomeScreen out/welcome.mp4
npx remotion render TextMotion out/text.mp4
```

`out/` is gitignored. Add `--props='{"title":"..."}'` to render a variant without
editing code.

### Before committing

```bash
npm run lint     # eslint + tsc, across src/ and web/
```

### The gallery — `web/`

Studio is the authoring loop and needs a terminal. The gallery is the same
compositions on a URL, for everyone who does not have the repo:

```bash
npm run web       # vite dev server, localhost:5173
npm run build     # check-assets, then a static build into dist/
npm run preview   # serve that build, localhost:4173
```

It is a Vite SPA rather than Next.js because every part of it is browser-only —
`@remotion/player` scrubs in the browser, and nothing here needs a server to
render. `publicDir` points at this repo's `public/`, which is what makes the
compositions work unchanged: with no `remotion_staticBase` set, `staticFile()`
returns `/bed90.mp3`, and that is exactly where Vite serves it.

Three things worth knowing before editing it:

**One registry, two consumers.** `src/registry.ts` is read by `Root.tsx` for the
CLI and by `web/app.tsx` for the gallery. Before it existed the list was twenty-
one hand-written tags in `Root.tsx`, which was fine with one consumer and is not
with two — a second hand-kept copy drifts, and the drift shows up as a piece
that renders locally and is missing from the deployed page.

**`CinemaProbe` is lazy, and has to be.** It is the only composition that pulls
in three.js and `@react-three/postprocessing`, which is two thirds of the app's
JavaScript for a rig the README calls "not a deliverable". It uses Remotion's
`lazyComponent` rather than `React.lazy`: the CLI awaits `lazyComponent` before
starting a render pass, where a suspended subtree *during* a pass yields blank
frames and a green exit code. Splitting it took the first load from 474 kB
gzipped to 209 kB.

**`npm run build` is the gallery now**, not `remotion bundle`. That moved to
`npm run bundle`. `build` first runs `scripts/check-assets.js`, which exists
because of a specific way this project breaks: the beds are generated into
`public/` by `make-bed*.js`, so it is entirely possible to render a piece
locally, be happy with it, and commit everything except the bed it depends on.
Nothing fails — `tsc` passes, the CLI renders, Studio plays — and the first sign
of trouble is a deployed page playing a film in silence. `staticFile()` is a
runtime lookup, so only a build-time check can catch it.

**One composition does not survive the browser: `CinemaProbe`.** It is the only
piece importing `@remotion/transitions`, and its three shader presentations —
`linearBlur`, `zoomBlur`, `filmBurn` — draw through Remotion's HTML-in-Canvas,
which Chrome keeps behind `chrome://flags/#canvas-draw-element` and leaves off.
Without the flag it renders black. Its registry entry carries a `caveat`, so the
gallery says that on the card and explains it on the detail page instead of
showing an unexplained black rectangle. Nothing else is affected — no other file
imports `@remotion/transitions` or `@remotion/shapes` — and the CLI renders it
correctly either way.

That `caveat` field is the general mechanism, not a special case for this piece:
set it on anything that plays back wrongly in a browser, so the gallery never
leaves a viewer guessing whether the piece or the page is broken.

### The composer — `/studio`

Authoring, without a terminal. Describe a piece, a model writes the
composition, it compiles and plays in the page, and it exports an MP4 — all in
the browser, with Included AI or the creator's own API key.

**This is not Remotion Studio, and it cannot be.** `remotion studio` is a Node
server: it bundles `src/`, watches the filesystem, and writes your source files
back when you edit props or keyframes. `studioHtml()` — the function producing
that page — has exactly one call site in all of `node_modules`, inside
`@remotion/studio-server`. No command emits a static Studio, so there is nothing
to deploy. Remotion does define a `BrowserStudioOperations` interface and an
injection point at `window.remotion_browserStudio`, but nothing ships an
implementation. So the authoring loop is rebuilt here rather than hosted.

| Studio does it with | The composer does it with |
|---|---|
| rspack bundling a watched filesystem | Sucrase compiling a string, in the page |
| imports resolved from `node_modules` | a frozen module map in `web/lib/compile.ts` |
| a preview canvas | `@remotion/player`, the same component |
| a Node render spawning Chrome + ffmpeg | `renderMediaOnWeb`, WebCodecs in the tab |
| your editor, and your own knowledge | the prompt, and the skill pack |

Four things carry it:

**`web/lib/skill.ts` is the skill, written down.** In the terminal that
knowledge lives in this README plus whatever the person driving happens to
remember, and neither travels to a model behind someone else's API key. The
system prompt there holds the frame-pure model, the palettes, the toolkit, the
beat arithmetic, and the specific traps — no network fonts, no `setTimeout`,
clamp both ends of an `interpolate`, even dimensions because h264 encodes in
2x2 blocks. Every "never" in it is there because doing the other thing once cost
a render pass.

**The module map is the security boundary.** Generated code is evaluated, so
whatever a listed module can do, generated code can do. Nothing resolves except
what is listed, and nothing listed reaches the network or storage.
`@remotion/transitions` and `@remotion/shapes` are deliberately excluded — both
draw through HTML-in-Canvas, so a composition using them would compile, preview
black, and give no clue why.

**Failures repair themselves once.** If the generated file will not compile, the
error and the model's own output go back to it automatically. Most first-attempt
failures — a stray import, a missing export — are fixed without anyone reading a
stack trace.

**A deliberately small backend.** Included AI uses `/api/ai`, which keeps the
deployment's OpenRouter key on the server and streams the answer back. Creators
can instead choose a personal provider; those credentials go directly from the
page to that provider and are cleared when Studio opens. Compositions and their
assets live in IndexedDB, so no project is uploaded to this server. Anthropic
goes through the official SDK; OpenAI, Google and OpenAI-compatible endpoints
(OpenRouter, Groq, a local server) use their REST APIs.

#### Brand × Direction

The composer takes two orthogonal inputs, and the split is the reason one
composition can serve every client.

The quickest onboarding path is **Logo → brand kit**. A PNG, JPEG or WebP logo
is inspected locally in the browser; transparent/background pixels are ignored,
the dominant usable colour becomes the accent, and readable ground, ink, muted
and line roles are derived around it. The original logo stays in the project's
local asset library and is reserved for the final brand reveal. The creator then
adds only four strategic facts: what the brand does, who it serves, how it should
feel, and its preferred call to action. These facts steer both the structured
scene planner and advanced code generation; every detected colour remains
editable and still passes through the contrast checks below.

**Brand** is data — `web/lib/brand.ts`. Colours carry *roles* (`ground`, `ink`,
`muted`, `accent`, `line`, `warn`, `stop`) rather than names, because six hex
codes with no semantics is exactly why generated work looks amateur: the accent
ends up as body text and the signal red becomes decoration. A role can be
contrast-checked, and it tells the grade which ground it is working against.

**Direction** is film — `web/lib/direction.ts`. Four treatments (Documentary,
Feed, Poster, Product), each bundling camera, grade, BPM, spring damping and
stagger. Nothing in it refers to a client.

They meet in `web/lib/stage.tsx`, which the composition sees as `@/stage`:

```tsx
<Stage>                       {/* ground + grade + camera, already correct */}
  <Kicker>September</Kicker>
  <Heading text={"Orientation\nweek."} size={148} />
  <Rule progress={rule} />
  <Body>Find your people before you find your seat.</Body>
</Stage>
```

Four things this buys, each of which was otherwise a rule someone had to
remember:

**The brand becomes unforgeable.** A model told to "use #165538" drifts — it
paraphrases hex codes, invents near-misses, and has forgotten by line 200. A
model told to import `BRAND` cannot, because the values never appear in its
output. Swap the brand and the *same unedited source* re-renders as another
client: `/studio?example&brand=neutral&direction=documentary`.

**The grade calibrates itself to the ground.** Bloom and vignette are both
falloffs and on a near-white field read as a dirty print, which is why `tour/`
and `update/` run grain-only. `gradeFor()` zeroes them on any light brand, so
every light client gets that correction without asking.

**Two directions have no camera, and cannot get one.** `month/` has none because
it is a poster on a visible seven-column measure and drift on a grid reads as a
wobble; `install/` has none because it is hairlines and 13pt UI text and the
viewer is *reading*. Poster and Product encode both. A prompt would forget.

**`<Heading>` measures itself.** It takes a string, not children, because the
same words are a different width in every brand's face — and a brand whose voice
is `caps` sets far wider than one in sentence case. `size` is a cap, never
exceeded. The safe width also shrinks when a camera is active, since
`<HandheldCamera>` scales the frame up before it drifts and anything near an
edge is pushed out of shot. This was caught by looking: the neutral brand in
Documentary clipped "ORIENTATION" against the frame edge, and nothing in the
source said so.

One trap worth recording, because it cost a render to see: **the ground must sit
inside `<FilmGrade>`, not behind it.** The grade is an SVG filter chain, and a
filter with nothing opaque underneath composites its grain over transparency —
which renders as a flat mid-grey field whatever colour the brand is.
`install/AddToHome.tsx` is the clearest example of doing it right.

`/studio?example` opens with a worked example already compiled — the fastest way
to see the pipeline run without a key, and the end-to-end test of the part most
likely to break.

Two limits worth knowing. The browser renderer paints CSS itself rather than
using Chrome's compositor, so it supports a subset — check a piece before
promising an export of it, and use draft (half size, a quarter of the pixels)
while iterating. And a full-length 1080p render is minutes of sustained work in
a tab.

### Deploying

`vercel.json` is set up for a static deploy: `npm run build` into `dist/`, with
a rewrite so `/c/SkoolConnectStory` serves the app rather than 404ing. Nothing
renders server-side, so the Hobby tier is enough and there is no ffmpeg, no
headless Chrome and no function timeout in the picture.

`public/screens/` is tracked, so `CampusTour` and its contact sheet deploy whole
rather than with blank devices.

One thing is unresolved and should be before the URL is public: **the Remotion
licence.** `@remotion/player` asks for acknowledgement, and browser-side
rendering (`@remotion/web-renderer`, already installed) takes a `licenseKey`.
Check whether this use needs a company licence. Once chosen, add
`VITE_REMOTION_LICENSE_KEY` to the Vercel build environment; the app passes it
to both preview and MP4 rendering. The key is part of the public static build,
so it is a Remotion license key, never a secret API credential. Leaving it
unset keeps the renderer usable for local evaluation but does not settle the
licensing question.

The Studio includes editable brand kits (colour roles, typeface, voice and logo),
JSON brand import/export, creative starting points, and a local image library.
Images stay in the browser for rendering and are attached to generation requests
as visual references, so they are sent directly to the selected AI provider.
Saved projects keep their assets and selected brand/direction in local IndexedDB.

Verified in Chrome 152 against the production build: all 21 compositions load,
20 render correctly, and `CinemaProbe` is the documented exception above.

## Tuning guide

Duration lives in `Root.tsx` (`durationInFrames`). Exit fades are derived from it, so
shortening a composition keeps its fade at the tail automatically.

Timing constants sit at the top of each component file:

```
LETTER_STAGGER / WORD_STAGGER   gap between entrances — raise for a lazier reveal
RULE_START, TAGLINE_START, ...  frame each beat begins
EXIT_LENGTH                     frames reserved for the closing fade
```

Feel is controlled by `spring`'s `damping`. `200` settles with no overshoot; the badge
uses `13` for a deliberate bounce. Lower means springier.

## Troubleshooting

**Everything hangs, including trivial commands.** This machine has an active Windows
file infector. It replaces an executable with a **533,504-byte** stub (SHA-256
`AA1DD5B1…`) and preserves the original alongside it as `g<name>.exe`, plus a 0-byte
`g<name>.ico`. Infected binaries hang instead of running.

There is a script for this. Run it before any long render, and again if one stalls:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\restore-binaries.ps1
powershell -ExecutionPolicy Bypass -File scripts\restore-binaries.ps1 -ScanOnly   # report only
```

It also catches the case a size scan misses: **the stub does not always survive.**
`ffmpeg.exe` once vanished outright, leaving only the hidden `gffmpeg.exe` beside it — a
533,504-byte scan calls that clean while every ffmpeg call fails with *"not recognized as
the name of a cmdlet"*. A `g<name>.exe` whose `<name>.exe` is missing is the same
infection and needs the same restore.

Re-infection happens **during renders**, not only during `npm install`. In one session it
struck eight times across `esbuild.exe`, `ffmpeg.exe`, `ffprobe.exe` and
`chrome-headless-shell.exe` — twice within minutes of a restore.

`esbuild.exe` is the one that bites: Remotion loads `remotion.config.ts` through esbuild
on **every** command, so an infected esbuild hangs the CLI before anything starts — with
no error and no output. That failure is easy to misread: a `remotion still` that sat for
25 minutes with an `esbuild.exe` child looked exactly like a slow bundle, and was an
infected binary. **Check CPU, not just process presence** — a blocked stub burns none:

```powershell
$a=(Get-Process -Id <pid>).CPU; Start-Sleep 6; (Get-Process -Id <pid>).CPU - $a
```

With a clean esbuild the same still rendered in under a minute.

`C:\Program Files\Git\bin\bash.exe` is also infected, so anything routed through Git Bash
hangs. Use PowerShell. The real fix is a **Microsoft Defender Offline Scan** (Windows
Security → Virus & threat protection → Scan options); Defender's real-time protection
does not detect this one.

**A still that "hangs" is usually just bundling.** `remotion still` bundles the whole of
`src/` before it opens a browser, and on a cold cache that is several minutes on this
machine — with no output at all until it finishes. Before assuming a hang, check for
child processes:

```powershell
Get-CimInstance Win32_Process -Filter "ParentProcessId=<node pid>" |
  Select-Object ProcessId, Name
```

`esbuild.exe` means it is bundling; `chrome-headless-shell.exe` means it has started
rendering. Neither, after a few minutes, is a real hang. Killing it and restarting throws
the cache away and pays the cost again — the second run is the fast one.

**Headless Shell download stalls.** Remotion downloads a 113 MB Chrome Headless Shell on
first render. If the download times out repeatedly, point it at an installed Chrome
instead:

```bash
npx remotion render WelcomeScreen out/welcome.mp4 \
  --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

### SkoolConnectFilm — 1920x1080, 1800 frames (60s)

A brand film for [SkoolConnectNG](https://skoolconnect.ng), built to their published
identity. Colours, typography and the logo come from the product itself; every line of
copy is taken from their brand guidelines and concept note.

| Scene | Frames | Beat |
|---|---|---|
| Open | 258 | Network draws itself into a graph around the mark; wordmark; positioning line |
| Problem | 438 | Three failure cards that drift apart as the scene runs |
| Solution | 378 | Spokes wire four user groups into one hub |
| Difference | 378 | Contrast rows; the old way struck through in destructive red |
| Pillars | 258 | Verified / Offline-First / Secure by Default |
| Close | 180 | Mark, "The time is now.", skoolconnect.ng |

Scenes live in `src/skng/`. They overlap by 18 frames so each fade-out cross-dissolves
into the next fade-in, which is why the scene durations sum to 1890 rather than 1800.

**Brand sources**

| Token | Value | Source |
|---|---|---|
| Primary / Secondary / Accent | `#165538` / `#208251` / `#1b7247` | Brand guidelines, `app/globals.css` |
| Text / Surface | `#1a373f` / `#e4f4f1` | same |
| Destructive | `#e31e24` | used only for failure states |
| Headings | Montserrat 900, tracking -0.025em | `app/layout.tsx` implements `--font-modica` as Montserrat |

Montserrat is **self-hosted** at `src/skng/montserrat-latin.woff2` and declared in
`src/skng/fonts.css`. Do not swap this for a runtime font fetch: a stalled network
request blocks every frame of the render.

> **Never call `delayRender()` for a font here.** Remotion fakes timers during
> rendering, so a `setTimeout` safety net will never fire and the render hangs until it
> times out. Bundled `@font-face` with `font-display: block` needs no `delayRender`.

### SkoolConnectReel — 1080x1920, 1800 frames (60s)

The vertical social cut for Instagram/TikTok. Where the 16:9 film sells the *idea*,
the reel explains the *product*: what SkoolConnectNG actually does, screen by screen.

Thirteen scenes on a ~4-second cadence with **hard cuts and no overlap** — a feed
format needs pace, not cross-dissolves. Springs here run at low damping so entrances
overshoot and land, which is what makes a cut read as a hit.

| # | Scene | Frames |
|---|---|---|
| 1 | Hook — group-chat noise, "Your academic life is scattered." | 120 |
| 2 | Problem — three red-dotted failures slam in | 130 |
| 3 | Logo slam | 110 |
| 4 | Promise — "One verified network for Nigerian students." | 120 |
| 5 | Verified profile — ticks pop on school, department, matric | 150 |
| 6 | School explorer — search and institution list | 150 |
| 7 | Scoped messaging — department chat arriving live | 150 |
| 8 | Resources — past questions and notes | 150 |
| 9 | Mentorship — role progression to alumni and mentor | 150 |
| 10 | Offline-first — signal bars, "Works on a bad network." | 130 |
| 11 | Audience — Students / Aspirants / Institutions / Alumni | 140 |
| 12 | Scale — "Tens of millions of students. One network." | 130 |
| 13 | CTA — mark, "The time is now.", skoolconnect.ng | 170 |

Feature scenes render mock UI inside a `Phone` shell that includes a bottom tab bar.
The tab bar is not decoration: without it the mock screens float in empty space and
read as unfinished. The lit tab also tells the viewer which part of the app they are
looking at.

## Cinematic toolkit — `src/lib/cinema/`

Everything above animates cleanly. What separated it from footage was the layer that
sits *on top of* the animation: blur, grade, camera, sound. That layer lives here, and
it knows nothing about SkoolConnectNG, so it is reusable on the next project.

| Module | Exports | What it is for |
|---|---|---|
| `grade.tsx` | `<FilmGrade>` | Grain, bloom, vignette, chromatic aberration. One SVG filter chain and one CSS overlay — **no dependencies**. |
| `camera.tsx` | `<HandheldCamera>`, `<PushIn>`, `<Parallax>` | Puts the frame in someone's hands. Drift is sampled from `noise2D`, so it is organic but identical on every render. |
| `blur.tsx` | `<Slam>`, `<Whip>` | Motion blur. `Slam` trails one moving element; `Whip` blurs the whole frame. |
| `type.tsx` | `<FitHeading>`, `useFittedFontSize` | Type that measures itself and shrinks to fit rather than overrunning the frame. |
| `audio.tsx` | `<Track>`, `beatPulse`, `beatGrid`, `useLevel` | The music bed and the beat grid to cut against. |

### Why each one earns its place

**Motion blur is the big one.** The reel's entrances run at spring damping 10–14, so they
cross a lot of distance in very few frames. Rendered crisply that reads as *strobing*,
not speed — the eye receives a row of sharp stills. `<Slam>` is what turns a fast cut
into a hit.

> Both blur components re-render their children several times per frame. Wrap the
> smallest subtree that actually moves; wrapping a whole scene multiplies its render cost
> by the sample count for nothing.

**A locked-off frame is the strongest tell that a piece was coded rather than shot.**
`<HandheldCamera>` scales up very slightly before it drifts, so the frame can never
expose its own edges — rotation eats more margin than translation, which is why the
safety margin accounts for `sway` as well as `travel`.

**Grain, bloom and vignette are nearly free.** No library, one filter chain. The grain
seed strides through the seed space (`frame * 7919`) rather than using the raw frame
number, because consecutive `feTurbulence` seeds produce visibly similar noise fields and
the grain would appear to crawl instead of shimmer.

### The beat grid

The bed is 100 BPM, which at 30fps makes a beat **exactly 18 frames**. Nothing has to
round, and a cut on a multiple of 18 is genuinely on the beat rather than nearly on it.

```tsx
const pulse = beatPulse(frame, fps);       // 1 on the beat, decaying to 0
transform: `scale(${1 + pulse * 0.06})`    // an element that breathes with the track
```

`public/bed.mp3` is synthesized, not licensed — regenerate or replace it freely.
Remotion's bundled ffmpeg is a stripped build with no `aevalsrc` filter, so the synthesis
happens in Node and ffmpeg only does the WAV to MP3 encode.

> Current reel scene durations (120/130/110/120/150…) are **not** multiples of 18. Beat-
> syncing that piece means re-timing its cuts, not just adding the audio.

### Transitions

`@remotion/transitions` ships considerably more than the docs index suggests —
`fade`, `slide`, `wipe`, `flip`, `clock-wipe`, `book-flip`, `zoom-blur`, `dreamy-zoom`,
`film-burn`, `linear-blur`, `zoom-in-out`, `iris`, `dissolve`, `ripple`, `crosswarp`,
`cross-zoom`, `swap`, `push-cut`, `none`.

The shader-backed ones (`zoom-blur`, `film-burn`, `dreamy-zoom`, `linear-blur`, the warps)
draw through WebGL, so they need the same ANGLE renderer as three.js. Their props are all
optional but the **argument is not** — `zoomBlur()` is a type error, `zoomBlur({})` is not.

`TransitionSeries` also removes the offset arithmetic that `Series` needs for
cross-dissolves: durations sum to the real total minus the transition lengths, instead of
the `-OVERLAP` bookkeeping in `SkoolConnectFilm.tsx`.

### 3D — `src/skng/three/LogoSlam3D.tsx`

The mark rebuilt as a lit sculpture with a real `Bloom` pass via
`@react-three/postprocessing`.

Two things to know before editing it:

1. **`Config.setChromiumOpenGlRenderer("angle")` is required.** Without it a
   `<ThreeCanvas>` renders as an *empty frame* rather than throwing — a failure that
   sails straight past a green exit code. The Node render APIs ignore
   `remotion.config.ts`, so they need `chromiumOptions: {gl: "angle"}` passed directly.
2. **Nothing in that file loads a texture.** `useLoader` suspends, and a suspended
   subtree during a render pass also produces blank frames rather than an error. The
   geometry is built from numbers and the logo PNG is composited over the top as a flat
   `<Img>`, which needs no async anything.

### CinemaProbe — 1080x1920, 300 frames (10s)

The A/B rig. Each beat renders the same content twice, treated and untreated, split down
the centre line.

| Frames | Left | Right |
|---|---|---|
| 0–80 | raw | `<FilmGrade>` — grain, bloom, vignette, aberration |
| 80–160 | locked off | `<HandheldCamera>` + two `<Parallax>` layers |
| 160–240 | crisp slam | `<Slam>` motion blur |
| 240–300 | three.js sculpture with bloom, full frame | |

A beat meter runs along the bottom: the tick row pulses from the frame number, the bars
above it come from the audio. If those two disagree, the bed and the grid have drifted
and nothing cut against them will land.

This is a test rig, not a deliverable. It exists so the toolkit can be judged against
what it replaced before either film is touched.

### SkoolConnectPulse — 1080x1920, 1800 frames (60s)

The dopamine cut, built entirely from the product's own material rather than from
approximations of it.

**The real logo, with nothing behind it.** `public/skng-lockup-{dark,light}.png` come from
the product's `public/modes/`. Both are ~97% fully transparent, so the lockup floats with
no plate — which retires the white disc earlier pieces needed.

> Two traps in those files. First, `rgba` in `ffprobe` only means a file *has* an alpha
> channel, not that anything is transparent — decode it if the answer matters. Second,
> the artwork occupies only the middle of a 3375x3375 canvas (56.7% of the width for the
> dark lockup, 43.1% for the light one), so setting `width` on the `<Img>` sizes the
> empty padding and the logo lands at about half the size you asked for. `<Lockup>` holds
> the measured content box and crops to it, so `width` means the width of the logo.

**The real icons.** `pulse/icons.tsx` ports the SVG paths from
`components/navigation/bottom-nav.tsx` verbatim, including each icon's filled and stroked
states. The tab order is the product's own — Feed, Inbox, Network, Resources, Profile —
and `Network` is not a tab at all: its grid cell renders empty and a gradient FAB sits
above the bar, exactly as the app does it.

**Real product facts.** Roles are `aspirant -> student -> alumni`, gated by verification.
Rooms are named `aspirant-lounge`, `student-network`, `alumni-network`.

| # | Scene | Beats |
|---|---|---|
| 1 | Ignition — the lockup slams in over a near-black field | 8 |
| 2 | Hook — group-chat noise, "It is all scattered." | 7 |
| 3 | Reveal — the phone rises | 7 |
| 4 | Feed — your campus, not the whole internet | 8 |
| 5 | Inbox — department chat | 8 |
| 6 | Network — the centre FAB, alumni and students | 8 |
| 7 | Resources — past questions | 8 |
| 8 | Profile — verification ticks | 8 |
| 9 | Rooms — who belongs where | 7 |
| 10 | Roles — aspirant, student, alumni | 8 |
| 11 | Offline — built for a bad network | 6 |
| 12 | Scale — 170+ institutions | 7 |
| 13 | CTA — the lockup, skoolconnect.ng | 10 |

**Beat lock.** The bed is 100 BPM, so a beat is exactly 18 frames at 30fps. Every scene
duration is a multiple of 18 and they sum to **100 beats = 1800 frames = 60s**, which puts
every hard cut *on* a beat rather than near one. Change a duration only in steps of 18,
and take the same number of beats off another scene.

**The mark needs a dark ground, not a brand-green one.** The dark lockup's wordmark is
white but its mark keeps the green gradient, which sits at almost the same value as
`BRAND.primary` — on the standard dark field the map disappears and only the wordmark
reads. Logo moments use `DeepField` (near-black) for that reason.

### SkoolConnectStory — 1920x1080, 2700 frames (90s)

`src/skng/story/`. An awareness film: problem, solution, vision, voice-over led. Built to
a supplied brief whose two hardest constraints shaped every file in the directory.

| # | Scene | Time | Frames | What happens |
|---|---|---|---|---|
| 01 | `story` | 00:00–00:08 | 240 | One student. Dream, question, opportunity move toward them. Pull back: a country of students, all disconnected. |
| 02 | `scatter` | 00:08–00:22 | 420 | Eighteen clutter cards arrive and drift, faster as it goes. Duplicates. Struck-through cards for what can't be trusted. |
| 03 | `missing` | 00:22–00:34 | 360 | Hard freeze on scene 02's exact last frame. Zoom out to Nigeria. A line reaches from Lagos toward Maiduguri and stops halfway. |
| 04 | `question` | 00:34–00:43 | 270 | A green circle. People, Information, Resources, Opportunities orbit it, then converge to one point. |
| 05 | `reveal` | 00:43–00:50 | 210 | The supplied lockup. Lines extend out to nodes across the country. The interface rises into place. |
| 06 | `connect` | 00:50–01:05 | 450 | Network tab, then a growing constellation of students, then the community feed. One continuous phone. |
| 07 | `discover` | 01:05–01:18 | 390 | Resources reaching students by wire, then Discover, then verified school information. |
| 08 | `boundary` | 01:18–01:25 | 210 | A campus rectangle. The student steps out. The rectangle becomes the country. |
| 09 | `vision` | 01:25–01:30 | 150 | The full network, breathing. Logo, one line, held clean for two seconds. |

**No gradients, anywhere.** The brief says solid colours only, and that constraint reaches
further than it first looks. It rules out `DarkField`, `DeepField` and `LightField` from
`pulse/ui.tsx` — all three are radial gradients — and it rules out two thirds of the film
grade, since bloom and vignette are both falloffs. So `story/` was built from scratch
rather than assembled from the existing kit, and the grade runs
`grain 0.13 / bloom 0 / vignette 0 / aberration 0.5`. Depth comes from flat value steps
(`dark` → `dark2` → `line` → `line2`), from a hairline grid, and from scale.

The product's own FAB is a three-stop gradient disc with a blurred gradient glow behind
it. In `story/product.tsx` it is a solid green disc: same shape, same position, same
affordance, one fill instead of three. That is the only place the reproduction departs
from the app, and it departs because the brief requires it.

**Its own palette.** `story/palette.ts` is *not* `skng/brand.ts`. The brief supplies a
dark-first film palette (`#278058` on `#171E26`); `brand.ts` is the product's light-surface
palette (`#165538` on `#e4f4f1`). The two coexist — the other four compositions still use
`BRAND` and are untouched.

**Scene boundaries are fixed to the second**, which rules out `TransitionSeries`: its
overlaps would pull every subsequent cut off its timecode. Scenes dissolve themselves with
`sceneFade` on a plain `<Series>` instead. Three cuts are deliberately hard — 02 into 03
is the freeze, 05 into 06 hands a moving phone across the cut, and 08 into 09 runs
straight through.

**Durations are derived, not typed.** `framesFor()` parses the `mm:ss-mm:ss` label, and
`SkoolConnectStory.tsx` throws at import if the total is not exactly 2700. Re-time a scene
and the film tells you immediately instead of silently becoming 91 seconds.

**The map is real geography.** `story/nigeria.ts` holds a ~90-vertex outline in true
degrees and 28 real university cities by coordinate. One `<NigeriaMap>` serves scenes 03,
05, 08 and 09, because those are the same picture at four stages.

**Voice-over is a slot, not a stub.** No recording was supplied, so the film renders with
music only. The lines live in `script.ts` as cue data, `npm run vo-sheet` turns them into
a recording script with absolute timings, and flipping `VOICEOVER` in
`SkoolConnectStory.tsx` mounts `public/vo.mp3` and ducks the bed from 0.82 to 0.34. The
copy is the brief's verbatim: 208 words over 90s, or 139 wpm — it fits, with no slack.

**The bed is arranged, not looped.** `scripts/make-bed90.js` writes 90s at 120 BPM, which
is two beats per second — and since every scene boundary in the brief is a whole second,
every boundary also lands on a beat. Twelve sections follow the brief's arc
(atmospheric → tense → anticipation → open → confident → warm), with the opening in half
time so it doesn't drive. One low impact at the reveal and one at the expansion; the brief
rules out excessive booms.

```bash
npm run story-board                          # contact sheet, seconds not minutes
npm run vo-sheet                             # out/vo-script.txt
npm run bed90                                # regenerate public/bed90.mp3
npx remotion render SkoolConnectStory out/story-frames --sequence --image-format=jpeg
```

### SameQuestion — 1080x1920, 900 frames (30s)

`src/skng/together/`. A character-led piece: no product UI at all. Seven students
in seven places, each stuck on the same question. Lines find them, an answer
travels along the lines, the question marks become ticks, and they end up
waving. It makes the same argument as the 90-second film with people instead of
screens — which is the only reason it is a separate piece rather than characters
bolted onto that one.

| Frames | Beat |
|---|---|
| 0–150 | Alone. One student walks in, pushed in tight, one question mark |
| 150–330 | The camera pulls back and finds six more, each with the same question |
| 330–510 | Green lines draw between them, one edge at a time |
| 510–690 | An answer travels the lines outward from the hero; each question becomes a tick as it arrives |
| 690–810 | Everyone waving, out of phase with each other |
| 810–900 | Lockup, one line, held clean |

**One continuous shot, not a `<Series>`.** The same seven characters are on
screen throughout and the camera never cuts, so sectioning it would re-mount
every character at each boundary and lose its cycle phase.

Same brand rules as the story film — the `story/palette.ts` tokens, solid
colours only, `FilmGrade` at `bloom 0 / vignette 0` — so the two sit together.

`cast.ts` holds everything: positions, cycles, phase offsets, the edge list,
and the frame each student's answer arrives. `BEATS` there are also the section
boundaries in `scripts/make-bed30.js`; move one and move the other, or the cuts
drift off the music.

```bash
npm run same-board        # eight sampled frames, one still
npm run bed30             # regenerate public/bed30.mp3
```

### CampusTour — 1080x1920, 1140 frames (38s)

`src/skng/tour/`. The light-mode one, and the only piece that shows the real
product: a vertical tour built from seven captures of the live app. The other
two argue *for* SkoolConnectNG; this one simply is it, in its own colours.

| Frames | Beat |
|---|---|
| 0–90 | A green line draws across an empty field and grows into a full-bleed green field |
| 90–150 | "One app for your campus." The field collapses into the caption rule, and the first device rises |
| 150–270 | **Explore** — the feed, pushed into the post |
| 270–375 | **Discover** — the job card lifted onto a lens |
| 375–480 | **People** — pushed into a Connect card |
| 480–585 | **Connect** — the profile sheet, lens on the Connect button |
| 585–690 | **Inbox** — lens on Chats / Connects / Communities / Activities |
| 690–795 | **Communities** — pushed into a campus channel |
| 795–900 | **Profile** — lens on the stats row |
| 900–1020 | The row scatters into a connected constellation, all seven wired to the centre |
| 1020–1140 | Lockup, then "Your campus. Your people. Your space." |

Three ideas carry it, and each exists because of something the captures turned
out to be.

**The row.** Every capture is the same device at the same size, so they sit in
a line one slot apart and the whole piece is one horizontal pan along it —
nothing ever mounts or unmounts. `stripAt` sums one eased step per boundary
into a single continuous camera position.

**The green rule.** The opening field collapses into the small green rule above
the captions and stays there for the next twenty-five seconds. One element the
whole way through, so the caption furniture is never introduced — it is what is
left of the title.

**The lens.** A lens starts life exactly aligned with its own place on the
screen, at the device's own scale, and grows from there. Identical pixels at
progress 0 means no seam, and the motion reads as the detail being lifted out
rather than as a panel appearing over the top.

**The rail is load-bearing, not decoration.** A pan across a flat field is
invisible — the phone is the only object, so it reads as one screen dissolving
into the next. A hairline in world space with a node under each device gives the
move something to move against. It is also the hard floor: no device and no lens
may cross it, which is what keeps a push-in off its own caption. Before that
clamp existed, Communities overlapped its own caption by 236px, because bringing
a *high* focus region to the middle of the frame moves the device **down**.

`shots.ts` holds the piece as data — the captures, their captions, the focus
region on each, and `T`. Those boundaries are also the section boundaries in
`scripts/make-bed38.js`; move one and move the other.

```bash
npm run screens           # patch the captures (do this first)
npm run tour-board        # fourteen sampled frames, one still
npm run bed38             # regenerate public/bed38.mp3
```

### AddToHome — 1080x1920, 1080 frames (36s)

`src/skng/install/`. How to install SkoolConnectNG on an iPhone, demonstrated
rather than diagrammed. The supplied reference art in `public/screens/raw/`
(`1.jpg` portrait, `2.jpg` landscape) lays the procedure out as five phones in
a row — the right shape for a poster and the wrong one for a film. Five frozen
states leave every transition to the reader, and the transitions are exactly
what a first-time user is unsure about: where the sheet comes from, how far to
scroll, what happens after Add. So this is **one phone, held for all thirty-six
seconds**, with the flow performed inside it.

| Frames | Beat |
|---|---|
| 0–150 | "Add SkoolConnectNG to your iPhone Home Screen." The step rail draws; the phone rises under the title |
| 150–300 | **1** — Safari on skoolconnectng.com. The pointer crosses to the Share button and presses it |
| 300–450 | **2** — the share sheet rises. Header, share targets, the action list |
| 450–600 | **3** — the pointer drags the list up and taps **Add to Home Screen** |
| 600–750 | **4** — the Add sheet: icon, name field, keyboard. Ring on **Add**, press |
| 750–900 | **5** — the browser collapses into the icon's slot; the icon flies to the grid and lands |
| 900–1080 | Lockup, "Simple. Fast. Yours.", and the address |

**iOS is drawn, not captured.** `ios.tsx` builds the status bar, address bar,
toolbar, share sheet, Add sheet, keyboard, wallpaper, dock and icon grid from
nothing. Everything in it is laid out in **iOS points against a 390x844 screen**
and scaled exactly once, at the screen boundary, by `PT` — which is the only
reason the numbers in that file can be Apple's real ones (a 54pt status bar, a
60pt icon, a 291pt keyboard). Written in output pixels instead, every one of
them becomes an arbitrary constant no later reader can check.

Drawing it was not a preference. The reference renders each step at about 180px
wide, which is a diagram of the UI rather than a source for one at 1080p; and
the captures in `public/screens/` are device mockups with a phone already inside
them, so compositing one here would put a phone inside a phone.

**The green stays outside the glass.** Everything the *film* says — the ring,
the pointer, the step rail, the caption — is the brand's. Everything the *phone*
says is Apple's greys and Apple's blue. The line is never crossed, and the ring
is always drawn *outside* the control it marks, never as a fill on it. A green
Add button would look better on a poster and would teach the viewer something
false: they would go looking for it on their own phone and not find it.

**No handheld camera** — the only piece in `skng/` without one. The others are
built from shapes and photographs, which a sub-pixel drift flatters. This one is
built from hairlines and 13pt UI text, and the viewer is being asked to *read*
it. Grain is 0.05 and aberration is 0, for the same reason.

**One number, three animations.** The sheet's position, the pointer's target and
the ring's box all come from the same value in `AddToHome.tsx` rather than each
being animated where it is drawn. Let them drift by a frame and the press lands
next to the control instead of on it, which is the tell that the whole
interaction was faked.

`script.ts` holds the piece as data: the timeline, the caption copy, the
pointer's path, and the boxes the ring marks. Every block is exactly 150 frames
— ten beats at 120 BPM — and those boundaries are the section boundaries in
`scripts/make-bed36.js`; move one and move the other.

```bash
npm run install-board     # eighteen sampled frames, one still
npm run bed36             # regenerate public/bed36.mp3
```

**The master is 39 MB, which is too big to send.** Fine grain over fine UI
detail is expensive to encode — the film is mostly hairlines and 13pt type, and
h264 spends its bitrate on exactly that. WhatsApp caps a status video at 16 MB
and this is the one piece in the repo most likely to be sent that way, so keep
a share copy beside the master:

```bash
node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe -y \
  -i out/add-to-home-36s.mp4 -c:v libx264 -crf 28 -preset slow \
  -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart \
  out/add-to-home-36s-share.mp4      # 2.1 MB
```

### NewMonth — 1080x1920, 480 frames (16s), and MonthPoster — 1080x1920 still

The monthly post. `src/skng/month/`.

| Frames | Beat |
|---|---|
| 0–130 | The ground and its seven-column measure draw in. `08` sits, then rolls to `09`; AUGUST passes SEPTEMBER beneath it on the same frames |
| 130–296 | The numerals shrink into a badge with the year; SEPTEMBER sets letter by letter; the plate arrives and a real September 2026 grid cascades in, week by week, with a green chip on the 1st |
| 296–400 | The grid clears and the line lands **in the same plate**: RESUMPTION SEASON / "New session, new faces." / "Find your people before you find your seat." |
| 400–480 | The mark, a green rule, SEPTEMBER 2026, `skoolconnectng.com` |

**The month is one constant.** `THIS_MONTH` in `script.ts` is `{ year, month }`
and everything follows from it — the grid, both sets of numerals, the previous
month's name, and the copy (`VOICE[month]`, falling back to a neutral default
for months with nothing specific to say). To ship October, change that line.
Nothing else moves, and there is no month in which someone has to re-check what
weekday the 1st falls on.

The calendar is computed **in UTC**. `new Date(2026, 8, 1)` is local time, and
on a render machine west of Greenwich that is the 31st of August — which would
shift the whole grid by a day, silently, and only for some of the people
running the render.

The plate is sized from the row count rather than fixed. A 31-day month opening
on a Sunday needs six rows; hard-coding five would clip that month's last week,
in that month only, which is exactly the kind of bug that ships.

Two decisions worth keeping:

**The number is the transition, the word is the subject.** A month post that
opens on its own answer has nothing to play. A still can say which month it is;
only motion can say a month has *changed*, and that is the actual occasion. The
roll is 28 frames, not 34 — a flat odometer spends its middle showing half the
old figure above half the new one, which is legible on a small wheel and reads
as a broken glyph at 400px. The fix is to spend less time there.

**One plate, two contents.** The calendar and the line occupy the same panel and
the panel never moves. The frame is not rebuilt between them; what is inside a
fixed shape is swapped. Without that the copy arrives unrelated to the grid it
replaced and the piece reads as two posts spliced together.

No camera, for the same reason `install/` has none but arrived at differently:
that piece was full of hairlines and 13pt UI text, this one is a poster built on
a *visible* seven-column measure, and drift on a grid reads as a wobble.

`MonthPoster` is the same month standing still — not a frame grabbed from the
film. The film's plate holds the calendar and then the line, one after the
other, which is a thing only motion can do; the still has to show both at once,
so the line moves below the plate and the mark comes down to the foot. Both are
driven by feeding the same components a frame past every ramp in them, so there
is one code path and two outputs.

```bash
npm run bed16          # public/bed16.mp3, before the first render
npx remotion render NewMonth out/september-2026.mp4
npm run month-poster   # out/september-2026-poster.png
```

The master is 12.9 MB, already inside WhatsApp's 16 MB status cap, but this
piece goes out to students on mobile data. A CRF-28 copy is 0.76 MB and
indistinguishable at phone size:

```bash
node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe -y \
  -i out/september-2026.mp4 -c:v libx264 -crf 28 -preset slow \
  -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart \
  out/september-2026-share.mp4      # 0.76 MB
```

### MonthlyUpdate — 1080x1920, 900 frames (30s)

The monthly community update. `src/skng/update/`. Light, where `NewMonth` is
dark — that piece is a poster and wants presence, this one is closer to a page.

| Frames | Beat |
|---|---|
| 0–210 | Welcome to September. The badge, the word, a green rule, MONTHLY UPDATE at the foot |
| 210–530 | GOOD NEWS. The counter runs 0 → 300 while 300 dots fill in with it, then `+` arrives; "students on SkoolConnectNG." |
| 530–690 | Three empty rows fade in under the grid. "The space is still fresh." / "You're early, not late." |
| 690–810 | The 301st dot — the viewer's — lands in the first empty slot and a ring is drawn round it. "Build your profile." |
| 810–900 | The mark, a green rule, `skoolconnectng.com` |

**The brief contains a real tension and the piece is built on it.** "300+ users"
is a boast; "the space is still fresh" admits the network is small. Post only
the first and it sounds like a bigger platform pretending; post only the second
and it sounds like an empty one apologising. Said together — three hundred
countable dots, three empty rows underneath — "small" becomes "early", which is
the only thing a student deciding whether to bother actually wants to know.

Three decisions carry it:

**The number is drawn, not just written.** 20 x 15 is exactly 300, which is the
whole reason the grid is that shape: the claim on screen is countable. A field
of roughly-that-many dots would have been easier to lay out and would have
turned a fact into a decoration.

**The counter and the grid run off one ramp.** They are the same fact stated
twice, and a counter that lands before its dots makes them two. The fill is
driven `DOT_RAMP` *past* the last index — ramping to exactly 300 leaves the
final six dots permanently part-scaled, so the corner of a grid that is meant
to read as exactly three hundred tapers off. The counter clamps at 300 anyway.

**The empty rows fade out downward instead of being closed off.** A bounded
grid would read as capacity — 300 of 360, nearly full — which is the opposite
of the sentence they exist to illustrate.

The call to action is not a button drawn on a poster nobody can press; it is
the 301st dot arriving in the first slot that was empty, which is literally
what building a profile does.

`COUNT` must stay a multiple of the column count or the last row comes out
short and stops matching the number above it. The next honest numbers to ship
this at are 320, 340, 360. The month comes from `month/script.ts`, so both
pieces name the same month from one source.

Light grade, following `tour/`: grain only, no bloom and no vignette — on a
near-white ground the dark pieces' settings read as a dirty print. No camera,
for the reason `month/` has none: the frame is a twenty-column grid of 16px
dots and handheld drift on a grid reads as a wobble.

```bash
npm run bed-update     # public/bed-update.mp3, before the first render
npx remotion render MonthlyUpdate out/september-update-30s.mp4
```

**The master is 44.7 MB** — far heavier than the dark pieces, because grain
over a large near-white field is high-frequency detail everywhere and h264
spends its bitrate on exactly that. Well over WhatsApp's 16 MB status cap, so
keep a share copy:

```bash
node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe -y \
  -i out/september-update-30s.mp4 -c:v libx264 -crf 28 -preset slow \
  -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart \
  out/september-update-30s-share.mp4      # 1.0 MB
```

### Verified — 1080x1920, 900 frames (30s)

The fast cut. `src/skng/verified/`. The full script is the doc comment at the
top of `script.ts` and should be read before this section.

| Frames | Beat |
|---|---|
| 0–90 | Hard cut in, no fade. **WHO TOLD YOU?** |
| 90–300 | The sources, accelerating: **A SENIOR. / A GROUP CHAT. / SOMEONE'S COUSIN. / NOBODY ACTUALLY KNOWS.** |
| 303–390 | **CAMPUS RUNS ON RUMOUR.** |
| 393–688 | The run — eight cuts, accelerating 43 → 30 frames, each ticked: your school, faculty, department, level, past questions, lecture notes, campus events, alumni |
| 691–810 | **NOT A GROUP CHAT. / A VERIFIED NETWORK.** |
| 810–900 | The mark, THE VERIFIED STUDENT NETWORK, `skoolconnectng.com` |

Black flashes of three frames at 300, 390 and 688.

**The camera is the argument.** `trust` on each cut is one number from 0 to 1,
and colour, horizontal throw, tilt, chromatic aberration, grain, vignette and
handheld intensity are *all* read off it. The film opens unsteady, split,
thrown off-centre and grey; it ends locked, clean, centred and white. Nothing
says so — it is simply the case that the first third moves and the last third
does not, which is the difference between a rumour and a record, made in the
language film has rather than asserted in a caption.

Driving all seven off one number is the point, not tidiness. Seven ramps would
drift apart the first time someone retimed a cut, and the effect only works
while they agree.

The grade steps **on** the cut rather than easing across it, which is how a
film graded per shot behaves: within a shot the handheld noise is continuous,
at the cut it jumps, because it is a different shot.

There is no persistent furniture — no eyebrow, no rail, no rule holding the
top of the frame. At this cut rate anything that survives a cut stops reading
as part of the film and starts reading as a bug in the player. The brand
appears once, at the end, and holds.

`Lines` fits every line of a card to one shared size — the size that makes the
*longest* line fit. Fitting each line independently is the obvious version and
is wrong: "YOUR" and "DEPARTMENT." come out wildly different and read as two
unrelated words instead of one sentence broken over two.

`lib/cinema` ships `Slam`, which is a real trailing blur and looks better than
what this uses. It re-renders its subtree once per trail layer, and a
twelve-layer trail on sixteen cuts across nine hundred 1080x1920 frames
multiplies the render by an order of magnitude to decorate something on screen
for a sixth of a second. A CSS blur plus an overshoot buys the same read for
one draw.

```bash
npm run bed-verified   # public/bed-verified.mp3, before the first render
npx remotion render Verified out/skng-verified-30s.mp4
```

**The master is 69.3 MB** — the heaviest thirty seconds in the repo. Sixteen
hard cuts are sixteen full scene changes, which is the worst case for an
inter-frame codec, and grain at 0.16 gives it high-frequency detail to spend
bitrate on in between. Keep a share copy:

```bash
node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe -y \
  -i out/skng-verified-30s.mp4 -c:v libx264 -crf 28 -preset slow \
  -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart \
  out/skng-verified-30s-share.mp4      # 1.9 MB
```

## Character animation — `src/lib/character/`

A jointed 2D rig, hand-built, no dependencies and no asset files.

```tsx
import { Character, walk, idle, wave, study, blendPose } from "./lib/character";

<Character pose={walk(frame, fps)} size={520} color="#F0F6F5" farColor="#7E8B95" />
```

The rig is a *hierarchy*, not a set of independently placed parts: the shin
rotates inside the thigh's group, so bending the hip carries the whole leg and
the knee stays attached. That is the entire trick — a few sine waves in
`cycles.ts` then produce a walk rather than a twitch.

Every cycle is `f(frame) -> pose`, like everything else here. Scrubbing to frame
1,412 gives the same pose as rendering to it, with no playhead state to keep in
sync. That is the reason to rig rather than import an animation file.

| Piece | What it does |
|---|---|
| `walk(frame, fps, speed?)` | Counter-phase legs, knees bending only on the swing, arms opposing their own leg, two body rises per stride |
| `idle(frame, fps)` | A breath and a slow head drift. A held pose is the clearest tell that nothing is animating |
| `wave(frame, fps)` | A wave over an idle body, so the rest keeps breathing |
| `study(frame, fps)` | Seated, head down |
| `blendPose(a, b, t)` | Crossfades joint angles, so a walk settles into a stand instead of snapping |

**Verify with `CharacterSheet`, not by watching.** It renders one walk cycle at
eight even phases as a single still:

```bash
npx remotion still CharacterSheet out/character-sheet.png
```

If the legs alternate, the knees bend only on the swing leg, and each arm
opposes its own leg, the walk is right. `CharacterLab` (180 frames) then shows
it moving — walk, blend, wave — for when you need to see it rather than read it.

Two things the sheet caught that were invisible in code: a 10-wide arm pivoting
on the centreline vanishes inside a 28-wide torso, so shoulders sit 6 units off
axis; and the ground line has to be computed from the rig (`top + 0.9205 × height`)
rather than placed by eye, or the character hovers.

### If you want richer character work

The rig is deliberately simple — flat, jointed, silhouette-friendly, and a match
for the story film's visual language. For expressive, hand-animated character
work the route is **`@remotion/lottie`**: it takes an After Effects export and
plays it frame-accurately, so a commissioned or licensed Lottie file drops
straight in. That is a sourcing decision, not an engineering one; nothing in the
repo blocks it.

## Screenshots of the real app — `scripts/capture-screens.js`

```bash
node scripts/capture-screens.js          # SKNG_URL=... to point elsewhere
```

Writes two PNGs per route into `public/screens/`: the viewport, and the whole
scrollable page. The full-page one is the useful one — dropped into the phone
shell and translated on Y by frame, it *is* a scroll, carrying the app's real
type, spacing and data.

Runs two ways. With **`puppeteer-core`** (`npm i -D --save-exact puppeteer-core`)
it drives the Chrome already installed on this machine — no 150 MB browser
download, one small pure-JS package rather than another binary for the infector
to find — and it can carry a session cookie, so authenticated routes work. With
nothing installed it falls back to Chrome's own `--headless --screenshot` flag,
which cannot log in, cannot wait for content and cannot capture full-page.
Run `scripts\restore-binaries.ps1` after any install.

Animate them with `src/skng/story/screens.tsx`:

| Piece | What it does |
|---|---|
| `ScreenShot` | A capture in a viewport: scroll, zoom about a focus point, clip |
| `scrollAt(frame, stops)` | Eased scroll between `[frame, position]` stops — a linear scroll reads as a machine |
| `ScreenSwap` | `push` for a stack navigator, `fade` for a tab change. The outgoing screen drifts, which is most of what sells a native push |
| `Tap` | A ring where a finger went. Without it the app appears to navigate itself |
| `<Phone bare>` | Hands the whole screen over — a real capture already contains its own status bar and tab bar |

**Check `scrollRange()` before animating a scroll.** A capture only slightly
taller than the screen gives a few dozen pixels of travel: 1750×3820 in a
454×940 screen is 51px, which reads as a glitch. A small range means the page
was captured at the viewport instead of full-page, or the screen genuinely does
not scroll and the beat should hold.

**Screenshots and animation trade off against each other**, and this is the
thing to decide per beat. A screenshot is one flat bitmap — it can scroll, hold,
swap, zoom and be masked, but a single card cannot fly out of it and connect to
something else. Beats that need elements to come apart use the rebuilt
components in `story/product.tsx`; beats that need to say "this is really the
product" use a capture. The two are meant to be mixed in one film.

### When the captures arrive as device mockups

What actually arrived for `CampusTour` was not raw screenshots but seven
rendered **iPhone mockups** of the live site — frame, bezel, baked drop shadow —
at 804×1638 each. That changes three things, and none of them can be eyeballed:

**Do not put them in the phone shell.** The artwork already contains the phone.
`<Phone>` around a mockup is a phone inside a phone. The mockup is the element,
and it moves as one.

**They are viewport captures, so nothing scrolls.** Every file is exactly the
same height, which means there is no page below the fold. `scrollRange()`
returns nothing useful and the whole scroll machinery is dead weight. Detail has
to come from magnification instead — which is where `tour/device.tsx`'s `Lens`
came from.

**They carry the capture tool's own widget.** A black disc near the right edge,
same place on every shot, sitting *over* the app — covering a Connect button on
one screen and crowding the close button on another. Shipping it would put a
control in the film that does not exist in the product.

```bash
npm run probe-screens     # geometry and colour, before anything else
npm run screens           # patch: locate the screen, paint the widget out
```

`patch-screens.js` keeps originals in `public/screens/raw/` and re-derives from
them, so it is repeatable. Two things in it were measured rather than assumed,
after both guesses failed:

| Measurement | Why the obvious approach fails |
|---|---|
| The screen rect inside the frame | The device frame is light silver, so a luma threshold finds nothing. What separates frame from screen is a thin **black ring** — and the frame has a thin dark contour at its *outer* edge too, so the first dark run inward is the wrong one. Taking it put the screen edge at x=8 and gave an aspect of 0.494, where this device's screen is 0.461 |
| The widget disc | A fixed search window reached the bezel and grew the disc from 40px to 110px, so the fill spilled over the frame. Flood-filling the dark region from a seed cannot do that |

The fill is inverse-distance blending of four boundary samples, clamped to the
screen rect. On a flat field that is exact; over a photograph it reads as a soft
smear, which is still far less distracting than a black circle on someone's
shoulder.

### Screen recordings

Stills are not the only option — `src/skng/tour/clip.tsx` takes video. A
recording is the better source when it can be had: it carries the app's real
scroll physics, its real transitions and a real thumb, none of which can be
faked convincingly from a viewport still.

```bash
npm run probe-clip -- public/screens/scroll.mp4
npm run probe-clip -- public/screens/scroll.mp4 --stills 0.5,2.25,4
```

There are two ways to use one, and choosing wrongly is the usual mistake:

| | What you get | What it costs |
|---|---|---|
| **Play it** — `ScreenClip` | Real motion, real gestures | The recording's own timing, which will not land on the beat grid unless it happens to |
| **Mine it** — `--stills` | Exact frames as PNGs, animated on the grid through `Device` and `Lens` | No live motion — but a recording holds *every* intermediate state, so it is a far richer source of stills than a screenshot session |

**Prefer mining for anything cut to music; prefer playing for a single beat
that is specifically about interaction.**

`probe-clip` prints the `clip(...)` literal to paste, and warns when the source
is not 30fps — Remotion resamples by timestamp so playback stays correct, but a
60fps recording is contributing two source frames per rendered frame. Audio is
muted unconditionally: a screen recording carries UI clicks and whatever the
room sounded like, and the piece already has a bed.

`crop` trims fractions off the top and bottom before scaling. A raw phone
recording opens with the OS status bar — a real carrier, a real clock — and
closes with the home indicator; dropped whole into a frame that already has its
own chrome, that is two status bars.

## The working loop — script, storyboard, reference

Three pieces exist because the feedback loop was wrong. Four full renders went into
this project chasing things a one-minute check would have caught: a logo at half
size, a mark invisible against its own brand colour, a phone with 500px of dead
space above it.

### 1. The script is data — `src/skng/pulse/script.ts`

Everything anyone would want to change lives in one file that imports no React:
copy, scene lengths, which tab is lit, and every list row, message bubble and chip.

```ts
{
  id: "network",
  beats: 8,
  kicker: "Network",
  title: "Find the people who have been there.",
  tab: 2,
  screen: "Network",
  items: [{ kind: "person", who: "TA", name: "Tunde A.", meta: "Alumni, Software Engineer", alum: true }],
}
```

Timing is in **beats, not frames**. One beat is 18 frames at 100 BPM and 30fps, so
cuts land on the music by construction. `SkoolConnectPulse` throws at import if the
total drifts from 100 beats — otherwise the piece still renders and just quietly
stops landing on the beat.

Any scene id without a dedicated renderer falls through to the phone layout, so
adding a product screen needs no code — only a script entry with `tab`, `screen`
and `items`.

### 2. The storyboard — see it before you render

```bash
npm run storyboard      # ~45s, writes out/storyboard.png
```

All thirteen scenes as one contact sheet, each frozen 62% of the way through so
every entrance has landed. Numbered, labelled with scene id, timecode, beats and
frames. Judge layout, copy and pacing here; a full render is twenty minutes.

> Each cell shifts its scene's clock with `<Sequence from={-previewFrame}>`.
> `<Freeze frame={n}>` reads like the right tool and is not — on a one-frame
> composition it leaves every cell empty.

### 3. References — `refs/`

```bash
npm run ref -- refs/something.mp4
```

Frame-differences a reference to find its actual cut points, then fits a tempo to
them:

```
cutting   12 cuts over 60s · median shot 144 frames at 30fps
tempo     best fit 100 BPM (18 frames/beat) confidence 0.778 -> cut to music
          to match: set BPM 100 and make every scene a multiple of 18 frames
```

For an image it reports the dominant palette with shares and luminance, and whether
the frame is low-, mid- or high-key.

See `refs/README.md` for what direction to give alongside a reference. Dependency
free — it decodes small PNGs directly, because Remotion's bundled ffmpeg has no
`fps` filter and no `rawvideo` muxer.

> Cut detection needs a minimum gap between cuts. A hard cut is one spike in frame
> difference, but a fast move — a motion-blurred slam, a shader transition — is a
> *run* of large diffs. Without the gap, a piece with 12 real cuts reports 22, and
> the false ones drag the tempo fit below its confidence threshold.

## Adding a composition — the working recipe

Every piece in this repo was built and confirmed with the same five steps. Follow them
in order; each one fails loudly, so you always know which stage broke.

**1. Write the component.** Copy an existing file as the pattern: typed props exported
alongside the component, timing constants named and grouped at the top, springs for
entrances and `interpolate` for fades.

**2. Register it in `Root.tsx`.** Give it an `id`, dimensions, `fps`,
`durationInFrames`, and `defaultProps` typed with `satisfies`.

**3. Typecheck before rendering.** Rendering is slow; typechecking is seconds.

```bash
npm run lint
```

**4. Render it.**

```bash
npx remotion render <Id> out/<name>.mp4 \
  --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Success looks like `Rendered 90/90`, then `Encoded 90/90`, then a size line. Exit code 0.

**5. Verify the file rather than trusting the exit code.** Confirm the container really
holds what you intended:

```bash
node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe -v error \
  -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames \
  -of default=noprint_wrappers=1 out/<name>.mp4
```

Then look at actual frames — pick timestamps that land mid-animation, where mistakes
show, not just the final held pose:

```bash
node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe -v error \
  -ss 0.95 -i out/<name>.mp4 -frames:v 1 -vf scale=760:-1 -y frame.png
```

A mid-wipe frame is the useful one: if a reveal is broken, a half-revealed frame shows
it and a finished frame does not.

## Where output goes

| What | Where |
|---|---|
| Rendered video | `C:\Remotion\out\` (gitignored) |
| Live preview | `localhost:3001` via `pnpm pro`, or both views via `pnpm dev` |
| Extracted frames | wherever you point `-y` |

**Encode step fails but frames render fine?** Render an image sequence and encode
separately — this splits the long frame pass from the short encode:

```bash
npx remotion render <Id> out/frames --sequence --image-format=jpeg --jpeg-quality=94
ffmpeg -framerate 30 -i out/frames/element-%03d.jpeg -i public/bed.mp3 \
  -map 0:v -map 1:a -t <seconds> \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -movflags +faststart out/<name>.mp4
```

An image sequence carries no audio, so the bed is muxed in at this step rather than
coming from `<Track>`. That also means the tail fade `<Track>` applies is lost — add it
in ffmpeg, or accept a hard out on a test render.

> Remotion's bundled ffmpeg is a **stripped build**. It has `libmp3lame`, `aac` and
> `libx264`, but no `aevalsrc`, no `alimiter`, no `afade` and no `overlay`. Check with
> `ffmpeg -filters` before reaching for one rather than debugging the escaping.

**A graded piece will not encode at CRF 18.** Film grain is unique noise on every frame,
so inter-frame prediction has nothing to predict and the encoder preserves all of it.
`SkoolConnectPulse` came out at **586 MB** that way — roughly 78 Mbps. For delivery, cap
the rate:

```bash
-c:v libx264 -preset slow -crf 25 -maxrate 12M -bufsize 24M
```

Lowering the grain does **not** get you out of this. `SkoolConnectStory` runs grain at
0.13 — well under Pulse's 0.2 — and still came out at **331 MB** on plain `-crf 21`, or
29.5 Mbps for 90 seconds. Capped at `-crf 24 -maxrate 10M -bufsize 20M` it is 37.9 MB with
no visible loss. Assume any `<FilmGrade>` composition needs the cap.

That is 51 MB for the same 60 seconds, and the grain still reads. Ungraded compositions
are fine at CRF 18; check the file size on anything using `<FilmGrade>`.

**Render crashes partway with `target-closed` / "The browser crashed while rendering
frame N".** Memory, not code. At 1080x1920 with several full-frame composited layers,
concurrency 6 exhausts Chrome; 3 is stable. Lower `--concurrency` before suspecting the
composition.

## Status

Verified end to end: install, eslint, `tsc`, bundling, and full renders.

| Composition | Output | Result |
|---|---|---|
| `SkoolConnectStory` | `out/skoolconnect-story-90s.mp4` | h264 **1920x1080** 30fps, 2700 frames, 90.000s, AAC stereo, 37.9 MB |
| `SameQuestion` | `out/same-question-30s.mp4` | h264 1080x1920 30fps, 900 frames, 30.000s, AAC stereo, 9.6 MB |
| `CampusTour` | `out/campus-tour-38s.mp4` | h264 1080x1920 30fps, 1140 frames, 38.000s, AAC stereo, 14.3 MB |
| `AddToHome` | `out/add-to-home-36s.mp4` | h264 1080x1920 30fps, 1080 frames, 36.000s, AAC stereo, 39.2 MB |
| `NewMonth` | `out/september-2026.mp4` | h264 1080x1920 30fps, 480 frames, 16.000s, AAC stereo, 12.9 MB |
| `MonthPoster` | `out/september-2026-poster.png` | 1080x1920 still, 2.3 MB |
| `MonthlyUpdate` | `out/september-update-30s.mp4` | h264 1080x1920 30fps, 900 frames, 30.000s, AAC stereo, 44.7 MB |
| `Verified` | `out/skng-verified-30s.mp4` | h264 1080x1920 30fps, 900 frames, 30.000s, AAC stereo, 69.3 MB |
| `CharacterLab` | `out/character-lab.mp4` | h264 1920x1080 30fps, 180 frames, 6.000s, 136 kB |
| `SkoolConnectPulse` | `out/skoolconnect-pulse-60s.mp4` | h264 1080x1920 30fps, 1800 frames, 60.000s, AAC stereo, 56.3 MB |
| `CinemaProbe` | `out/cinema-probe.mp4` | h264 1080x1920 30fps, 300 frames, 10.000s, **+ AAC stereo**, 15.0 MB |
| `SkoolConnectReel` | `out/skoolconnect-reel-60s.mp4` | h264 **1080x1920** 30fps, 1800 frames, 59.93s, 10.4 MB |
| `SkoolConnectFilm` | `out/skoolconnect-60s.mp4` | h264 1920x1080 30fps, 1800 frames, 59.93s, 7.9 MB |
| `WelcomeScreen` | `out/welcome.mp4` | h264 1920x1080 30fps, 150 frames, 5.056s, 1.2 MB |
| `LowerThird` | `out/lower-third.mp4` | h264 1920x1080 30fps, 90 frames, 197 kB |

## Goal

A repeatable pipeline for short motion graphics: a library of composable, prop-driven
animated pieces, previewed in Studio and rendered to MP4. `WelcomeScreen` and
`TextMotion` are the reference pattern — a typed props contract, timing constants
declared at the top, and springs doing the motion.

### Browser Studio architecture (October 2026)

The default **Directed scenes** path asks AI for a validated JSON scene plan,
then renders that plan through `web/lib/story.tsx`. The plan records a visual
thesis, format, and 2–8 scenes with beats, copy, visual kind, motion, and an
optional image. The scene editor changes these choices without asking AI to
rewrite the implementation. `sourceFromPlan()` turns the plan into an exportable
TSX file for the existing sandbox, preview, save, and MP4 flow. Brand and
direction remain independent inputs.

The plan JSON is the portable edit format. The generated Studio TSX imports
`@/story`, so it runs in this browser sandbox and needs the same renderer module
if moved into a separate Remotion project.

`web/lib/plan.ts` owns the contract and rejects malformed or missing assets. To
add a visual ingredient, extend `SceneKind`, the validator, and the renderer in
`web/lib/story.tsx`. **Advanced code** remains for bespoke compositions that
need a new visual system. The renderer currently supplies five visual kinds;
review the scene plan and preview before publishing. The next quality step is
a contact sheet and evaluated examples across distinct briefs and brands.
