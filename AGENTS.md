# Splitter

A **headless** library for resizable panel groups (split views): panels sit side by side,
horizontally or vertically, and the user resizes them by dragging a separator, with the keyboard,
or from code; groups nest. It ships behaviour, accessibility and composable primitives. It ships
**no CSS, no icons, no cursors and no text**. Styling belongs 100% to the consuming developer; the
package never assumes Tailwind, shadcn or anything else.

Its behaviour reference is React Resizable Panels (`../references/react-resizable-panels`, MIT),
flex groups only. Its architecture is Fragiola's (`../guidelines`, the `fragiola-ecosystem` skill),
shared with Dockable (`../dockable`, the reference implementation) and Grid Layout
(`../grid-layout`): a framework-free core, a typed model of commands, an engine per group on
screen, and primitives under the Fragiola primitive contract, with the keyboard and right-to-left
from day one. Where this file is silent, the guidelines decide; where they are silent, imitate
Dockable.

Every piece of logic that isn't rendering lives in the core, so a new adapter is only rendering and
wiring.

| package | name | contains | depends on |
|---|---|---|---|
| `packages/core` | `@fragiola/splitter` | the typed model and its command bus, the JSON document and its JSON Schema, the pure layout rules, units, the engine (measurement, gestures, keyboard, RTL, ARIA values) | DOM only, zero runtime deps |
| `packages/react` | `@fragiola/splitter-react` | the `Splitter.*` primitives and hooks over the core, and the whole core re-exported | the core (`workspace:*`); peers `react`, `react-dom` (^19) |
| `packages/vue` | `@fragiola/splitter-vue` | the `Splitter.*` primitives (plain `.ts` render functions, no SFC) and composables over the core, `typedSplitter<Types>()`, and the whole core re-exported | the core (`workspace:*`); peer `vue` (^3.5) |
| `packages/angular` | `@fragiola/splitter-angular` | standalone attribute directives on the app's own elements (`splitterGroup`, `splitterPanel`, `splitterSeparator`, the `SPLITTER` array; signals, zoneless), the injection functions over the core, and the whole core re-exported; built by ng-packagr, published from `dist` | the core (`workspace:*`); peer `@angular/core` (^22) |

Private, never published: `apps/playground` (the dev app: the examples in place, scenarios,
unstyled fixtures for Playwright), `examples/shared` (`examples-shared`: what every framework's
examples share, framework-free), `examples/react` (`examples-react`: the site's React examples
and their embed), `examples/vue` (`examples-vue`: the same examples in Vue and their embed),
`examples/angular` (`examples-angular`: the same examples in Angular and their embed) and `site`
(the export for fragiola.com/splitter: the pages, the export and dev scripts, the contract and the
repository checks' tests).

## Non-negotiable rules

These are the decisions of Epic #7 (D1 to D10) and the ecosystem rules they build on. A change that
breaks one is a decision for the maintainer, not an implementation detail.

1. **Names (D1).** Packages `@fragiola/splitter` (core), `@fragiola/splitter-react`,
   `@fragiola/splitter-vue` and `@fragiola/splitter-angular`. Repo `fragiola/splitter`;
   fragiola.com slug `splitter`, title "Splitter"; www `devUrl` `http://localhost:5184` (5183 is
   reserved by `dnd`). React and Vue namespace `Splitter`. Core creators `createSplitterModel` and
   `createSplitterEngine`; the external ref is `createSplitterRef` / `useSplitterRef`.
2. **Glossary (D2).** A **group** lays out **panels** along one **orientation**, with a
   **separator** between neighbouring panels. A panel is **collapsed** or **expanded**. A separator
   is **dragging** while a gesture runs. The **layout** of a group maps `panelId` to size, a
   percentage from 0 to 100, summing to 100. The words never swap meaning, in code, docs or keys.
3. **Declarative primitives over a model (D3).** Panels are declared in the markup
   (`<Splitter.Panel id minSize maxSize collapsible …>`) and register in the model through
   commands, so middleware sees every change. The model holds every group's panels, their
   constraints, their sizes and their collapsed state. The outermost `Splitter.Group` creates the
   model unless one is passed; a nested group joins its parent's model, so one
   `model.get("splitter-json")` saves the whole layout. No Provider is required. Panel order comes
   from document position, never from mount order.
4. **JSON document (D4).** `{ version: 1, … }` holds what the user changed: each group's layout by
   explicit id, the collapsed state, and the size a panel returns to on expand.
   `createSplitterModel(json)` restores it; declared panels without a saved entry take their
   `defaultSize`. A round trip is stable. Constraints come from the markup and are not part of the
   saved document. `validateSplitter(json)` returns the issues; loading invalid JSON throws a
   `SplitterValidationError` with `issues` (each with its JSON path).
5. **Units (D5).** `minSize`, `maxSize`, `defaultSize`, `collapsedSize` and `collapsedThreshold`
   accept `%`, `px`, `em`, `rem`, `vh` and `vw`, with React Resizable Panels' interpretation of bare
   numbers and strings. The model stores sizes in `%` and constraints as declared. The engine
   reports each group's measured axis size and font sizes through a transient command, kept out of
   the JSON, so the model's rules resolve every unit without a DOM and `can` / `check` answer
   correctly.
6. **Geometry (D6).** Panels are CSS flex items whose grow factor equals their size, written as
   structural inline style from the first render, so server rendering does not shift the layout.
   The only inline style is structural: flex sizing, `overflow: hidden` on panels, nothing
   cosmetic. Group resize behaviour: `preserve-relative-size` (the default) or
   `preserve-pixel-size`.
7. **State (D7).** State is exposed only through `data-*` and ARIA: `data-orientation`,
   `data-collapsed`, `data-collapsible`, `data-disabled`, `data-dragging`, and
   `data-splitter-part` (`group` | `panel` | `separator`). Every element also has a path attribute,
   `data-splitter-path` (`/g0/p1`, `/g0/s0`). A boolean `data-*` is present or absent, never
   `"false"`. (The part attribute follows the ecosystem's open proposal, `data-<slug>-part`.)
8. **Interaction (D8).** Pointer Events with pointer capture, through the root's
   `ownerDocument`/`defaultView`: one path for mouse, touch and pen; no HTML5 drag and drop and no
   drag or resize library. A drag runs `{ transient: true }` steps, then one final commit that
   middleware can veto (a veto leaves the layout unchanged). The keyboard follows the WAI-ARIA APG
   **Window Splitter**: the separator has `role="separator"`, `aria-orientation`,
   `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-controls`; the arrows resize, Home
   and End move to the limits, Enter toggles collapse. A double click resets the layout; disabling
   it is an option.
9. **RTL (D9).** A horizontal group follows the inline direction (`dir`). Sides are logical, and
   RTL is a mirror, not a fork.
10. **Accessible names (D10).** Primitives render only their children and set no `aria-label`.
    Every name comes from the consumer. The docs have an accessible-names page.
11. **The core rules** (guidelines `architecture/core-and-adapters.md`, enforced by
    `packages/core/tests/guard.test.ts` once the core lands): the core never imports `react`,
    `react-dom` or any framework type; it has **zero runtime dependencies**; it never touches
    global `document`, `window`, `requestAnimationFrame`, `ResizeObserver` or `crypto` (all DOM
    access goes through the root's `ownerDocument`/`defaultView`; ids come from an injectable
    `createId`); **no `any`** in exported declarations (the guard test and `scripts/check-dts.ts`);
    no CSS class names. Layout rules are pure functions; **inputs are never mutated**.
12. **The model API** (guidelines `architecture/model-api.md`, Dockable's catalogue). The model
    and the engine expose exactly the five verbs `run(key, payload, options?)`, `can`, `check`,
    `get`, `is`, plus `use`, `subscribe` and `dispatch`; a new read or question is a new key, never
    a new method. State is plain, immutable, frozen JSON-shaped data; only `model.run` changes it.
    Commands never throw on bad input: they return `{ ok: true, value } | { ok: false, error }`.
    Every command is declared with `defineCommand` and JSON Schemas for its payload and result;
    `model.get("commands")` lists them, `dispatch` validates untrusted JSON, `batch` is one atomic
    step, and `site/docs/api/commands.mdx` is generated from the registry (`pnpm check` fails on
    drift). Everything only an adapter calls is under `engine.adapter`.
13. **Model API naming.** Keys are kebab-case and typed by a registry; a key and its payload read
    as one sentence. A command name has a dot, `<entity>.<verb>` (`panel.resize`,
    `group.set-layout`); an engine action never has one (`measure`, `focus-separator`). A field
    holding an id is `<entity>Id` (`panelId`, `groupId`, `separatorId`), except an entity's own
    `id`. A `get` key names its result and ends in `-by` when it takes an id (`panel-by { id }`,
    `layout-by { groupId }`); one that takes nothing has a plain name (`groups`, `splitter-json`).
    An `is` key is the question after "is": `<entity>-<state>` (`panel-collapsed { panelId }`).
14. **The primitive contract** (guidelines `components/primitives.md`, Dockable's). One namespace
    (`Splitter.Group`, `Splitter.Panel`, `Splitter.Separator`), hooks exported as the lower layer;
    `render`, never `asChild`; `ref` a plain prop, merged with the primitive's own; arbitrary props
    forwarded, handlers internal first then the consumer's; `className` and `style` a value or a
    `(state) => value` function, consumer style merged under the structural style; **inline style
    structural only**; state only through `data-*` and ARIA (D7); **no text and no names** (D10).
    The adapter renders and wires; it never re-implements a rule the core has: a decision it needs
    is a new core key.
15. **App policy stays in the app.** Persistence, undo/redo, translations, cursors and any
    cosmetic style belong to the examples (copyable code and CSS), never to a package.
16. **Versions and tooling.** pnpm 11, Node ≥ 24, TypeScript 7, tsdown, Vitest 5, Biome 2.5,
    Vite 8, Playwright (Chromium), React 19. Pin dependencies to exact versions published at least
    7 days ago (`npm view <pkg> time --json`). The workspace packages resolve to their sources
    through the `@fragiola/source` export condition (`scripts/source-condition.ts`, the tsconfig's
    `customConditions`, the Vitest configs); the published `exports` are `publishConfig.exports`,
    dist only. Packed and published only with pnpm, and only through the release workflow.

## Commands

| command | does |
|---|---|
| `pnpm install` | install dependencies (CI: `--frozen-lockfile`) |
| `pnpm check` | Biome lint + format + assist (non-mutating), then `check:layout` and `check:commands` |
| `pnpm check:layout` | the source layout check (`scripts/check-layout.ts`, from Dockable): every tracked name kebab-case, a package's `src/` root holds only its entries |
| `pnpm check:commands` | builds the core and fails when `site/docs/api/commands.mdx` differs from the registry (`packages/core/scripts/generate-command-docs.ts`; `pnpm --filter @fragiola/splitter generate:commands` rewrites it) |
| `pnpm check:fix` | Biome check with auto-fix |
| `pnpm typecheck` | `pnpm -r typecheck` (TypeScript 7, no emit; `examples/vue` runs vue-tsc on TypeScript 6.0.3, pinned in that app only, over the packages' sources too; `packages/angular` and `examples/angular` run `ngc` with strict templates on TypeScript 6.0.3, pinned in each only) |
| `pnpm test` | Vitest across the projects: `core` (node), `react` (jsdom), `vue` (jsdom, `@vue/test-utils`; its server tests in node), `angular` (jsdom, `@analogjs/vitest-angular`, a zoneless TestBed), `playground`, `examples-shared`, `examples-react`, `examples-vue`, `examples-angular` (its kit's render tests in a zoneless TestBed), `site` |
| `pnpm build` | `pnpm -r build` (tsdown for the core, React and Vue; ng-packagr then `scripts/publish-manifest.ts` for Angular; Vite for the playground and the embed), then the `.d.ts` check (`scripts/check-dts.ts`: no `any`, ignoring only the Angular compiler's `ɵ` metadata, and no reference to a source map that is not built) |
| `pnpm e2e` | Playwright, one app after the other: the playground (Chromium and Firefox, its dev server on 5173, `PLAYGROUND_PORT` moves it), then each examples app's shared suite (`examples/shared/e2e`) against a production build of its embed (on 4340 + the framework's index: React 4340, Vue 4341, Angular 4342; `EXAMPLES_E2E_PORT` moves it). The examples suite builds against the packages' `dist`: run `pnpm build` first. `pnpm exec playwright install chromium firefox` once |
| `pnpm dev` | the playground on 5173 (`PLAYGROUND_PORT`): every example with its themes and source, the scenarios, the fixtures. The embed alone: `pnpm --filter examples-react dev` on 5184, `pnpm --filter examples-vue dev` on 5185, `pnpm --filter examples-angular dev` on 5186 (`PORT`) |
| `pnpm site:export --base /splitter --out <dir>` | the site export, contract v1.7 (`../www/CONTRACT.md`): builds the packages and every framework's embed (React, Vue, Angular) for `<base>/embed/<framework>/`, writes `project.json`, `docs/`, `examples.json` and each embed's `manifest.json`, then validates the output (`site/contract.ts`) and exits non-zero on any problem. It only replaces a previous export |
| `pnpm site:dev --base /splitter --port 5184` | every framework's embed with hot reload behind one Node proxy (`site/dev-proxy.ts`, no dependency) under `<base>/embed/<framework>/`, for `www` in dev (`devUrl` `http://localhost:5184`) |
| `pnpm --filter examples-react vendor` | vendors Fragiola UI into `examples/react/src` (`scripts/vendor-fragiola.ts`; `FRAGIOLA_REGISTRY` points it at a registry URL or a local `public/r` directory); the copies are committed |

| `pnpm check:package` | builds the packages, packs each with pnpm and checks the tarballs (`scripts/check-package.ts`, from Dockable): the packed `exports` are the repo's without the source condition (`types`/`import`/`default`, `dist` targets), publint (strict), attw (`esm-only`), each adapter of `ADAPTERS` pins the core exactly, and its smoke app (outside the workspace, that adapter's tarball only: React, Vite + React checked by `tsc`; Vue, Vite + Vue with a single-file component checked by vue-tsc on TypeScript 6; Angular, Vite + `@analogjs/vite-plugin-angular` with a standalone component checked by `ngc` on TypeScript 6, packed from its `dist`) typechecks, builds and loads its dev server. `--tarballs <dir>` checks given tarballs (the release workflow's) |
| `pnpm changeset` / `release:version` | Changesets: add a changeset / bump the versions (the release workflow runs the latter); core and adapters are one `fixed` group (`@fragiola/*`). Releasing: `docs/releasing.md` |

## CI

`.github/workflows/ci.yml` (its comment header describes every job) runs Checks, Package
(`pnpm check:package`), Changesets (a PR that changes what a package ships needs a changeset;
skipped for the Version Packages PR), Site export and, on a push to main, the www trigger. The E2E
suites run only on pull requests and on a manual run (Epic #26, from fragiola/data-grid). A
`Changes` job picks the suites a pull request can affect (`scripts/e2e-suites.ts`, a `git diff`
against the base, tested by `site/tests/e2e-suites.test.ts`): none for docs only (`site/docs/**`,
`*.md`, `AGENTS.md`); `packages/react` or `examples/react`: the playground and examples react;
`packages/vue` or `examples/vue`: examples vue; `packages/angular` or `examples/angular`: examples
angular; any other path, and a manual run: every suite. Only those may skip: a new rule names what
it skips, never what it runs. The E2E jobs run in `mcr.microsoft.com/playwright:v<version>-noble`
(`--user 1001`), its tag the version of `@playwright/test` (`site/tests/ci-workflow.test.ts`):
upgrading Playwright changes both. No shards: add `--shard` only for a suite whose test step takes
more than about 3 minutes.

## Repository layout

```
packages/core/      @fragiola/splitter        src/<domain>/ (state, commands, schema, layout, units, engine, keyboard), tests/ mirroring it, tests/types/
packages/react/     @fragiola/splitter-react  src/components/, hooks/, utils/; entries index.ts, parts.ts, context.ts
packages/vue/       @fragiola/splitter-vue    src/components/, composables/ (+ internal.ts), utils/ (primitive.ts, render.ts from Dockable); entries index.ts, parts.ts, typed.ts, context.ts; tests/ (+ tests/types/)
packages/angular/   @fragiola/splitter-angular src/public-api.ts, src/lib/ (splitter.ts, context.ts, directives/*.directive.ts, inject/, utils/); ng-package.json, tsconfig.build.json, scripts/publish-manifest.ts; tests/ (+ tests/types/)
apps/playground/    playground                src/shell/ (catalog, stage, source), src/scenarios/<area>/<id>.tsx (dev-only), src/fixture/ + fixtures/<name>/index.html (unstyled, for Playwright), e2e/, tests/
examples/shared/    examples-shared           src/meta/<slug>.ts, src/themes/, src/embed/, src/framework.ts, scripts/ (examples-lib, generate, manifest), e2e/ (every spec, every framework), tests/
examples/react/     examples-react            src/examples/<slug>/ (index.tsx, styles.ts), src/examples/_kit/ (persistence.ts, undo.ts), src/embed/, vendored Fragiola UI (src/components, lib, styles), scripts/vendor-fragiola.ts, tests/
examples/vue/       examples-vue              src/examples/<slug>/ (index.vue, kebab-case .vue siblings, styles.ts and _kit/ copied from React), src/embed/, the kit over Reka UI (src/components), src/lib and src/styles copied from React, tests/ (examples, kit, vendored)
examples/angular/   examples-angular          src/examples/<slug>/ (index.ts default-exporting a standalone component with an inline template, kebab-case .ts siblings, styles.ts and _kit/ copied from React), src/embed/, the kit's directives (src/components: clickable, switch), src/lib and src/styles copied from React, tests/ (examples, kit, vendored)
site/               export.ts, dev.ts, dev-proxy.ts, sources.ts, contract.ts, project.json; docs/ (config.json, index.mdx, getting-started/, concepts/, guides/, api/); tests/ (contract, docs-reference, dev-proxy, the repository checks)
site/docs/api/      commands.mdx              generated from the command registry (do not edit)
docs/               docs-examples-gaps.md     what the docs and examples work around, with the proposed API; releasing.md (the release runbook)
scripts/                                      check-layout.ts, check-dts.ts, check-package.ts, source-condition.ts, e2e-suites.ts, dts-map-comment.ts (the tsdown `build:done` hook: the built `.d.ts` names no source map)
.changeset/         config.json               one fixed group @fragiola/*, changedFilePatterns; the pending changesets
.github/workflows/  ci.yml                    check, typecheck, test, build; package; changesets; the playground's e2e; one e2e job per examples app; site export; the www trigger
                    release.yml               Version Packages PR, then pack, check --tarballs and publish over OIDC from the `npm` environment
```

## Provenance: React Resizable Panels

`../references/react-resizable-panels` (v4.18.0, MIT) is the **behaviour reference only**: read it,
never modify it, never copy it. Only its flex groups (`Group`, `Panel`, `Separator`) are in scope;
its Grid, its Workspace (Dockable covers tabsets), separator previews and invisible extended hit
targets are not. What Splitter takes from it is behaviour (constraints, units, collapse thresholds,
the restore size on expand, group resize behaviour, normalization), checked by tests against it.
The model, the commands, the engine and the primitives are Fragiola's own. A file whose algorithm
is nonetheless derived from it starts with a header naming the project, the upstream file, the
copyright line and the MIT licence, and the guard test lists it.

## Conventions

- Biome: 4-space indent, double quotes, LF, trailing newline, organized imports.
- TypeScript strict with `noUncheckedIndexedAccess` and `verbatimModuleSyntax`. Do not relax it;
  a blanket `!` on every index access is not a fix.
- Code, docs and commit messages in English.
- Commits are gitmoji-conventional: `✨ feat(core): …`, `🐛 fix(react): …`, `✅ test(core): …`,
  `🔧 chore: …`, `👷 ci: …`, `📝 docs: …`. One coherent change per commit.
- Branches: `<type>/epic-<n>-<short-description>`; one worktree per Epic under `.worktrees/`.
- **Source layout** (guidelines `repository.md#source-layout`, enforced by `pnpm check:layout`):
  every file and folder name is kebab-case (the kebab-case of its main export:
  `useSplitterRef` → `use-splitter-ref.ts`); a `src/` is never flat: its root holds only the
  entries (`index.ts`, `parts.ts`, `context.ts`, and Vue's `typed.ts`), everything else lives in
  a folder named after what it holds. One public component, hook or function per file, with its
  types beside it; hooks only the primitives call live in `hooks/internal.ts` (Vue:
  `composables/internal.ts`). No barrel files inside the folders. A reorganization is its own
  change.
- Unit tests live in each package's `tests/`, mirroring `src/` in the core; type fixtures in
  `tests/types/` (`@ts-expect-error` marks what must not compile).
- Every rule a reviewer would otherwise have to remember is a test.
- Every PR that changes what a package ships carries a changeset (`pnpm changeset`; CI's Changesets job fails without one).

## Decisions taken during implementation

- **Issue #1:** tool versions are grid-layout's pins (pnpm 11.23.0, TypeScript 7.0.2, Vitest
  5.0.2, Biome 2.5.14, tsdown 0.23.0, Vite 8.3.1, jsdom 30.1.1, React 19.3.0, `@types/node`
  24.13.6), unchanged. The root Vitest config lists `apps/*` (not `apps/playground`) so it runs
  before the playground exists. The React package re-exports the core from day one
  (`export * from "@fragiola/splitter"`), which exercises the source condition and the build.
- **Issue #2 (core):**
  - **Surface.** `createSplitterModel<Types>(json?, { createId? })`, `createSplitterEngine(model,
    { keyboardStep?, resetOnDoubleClick? })`, `validateSplitter`, `SplitterValidationError`, `veto`,
    the pure rules (`adjustLayoutByDelta`, `validateLayout`, `defaultLayout`, `normalizeLayout`,
    `resizePanel`, `preservePixelSizes`, `separatorValues`, `validatePanelSize`,
    `resolveConstraints`), the units (`parseSize`, `sizeToPercentage`, `sizeToPixels`) and
    `separatorKeyIntent`. The model has no `state` property (unlike Dockable): the state is
    `model.get("state")`, so the surface is exactly the eight verbs.
  - **Types registry** is ids only: `SplitterTypes { groupId; panelId }` narrows every id field of
    payloads and keys. Panels carry no app data.
  - **Commands:** `group.add|update|remove|set-layout|reset|measure`,
    `panel.add|update|remove|resize|collapse|expand`, `separator.move|update`, `batch`. Transient-capable:
    `group.set-layout`, `group.measure`, `panel.resize`, `separator.move`, `batch`.
    `group.update`, `panel.update` and `separator.update` exist because markup props change.
  - **Separators are derived**, never registered: one between each pair of neighbouring panels,
    id `` `${beforePanelId}:${afterPanelId}` `` (a lookup tries every colon, so ids may hold one).
    What a separator's markup declares (`disabled`, `resetOnDoubleClick`) is stored on its group by
    `separator.update` and forgotten when the separator disappears.
  - **Order:** `panel.add { order }` (default: after the others); panels sort by `order`, ties keep
    registration order. `engine.adapter.syncOrder(groupId)` sorts the bound panel elements by
    `compareDocumentPosition` and runs one batch of `panel.update { order }`.
  - **Registration needs the group first:** `panel.add` on a missing group is `not_found`. An adapter
    registers a group and its panels in one `batch` (effects run child first). `parentPanelId` is
    recorded but not checked, and `group.remove` does not cascade to nested groups.
  - **Layout on structural change** (panel added or removed): the saved layout once the group
    holds exactly the saved panels, else the layout the group last had with the new panel set
    (`layoutMemory`, see *Layout memory* below), else the default layout of the new set. A group remembers whether its layout is still the default
    (`pristine`); a pristine layout is derived again when constraints or the measure change.
  - **Document v1:** `{ version: 1, groups: [{ id, panels: [{ id, size, collapsed?, restoreSize? }] }] }`,
    ids required (they must match the markup, so none is generated at load). A loaded group is
    pending until its panels register; `splitter-json` writes registered groups (not pristine
    ones, see the review fixes), then pending ones as loaded (stable round trip). A collapsed saved panel comes back at its current collapsed size.
    `__proto__` is refused as an id.
  - **Units:** a percentage resolves with no measure; px, em, rem, vh and vw need `group.measure`
    (axis size = sum of the panels' layout sizes, fractional: client rects brought back to layout
    pixels, never `offsetWidth`, whose whole pixels made a constant group's axis flip while a
    separator moved, the group's font size for `em`, the root's for
    `rem`, the viewport). Until then they count as absent (min 0, max 100, no default) and
    `panel.resize` with such a size is `refused`. `em` uses the group's font size, not the panel's.
  - **Disabled:** a disabled panel never moves through `separator.move`; code (`panel.resize`,
    `panel.collapse`/`expand`, `group.set-layout`) may resize it, as RRP's imperative API does. A
    disabled separator or group makes `separator.move` `refused`.
  - **Collapse:** `panel.collapse` / `panel.expand` are `refused` on a non-collapsible panel and
    when the other panels cannot make room; the restore size is recorded whenever a change
    collapses a panel, and expanding falls back to the minimum (1% when it is 0).
  - **Engine:** one engine binds any number of groups of a model. A drag sends
    `separator.move { delta, origin, source: "pointer" }` transient steps measured from the drag's
    start, then one non-transient move (none for a click without movement); when that commit is
    refused, a transient `group.set-layout` with `meta.restore` puts the origin back.
    `pointercancel` / `lostpointercapture` commit the last step, as RRP does. Keyboard step 5% by
    default; only handled keys are `preventDefault`ed (none with Alt, Ctrl or Meta held, and Enter
    only when a panel toggles); Enter runs a keyboard `separator.move` on
    that separator by the distance from the panel before it to its collapsed size (or, collapsed,
    to its restore size, else its minimum, 1% when 0), or from the panel after it when only that
    one is collapsible (Epic #38), as React Resizable Panels'
    `adjustLayoutForSeparator`, so disabled panels keep their sizes (it used to run
    `panel.collapse` / `panel.expand`, code semantics); F6 cycles focus. A double click resizes the panel before the
    separator (else after) that declares a `defaultSize` back to it, unless a panel beside the
    separator is disabled (`separator-resettable` says no then). The engine writes nothing to
    the DOM besides pointer capture and focus; ARIA comes from `engine.get("separator-aria-by")`
    (`aria-orientation` is across the group's). `engine.use` / `subscribe` / `dispatch` wrap the
    engine actions (`measure`, `focus-separator`) and its view events.
  - **Provenance:** the layout files listed in the guard test, and three test files ported from
    RRP's own tests (`adjustLayoutByDelta`, `validateAxisLayout`, `getImperativeItemMethods`), carry
    RRP's MIT header; the root and package `LICENSE` files carry its notice.
  - The core's tsconfig loads `@types/node` (for the tests and the generator); the guard test fails
    on any Node-only API in `src/`.
- **Issue #3 (React adapter):**
  - **Surface.** `Splitter.Group` (`id`, `orientation`, `disabled`, `model`, `layout`,
    `defaultLayout`, `onLayoutChange`, `onLayoutCommit`, `splitterRef`, and, read once by a root
    group, `keyboardStep` and `resetOnDoubleClick`), `Splitter.Panel` (`id`, the eight constraints,
    `onResize(size, previous)`, `onCollapse`, `onExpand`), `Splitter.Separator` (`disabled`,
    `resetOnDoubleClick`); hooks `useSplitter()` / `useSplitter(splitterRef)`, `useGroup()`,
    `usePanel(options)`, `useSeparator(options)`, `useSplitterRef()`. Part states are
    `GroupPartState`, `PanelPartState`, `SeparatorPartState` (the core already exports
    `GroupState`, `PanelState`, `SeparatorState`). `useGroup()` reads the enclosing group (the
    group's registration needs its context, so it lives in `Splitter.Group`); `usePanel` and
    `useSeparator` register their part.
  - **Core keys added for the adapter:** `engine.adapter.syncSeparators(groupId, elements)` (the
    n-th separator element of a group in document order is its n-th separator: the markup does not
    say which panels a separator sits between); `group.remove { keepLayout }` (a layout the user
    changed becomes a saved group until the group registers again, so a StrictMode double mount or
    a remount keeps it; it stays in `splitter-json`); `group-path-by`, `panel-path-by`,
    `separator-path-by`; `createSplitterRef` / `attachSplitterRef` in the core, as Grid Layout's
    ref. The engine listens to the model only while a group is bound, so creating one has no side
    effect and React may create it during render; React never calls `destroy`, it unbinds.
  - **Paths:** `/g<n>` for the n-th root group of a model, `<panel path>/g<n>` for a group nested in
    a panel, `<group>/p<index>` and `<group>/s<index>` by model order; n counts registration order
    (document order at mount). A part has no path (nor a separator its ARIA values) until it
    registers, which happens before the first paint; the server HTML has none.
  - **Registration:** panels register in their layout effects; while their group is not registered
    (React runs child effects first) they wait in the group's registry, and the group runs one
    `batch` (`group.add`, the waiting `panel.add`s, and `group.set-layout` for `layout`, else
    `defaultLayout` when the model has no saved layout for the group, only when `model.can` accepts
    it). Then `syncOrder` and `syncSeparators`. A second group with a taken id is reported in the
    console and does not register. Unmount undoes every step (React tears a parent down before its
    children, so `group.remove` takes the panels with it).
  - **Controlled layout:** `layout` is applied when the group registers and whenever its values
    change to other than the model's layout (a prop fed back by `onLayoutChange` runs nothing, so
    drag steps stay transient and a veto's restore holds); the adapter does not snap the model back when the parent ignores `onLayoutChange`
    (that would fight a drag mid-gesture). A middleware vetoes changes the app refuses.
    `onLayoutChange` fires on every commit that changes the layout (drag steps and the registration
    included), `onLayoutCommit` on every non-transient commit that is about the group (it changes
    its layout, or names the group, one of its panels or separators) and leaves a layout other
    than the last one committed; the markup's commands (`meta.source: "adapter"`: registration, a
    controlled `layout`) only move that baseline, so mounting fires no commit.
  - **Structural style:** group `display: flex`, `flex-direction`, `flex-wrap: nowrap`; panel
    `flex: <size> 1 0`, `overflow: hidden`; separator `flex-grow: 0`, `flex-shrink: 0`,
    `touch-action: none` (pointer drags on touch screens need it). Before a panel's size is known
    (no `layout`, `defaultLayout` or saved layout), it renders `flex: 0 1 <defaultSize>` when it
    declares one, else `flex: 1 1 0`, the same on the server and in the hydration render.
  - **Ids:** default ids come from `useId`. A panel's DOM `id` is its panel id (the separators'
    `aria-controls` points at it). A separator's `data-orientation` is its own (`aria-orientation`),
    as Dockable's splitter.
- **Issue #4 (examples and playground):**
  - **Imitated** grid-layout's `examples/shared`, `examples/react` and `apps/playground` (its
    cleanest copies of Dockable's), plus Dockable's scenarios (`src/scenarios/<area>/<id>.tsx`, areas
    `layout` and `api`). Copied files keep a "From Grid Layout / From Dockable" header.
  - **Frameworks:** `examples/shared/src/framework.ts` lists react, vue and angular with their entry
    files, adapter packages and icon packages; `COMPLETE_FRAMEWORKS` (`e2e/available.ts`) was
    `["react"]` only, so a Vue or Angular app may ship a subset while it is written (a spec for an
    example it lacks is skipped); each joins the list when it has every example (Vue did with
    Issue #9).
  - **Examples (15; 25 since Epic #22, Issues #19 to #21; 26 since Epic #30):** `basic-horizontal`, `vertical` (getting started); `nested-groups`,
    `conditional-panels` (layouts); `size-constraints`, `fixed-size-panels`, `disabled-panels`
    (constraints); `collapsible-sidebar` (collapsing); `keyboard`; `rtl-layout`,
    `styling-showcase` (styling); `controlled-from-code`, `persistent-layout`, `undo-redo`
    (model API); `ide-layout` (apps). The categories are `CATEGORIES` in `meta-types.ts`. Their
    `docs` links name the pages Issue #5 writes; the site export's link check settles them.
  - **Themes:** two, `light` and `dark` (the minimum), with grid-layout's palette values and the
    splitter tokens `--sp-font`, `--sp-font-size`, `--sp-panel-padding`, `--sp-radius`,
    `--sp-border`, `--sp-shadow`, `--sp-separator-size`, `--sp-separator-line`, `--sp-focus-width`,
    `--sp-title-weight`, `--sp-motion`, and per palette `--sp-canvas-bg`, `--sp-panel-line`,
    `--sp-separator-color`, `--sp-separator-hover`, `--sp-separator-active`, `--sp-focus-line`
    (`tests/themes.test.ts` holds the list). Five since Issue #18 (below), with the separator-shape
    tokens `--sp-separator-grab`, `--sp-grip` and, per palette, `--sp-separator-bg`.
  - **Styling rules enforced by `examples/react/tests/examples.test.ts`:** no class string or
    `cn()` in a `.tsx`, `#/` and the listed packages only (`@/` refused), no fixed colour in a
    `styles.ts`, and every resize cursor behind a `data-` variant. State is styled with data
    variants only (`data-dragging:`, `in-data-collapsed:`, `not-data-disabled:hover:`), never a
    `className` function of the part state, so the markup ports to Vue and Angular unchanged.
  - **Specs reach the examples through** `data-splitter-path`, `data-splitter-part`, roles,
    accessible names and test ids. `openExample` waits for `/g0` (a part has a path once it
    registered). Every example has a smoke spec in both themes, an iframe spec (`host.html`, ready
    once) and a dedicated spec in `e2e/examples/<slug>.spec.ts`.
  - **Kit:** `_kit/persistence.ts` (guarded `localStorage` load/save/forget) and `_kit/undo.ts`
    (a history over `model.subscribe`: a whole drag is one step, measured from the last committed
    layouts; what carries `meta.source: "adapter"` is not a step; undo and redo run one `batch` of
    `group.set-layout`). The kit describes the model structurally and never imports the package.
    `persistent-layout` validates the saved document with `validateSplitter` before
    `createSplitterModel(json)`, so a corrupt entry falls back to the defaults.
  - **Fragiola UI** vendored from the local `../ui` checkout (d859caa), its registry built with
    `packages/registry/scripts/build-registry.ts --out <tmp>` and passed as `FRAGIOLA_REGISTRY`;
    the headers name `https://fragiola.com/r/<item>.json`, the same as grid-layout's copies
    (`clickable` is byte-identical). Items: theme, eight palettes, badge, clickable, switch, text
    (with their dependencies cn, choice, field).
  - **Ports and versions:** examples dev 5184 (`PORT`), playground 5173 (`PLAYGROUND_PORT`), the
    examples e2e server 4340 (grid-layout uses 4320: both can run at once). Playwright 1.63.0,
    Tailwind 4.3.3, `@vitejs/plugin-react` 6.1.1, `@base-ui/react` 1.8.0, `lucide-react` 1.48.0,
    `tw-animate-css` 1.4.0, `clsx` 2.1.1, `tailwind-merge` 3.7.0, `tailwind-variants` 3.3.1:
    grid-layout's pins. The examples' Playwright project is Chromium only (no touch examples);
    the playground runs Chromium and Firefox.
  - **Fixtures:** one unstyled page, `fixtures/basic` (ltr) and `fixtures/rtl`, configured by the
    query (`orientation=vertical`, `veto=1` for a vetoing middleware), 600px of panels so 1% is
    6px. Its specs cover drags (transient steps, one commit, veto puts the origin back),
    the keyboard in both directions, collapse thresholds, conditional order and the part
    contract. `site/tests/noindex.test.ts` checks every HTML page for `robots: noindex`.
- **Issue #5 (site export and documentation):**
  - **Imitated** grid-layout's `site/` (the newest copy of Dockable's): `contract.ts` byte for byte
    plus one check, `export.ts`, `sources.ts`, `dev.ts` (default port 5184), `dev-proxy.ts`, and
    the `contract` and `dev-proxy` tests; `docs-reference.test.ts` is Dockable's, rewritten for
    this package (it follows `extends` into the package's own interfaces, so `PanelProps` is
    checked through `UsePanelOptions`).
  - **Added check:** a page's title never contains the project's title ("Splitter"): `www`
    appends it (CONTRACT §3.6). So the part pages are titled `Group`, `Panel`, `Separator` (the
    sidebar labels them `Splitter.Group`, …), and the docs-reference test checks that title.
  - **`examples.json` is generated**, not committed: `sources.ts` builds it from
    `examples/shared` (`CATEGORIES` as the levels, `THEMES` with their CSS), as grid-layout and
    Dockable do, so the levels and themes can never drift from the examples.
  - **Pages (36 plus the landing):** Getting started (5), Concepts (8), Guides (13), API
    primitives (5: `group`, `panel`, `separator`, `hooks`, `external-ref`), API core (5: `model`,
    `command-bus`, `commands` (generated), `json-document`, `engine`), More (the external "Found a
    problem?" link). Each behaviour is described on the page of the part it concerns, facts true
    by design included (Epic #38). The common primitive props live on `api/group#common-props`.
    The landing's showcase was `ide-layout`; since Epic #30 it is `observability-console`.
  - **Example docs links** now name these pages (`/docs/getting-started/first-split-view`,
    `/docs/guides/collapsible-panels`, `/docs/guides/size-constraints`, …); `disabled-panels`
    links `/docs/guides/size-constraints#disabled-panels-and-separators`. `ide-layout` has none.
  - **Snippets** were type-checked once against the packages' sources (a scratch tsconfig over the
    extracted `ts`/`tsx` blocks); the testing guide's two Vitest snippets were run. There is no
    permanent snippet check: it would need a compiler run per test.
  - The export is not run inside `pnpm test` (it builds every package and the embed); its
    validation is the same `validateSite` the contract test runs on the sources.
  - `docs/docs-examples-gaps.md` lists the workarounds, each with a proposed API.
- **Package gaps closed after Issue #5** (`docs/docs-examples-gaps.md`, *Closed gaps*):
  - **Layout memory.** `GroupState.layoutMemory` maps the JSON of a panel set's sorted ids
    (safe for any id) to the last layout the user gave the group with that set. It is written when
    the set changes, only for a non-pristine layout (a default one is derived again anyway), and
    read when the group enters a set it had: the remembered layout validated against the current
    constraints, not pristine. It lives in the state only, out of the JSON document (the document
    keeps one layout per group), and is lost with the group (`group.remove`, a remount): React
    Resizable Panels' memory is in-memory per mounted group too. No new key: it is a state field
    (`group-by`).
  - **`useSplitterState(selector, { splitterRef?, isEqual? })`.** Dockable's `useModelState`
    shape over `useSyncExternalStore`: the selector gets `(splitter, state)` (`splitter` being what
    `useSplitter` returns), runs once per model state or new selector, and an `isEqual` answer keeps
    the previous one. With a `splitterRef` it answers `undefined` while no group holds the ref (the
    overloads type it `S | undefined`); without one it throws outside a group, as `useSplitter`. It
    follows the model only, not the engine's view state. The undo guide and example keep their
    history's own store: its steps are app state, not a model answer.
  - **`dir` at runtime.** Each bound group has a `MutationObserver` from its element's
    `defaultView` on its `ownerDocument` (`attributeFilter: ["dir"]`, subtree), measuring the group
    again when a mutated element contains it (one observer per group, the smallest change; a `dir`
    inside its content is ignored). A direction set through CSS alone still needs
    `engine.run("measure", {})`, documented.
  - **`meta: { source: "adapter" }`.** There was no core convention besides the engine's
    `meta.restore`, so the adapter's commands for the markup (registration batch, `panel.add` /
    `panel.remove`, `group.update`, `panel.update`, `separator.update`, a controlled `layout`'s
    `group.set-layout`, `group.remove`) and the engine's `syncOrder` batch carry it; the React
    constant is `utils/adapter-run.ts` (not exported). A controlled `layout` counts as the
    markup's, since undoing it would fight the prop. `_kit/undo.ts` dropped its list of layout
    commands and its `steps` option.
- **Release readiness (Issue #6):**
  - **Not published.** The maintainer's npm account is suspended: nothing was published, no `npm
    trust`, no `npm` environment, no secret. `docs/releasing.md` opens with a *Status* section and
    the steps 1 to 9 the maintainer takes when the account is back; the packages stay at `0.0.0`
    and the two pending changesets (`minor` each) make the first release `0.1.0`. One changeset
    per package (`.changeset/splitter-core.md`, `splitter-react.md`). The account came back on
    2026-11-19: the *Status* section, the README's "Not on npm yet" line and `release.yml`'s note
    were removed, and the `npm` environment was created (runbook step 3).
  - **Copies of Dockable's**, names changed: `.changeset/config.json` (its `changedFilePatterns`
    kept whole, `ng-package.json` and `scripts/publish-manifest.ts` included, so the Angular
    adapter needs no edit), `release.yml` (only the repository guard differs), the CI Changesets, Package and trigger jobs, and
    `scripts/check-package.ts` with React only in `ADAPTERS` (the Vue and Angular smoke apps come
    with their Epics from Dockable's) but the `publishConfig.directory` support kept for Angular.
    Its tests are `site/tests/check-package.test.ts`. `scripts/exported-names.ts` was not copied:
    nothing here uses it yet.
  - **What prevents a publish today:** the publish mode runs only after the Version Packages PR is
    merged; no npm token exists; npm accepts the OIDC token only once `npm trust` names
    `fragiola/splitter`, `release.yml` and `npm`. GitHub would create a missing `npm` environment
    on its first use without a branch rule, so the runbook creates it (step 3) before that PR is
    merged.
  - **CI.** This repository's CI keeps running the checks on a push to `main` too (Dockable's runs
    only the trigger there); the Package and Site export jobs follow the same rule. The Site export
    job, announced since Issue #4, landed here. The trigger's step is skipped, not failed, without
    `WWW_DISPATCH_TOKEN`.
  - **actionlint** is not installed: the workflows were reviewed against Dockable's (`diff`) and
    parsed as YAML.
  - **Tool versions** (7-day rule, 2026-11-16): `@changesets/cli` 3.0.3, `@changesets/changelog-github`
    1.0.1, `@arethetypeswrong/cli` 0.18.5 (Dockable's), `publint` 0.3.25 (2026-10-01).
  - **`useSeparator`** sends only the props that changed since it last sent them, and the default
    (`disabled: false`, `resetOnDoubleClick: true`) for one that went back to `undefined`; it used
    to send nothing when both were `undefined`, so a separator stayed disabled.
- **Review fixes (after Issue #6):**
  - **Controlled `layout`** fed back by `onLayoutChange` runs nothing when it equals the model's
    layout (see Issue #3, *Controlled layout*).
  - **A vetoed drag leaves the group as it was** (D8). A layout is `pristine` when the caller
    says so or when it equals the group's default layout (it used to stay pristine only while
    unchanged), so the engine's restore after a veto, still one transient `group.set-layout` of
    the origin, makes a default layout pristine again. Transient steps record no restore size:
    the `Draft` knows whether its command is transient, and a drag's commit (`separator.move`
    with `origin`) records it from the origin, so a panel a drag collapses comes back to its size
    when the drag started (it used to be the size at the step before the collapse; React
    Resizable Panels records none for a drag). Keeping `pristine` through transient steps was
    tried and dropped: the engine measures the group again mid-drag (the panels resize), and a
    pristine layout is derived again on a measure, which reset the drag.
  - **The document leaves out pristine groups** (D4, "what the user changed"): a group with a
    default layout comes back from the markup, so a `px`/`em`/`rem` `defaultSize` is derived again
    at load instead of frozen in percent. A registered pristine group whose saved entry is still
    pending is written as loaded. A `group.reset` group drops out of the document (with its restore
    sizes: they go with the layout the user changed).
  - **Re-entrancy of dry runs.** A `run` or `dispatch` issued while a `can` or `check` runs (from
    a middleware) is `refused` and never runs; during a `run` it is still `queued`. Queuing it
    would make the dry run cause a side effect later. Dockable's bus has the same gap (its dry
    runs do not count as in flight, so such a command commits at once); its docs only say that
    dry runs must have no side effects, which this enforces. Proposed for Dockable, not changed
    there.
- **Issue #8 (Vue adapter):**
  - **Imitated** Dockable's and grid-layout's Vue adapters: components as plain `.ts` render
    functions (`definePrimitive`, `inheritAttrs: false`), `utils/primitive.ts` and
    `utils/render.ts` copied (grid-layout's `useExternal`, whose subscription is read reactively and
    ends with the component, also on the server), the same file names as React (`group.ts`,
    `panel.ts`, `separator.ts`, `use-*.ts`), and the registration logic ported line for line from
    React's `hooks/internal.ts` to `composables/internal.ts`. `GroupRegistry`, `panelStyle`,
    `shallowEqual` and `ADAPTER_RUN` are React's, unchanged.
  - **Surface.** `Splitter.Group` / `Panel` / `Separator` with React's props; the callbacks are
    props Vue binds from listeners (no `emits`, as grid-layout): `v-model:layout`
    (`onUpdate:layout`), `@layout-change` (the same event, React's `onLayoutChange`),
    `@layout-commit`, and the panel's `@resize`, `@collapse`, `@expand`. Bare boolean attributes
    (`<Splitter.Panel collapsible>`) are `true`, absent ones `undefined`. Composables `useGroup()`,
    `usePanel(options)`, `useSeparator(options)` (options a value, a ref or a getter) return
    `{ state, props }` as computed refs; `useSplitter()` inside a group returns the plain
    `{ model, engine, groupId }` (it never changes for a mounted group), `useSplitter(splitterRef)`
    a computed ref (`null` while no root holds the ref); `useSplitterRef()` is
    `markRaw(createSplitterRef())`; `useSplitterState(selector, { splitterRef?, isEqual? })` a
    computed ref, recomputed once per model state and when a reactive value the selector reads
    changes. `typedSplitter<Types>()` (Vue only, as Dockable's `typedDockable`) types the ids in
    templates. Runtime names are React's plus `typedSplitter` (`tests/exports.test.ts`).
  - **`as` and the `render` slot** replace `render` (Dockable's Vue): `as` is a tag or a component,
    the slot gets `{ props, state, children }`. `class` and `style` are plain attributes merged
    under the structural style, as in Dockable's Vue adapter: state-dependent styling goes through
    the `data-*` attributes or the `render` slot's `state` (no `(state) => value` form). A template
    `ref` on a part is its component (`$el` is the element), as in any Vue component. The default
    slots get `{ state }`.
  - **A new `id` or `model` remounts the group** (a wrapper keys the group on its id and its
    model, as Dockable keys its Root on the model): the group's context then never changes, and
    the panels register again with the new group. A panel's new `id` removes it under the old one
    and adds it under the new one, without remounting its content; a group nested in it stays
    mounted and runs `group.update` with the new `parentPanelId` (its panels, layout and layout
    memory stay). React does the same: its registration effect no longer depends on the parent
    panel id (it re-registered the nested group, which came back without its panels in the model,
    `panelIds: []`); a separate layout effect runs the `group.update`. The wrapper read
    the parent panel id in its render, so every resize of the parent panel rendered the nested
    group again: it reads nothing of the parent now. Its slots are passed as they come (not forced
    `$stable`): the wrapper renders again only for new props, attributes or slots, which the group
    must see.
  - **Lifecycle.** Vue runs a child's `onMounted` before its parent's and a parent's
    `onBeforeUnmount` before its children's, as React runs effects and cleanups, so registration is
    React's: panels wait in the registry, the group registers in one `batch` in its `onMounted`
    and removes itself (`keepLayout`) in `onBeforeUnmount`. Prop changes are `flush: "post"`
    watchers (React's layout effects); a controlled `layout` is watched deeply and copied out of
    any reactive proxy (`toRaw`), and runs nothing when it equals the model's layout (no echo of
    `update:layout`), so drag steps stay transient and a veto's restore holds.
  - **Listener order on separators.** The engine binds a separator's listeners when the group
    syncs it, after Vue attached the element's own; so `Splitter.Separator` takes the consumer's
    listeners for the engine's events (`onPointerdown`, `onPointermove`, `onPointerup`,
    `onPointercancel`, `onLostpointercapture`, `onKeydown`, `onDblclick`) out of the attributes and
    adds them to the element again after each bind: they run after the engine's, as in React.
    They run through `callWithAsyncErrorHandling` (`ErrorCodes.NATIVE_EVENT_HANDLER`, with the
    separator's instance), as Vue calls the listeners it attaches itself: an error (or a rejected
    promise) reaches `app.config.errorHandler` instead of escaping as an uncaught error.
  - **Tests** (`packages/vue/tests`): contract, nesting, conditional (with remounts), keyboard,
    pointer (veto, `v-model:layout`), props, SSR (`vue/server-renderer` + `createSSRApp`
    hydration, no mismatch reported) and a server render in the node environment, the state
    composable, the exports; type fixtures in `tests/types/`.
  - **Versions** (7-day rule, 2026-11-17): `vue` 3.5.45, `@vue/test-utils` 2.5.1; the smoke app's
    `@vitejs/plugin-vue` 6.0.10, `vue-tsc` 3.3.14, TypeScript 6.0.3 (Dockable's pins).
    `scripts/check-package.ts` takes them from `examples/vue/package.json` once that app exists
    (Issue #9) and from `VUE_SMOKE_VERSIONS` until then.
  - **Release.** Nothing is published yet, so the Vue package joins the first release
    (`.changeset/splitter-vue.md`, `minor`; `docs/releasing.md` steps 1, 4, 5 and *The Vue package*).
    CI needed no change besides its comment: the Vitest projects glob `packages/*`, and the
    Package job runs every `ADAPTERS` entry.
- **Issue #9 (Vue examples and docs):**
  - **Imitated** Grid Layout's `examples/vue` (the newest copy of Dockable's): `vite.config.ts`,
    `vite.shared.ts`, `vitest.config.ts`, `tsconfig.json` (vue-tsc on TypeScript 6.0.3, this app
    only), the embed (`src/embed/main.ts`, React's protocol and markup), the kit's
    `components/atoms/clickable.ts` and `components/ui/switch.ts` (Fragiola UI over Reka UI 2.11.0
    with the React kit's classes; Reka's switch also writes Base UI's `data-checked`), and the
    tests (`examples`, `kit`, `vendored`). Versions are Grid Layout's pins (`@lucide/vue` 1.70.0,
    `reka-ui` 2.11.0, `@vitejs/plugin-vue` 6.0.10, `vue-tsc` 3.3.14) and this repo's for the rest.
  - **Every example, same ids (15/15; 25/25 since Epic #22; 26/26 since Epic #30).** Each is `index.vue` (`<script setup>`) plus kebab-case
    sibling components where React has a second component in the file (`toolbar.vue`,
    `panel-toggle.vue`) and `undo-redo/use-undo-history.ts` (Grid Layout's composable). The
    markup keeps React's paths, roles, accessible names and test ids, so the shared suite passes
    unchanged: no spec was touched. `COMPLETE_FRAMEWORKS` is `["react", "vue"]`, and
    `tests/examples.test.ts` wants exactly React's ids.
  - **Copied, not shared:** `_kit/persistence.ts`, `_kit/undo.ts` and every example's `styles.ts`
    are React's files byte for byte (`tests/vendored.test.ts` compares them), as are `src/styles`
    and `src/lib/cn.ts` (with a "Copied from" first line). The kit stays inside each app, as the
    guidelines say (the code panel shows it). `ide-layout/files.ts` differs: its editor shows a
    Vue file (`workbench.vue`), so the tab reads its name from `ACTIVE`.
  - **Ports:** the Vue embed's dev server is 5185 (React's is 5184, www's `devUrl`, which the
    `site:dev` proxy serves; `site:dev` gives each app a free port anyway); its e2e server 4341
    (4340 + its index in `FRAMEWORKS`).
  - **Site:** `project.json` `frameworks` is `["react", "vue"]` (keyword `vue` added): the export
    emits `embed/vue/` with its manifest, and `site:dev` serves both embeds. A Vue example's
    manifest has `registry: []`: the Vue kit is not a registry item (Grid Layout's does the same).
  - **Docs:** `<Framework name="vue">` blocks where the code differs (the landing, introduction,
    installation, first split view, Group's controlled layout, hooks, external ref, composition);
    `api/vue.mdx` (the React-to-Vue mapping, the composables, `typedSplitter`) in its own sidebar
    section. `docs-reference.test.ts` checks the Vue reference (`allFields` takes the adapter's
    files). The Vue snippets were type-checked once with vue-tsc, as Issue #5's were.
  - **CI:** the e2e matrix lists every `examples/*/playwright.config.ts`, so the Vue job came with
    the app (only the header comment changed). `scripts/check-package.ts` now reads the Vue smoke
    versions from `examples/vue/package.json` only (the fallback pins are gone).
  - **A prop reaches a composable as a getter** (`useSplitter(() => props.splitterRef)`, `{
    splitterRef: () => props.splitterRef }`) in the examples and the docs: `props.splitterRef`
    read in `setup` would keep the first ref if the parent passed another one.
  - **Library fix:** the engine's `group.measure` run casts its payload to the registry's type:
    vue-tsc (TypeScript 6) compiles the core's sources and refused it; no runtime change.
- **Issue #11 (Angular adapter):**
  - **Imitated** Grid Layout's Angular adapter (the newest copy of Dockable's): `ng-package.json`,
    `tsconfig.json` / `tsconfig.spec.json` / `tsconfig.build.json`, `vitest.config.ts`,
    `scripts/publish-manifest.ts`, `tests/setup.ts`, the `fromStore` signal helper, the
    `inject-part.ts` shape and the exports test; Dockable's `dataAttr`, `bindStructuralStyle` and
    boolean inputs (`utils/helpers.ts`). The registration logic is the Vue adapter's
    (`composables/internal.ts`, `use-panel.ts`, `use-separator.ts`) ported to the directives;
    `ADAPTER_RUN`, `shallowEqual` and `panelStyle` are React's (the style as a record).
  - **Surface.** Attribute directives on the app's own elements, no template directives (the app
    writes nested groups in its markup, so there is no recursion to own): `[splitterGroup]`
    (inputs `id`, `orientation`, `disabled`, `model`, the model input `layout` (`[(layout)]`, its
    `layoutChange` is React's `onLayoutChange`), `defaultLayout`, `splitterRef`, `keyboardStep`,
    `resetOnDoubleClick`; output `layoutCommit`), `[splitterPanel]` (`id` and the eight
    constraints; outputs `resize` (`{ size, previous }`), `collapse`, `expand`),
    `[splitterSeparator]` (`disabled`, `resetOnDoubleClick`), each `exportAs` its selector with a
    `state()` signal (`GroupPartState`, `PanelPartState`, `SeparatorPartState`); `SPLITTER` lists
    them (React's `Splitter` namespace). Injection functions: `injectSplitter()` /
    `injectSplitter(splitterRef | () => splitterRef)` (a signal: inside a group it throws when read
    before the group has its inputs), `injectSplitterState(selector, { splitterRef?, isEqual? })`,
    and `injectGroup()`, `injectPanel()`, `injectSeparator()` (`{ state }` of the enclosing part:
    in Angular the directive is the lower layer, so they register nothing). `useSplitterRef` is the
    core's `createSplitterRef`. Bare boolean attributes are `true`. Runtime names are React's
    counterparts (`tests/exports.test.ts`); `typedSplitter` has none: a strict template infers a
    group's registry from its `[model]` (`id="nope"` does not compile).
  - **Rendering.** `data-*`, ARIA, `role`, `tabindex` and the panel's DOM `id` are host bindings;
    the structural style is written by an effect (`bindStructuralStyle`, Dockable's): Angular's
    styling precedence puts the app's static `style` above a directive's host style binding, so a
    host binding could not win over it, as the structural style must.
    The app's style bindings (`[style.overflow]`, `[style]`) are written by Angular whenever they
    change, after the effect: every render ends by writing the structural keys back where a binding
    replaced them (`afterEveryRender`, `write` phase, a comparison per key), so the structural
    style wins consistently, not only until the next resize (review; `contract.test.ts`, "never
    let a style binding override the structural style, even when it changes"). A key the part
    stops setting gets the value the app's binding last wrote.
  - **Lifecycle.** A group makes its model, engine and registry in its `ngOnInit` (its inputs are
    set; its parts' `ngOnInit` run after it) and registers in `afterNextRender`, once the panels
    of the first render (in an `@for`, in a child component) wait in its registry: one `batch`, as
    React and Vue. A panel binds its element and registers in its `ngOnInit`; a separator gives the
    registry its element there. Input changes are effects compared with what was last sent (Vue's
    watchers). Angular destroys a group's child views (an `@for` of panels) before the group, so a
    destroyed panel's `panel.remove` waits (`GroupRegistry.removePanelLater`); a group destroyed
    meanwhile drops it and its `group.remove { keepLayout }` takes the panels with their layout
    (React and Vue tear the parent down first). A panel created again under the same id before
    then removes the old one first.
  - **Panel changes wait for the render** (review): an `@for` creates a new item's views before it
    destroys the old ones, so replacing `b` by `d` in one tick passed through `[a, b, c, d]`, a
    state React never has. A panel created in a registered group now waits as a removal does:
    both run at `afterNextRender` or the next microtask, whichever comes first
    (`GroupRegistry.flush`), removals first, so the sequence is React's (`[a, c]`, `[a, c, d]`,
    `[a, d, c]`). A group nested in a new panel still registers in it: the parent's flush is
    scheduled when the panel initializes, before the nested group's own `afterNextRender`
    (tested). Pending changes carry their directive, so a panel destroyed before its add ran is
    only forgotten, and an old panel's removal never drops its replacement's add. Tests:
    `conditional.test.ts`, "a panel replaced in one tick never shares the group with the one it
    replaces", "a group nested in a panel added later registers in it".
  - **A layout set with a panel shown or hidden** (review): `[layout]` / `[(layout)]` changed in
    the same tick as an `@if` that hides or shows a panel names the panels of after the render,
    as React and Vue apply it. The group's layout effect first runs the pending panel changes
    (`GroupRegistry.flush`); a layout the model cannot take yet
    (`model.can("group.set-layout")` false: a panel not created yet) waits for `afterNextRender`,
    then runs whatever its result. While a layout waits, the model's layout is not written back
    to the app's (`[(layout)]` would overwrite the app's signal). Tests: `props.test.ts`, "applies
    a [(layout)] / [layout] set in the same tick as a panel hidden / naming a panel shown".
  - **A group's `id` and `model` are read once** (a directive cannot remount itself): a change is
    reported with `console.error`; the app creates the group again for another one
    (`@for (id of [groupId]; track id)`, tested). A new parent panel id moves a nested group in
    place (`group.update { parentPanelId }`), as React and Vue: the nested group's effect reads only
    the parent panel's id signal, so a resize of the parent changes nothing of it (tested).
  - **Listener order (core change).** Angular attaches a template's `(keydown)` when it creates the
    element, before the engine binds the separator. The engine now handles an event aimed at the
    separator itself in the capture phase (`event.target === element`): on the target, capture
    listeners run first whatever the order they were added in, so the separator's own listeners
    run after the engine's (`defaultPrevented` set) in every framework, and through Angular's
    `ErrorHandler` (template listeners). An event from content inside the separator is handled by
    a second, bubble-phase listener, after the content's own listeners, so the content can still
    stop or prevent it, as on `main` (review: capture alone ran the engine before the content;
    `splitter-engine.test.ts`, "lets content inside a separator stop or prevent its events").
    The contract in each framework (`concepts/primitive-contract.mdx`): the separator's own
    handlers run after the engine's (React's delegate at the root; Vue's and Angular's are on the
    element); content stops the engine with its ordinary listeners in Vue and Angular, and with
    capture handlers (`onKeyDownCapture`, …) in React, whose bubble handlers run at the root after
    the engine (as on `main`). An ancestor's capture listener still runs before the engine.
  - **Not done:** server rendering (optional for this Issue): no SSR test; a group registers in
    `afterNextRender`, which never runs on the server, so the server HTML has the structural style
    and no paths, as React's.
  - **Versions** (Dockable's and Grid Layout's pins, 7-day rule, 2026-11-17): Angular 22.2.5
    (`@angular/build` and `ng-packagr` 22.2.6), `@analogjs/vite-plugin-angular` and
    `@analogjs/vitest-angular` 2.9.6, `rxjs` 7.8.2, TypeScript 6.0.3 in `packages/angular` only.
    `pnpm-workspace.yaml` gives `@analogjs/vite-plugin-angular` a `typescript` peer and leaves
    `@angular/build`'s native helpers unbuilt (Grid Layout's). `@angular/build` depends on Vite
    8.3.5, which pnpm then picked for the root's Vitest and broke two Vue tests run from the root:
    the root pins `vite` 8.3.1, the repo's Vite.
- **Issue #12 (Angular examples and docs):**
  - **Imitated** Grid Layout's `examples/angular` (the newest copy of Dockable's): `vite.config.ts`,
    `vite.shared.ts`, `vitest.config.ts`, `tsconfig.json` / `tsconfig.app.json` /
    `tsconfig.spec.json` (`ngc` on TypeScript 6.0.3, this app only, the adapter's sources in the
    program), the embed (`src/embed/main.ts`: React's protocol and markup, zoneless, an
    `ErrorHandler` that shows a failing example), the kit's `components/atoms/clickable.ts` and
    `components/ui/switch.ts` (directives on a native `<button>` with the React kit's classes; the
    switch writes Base UI's `data-checked`), and the tests (`examples`, `kit` in a zoneless
    TestBed, `vendored`). The kit needs no Angular CDK: the examples have no popup (no
    `floating.ts`). Versions are Grid Layout's pins (`@lucide/angular` 1.70.0) and
    `packages/angular`'s for Angular.
  - **Every example, same ids (15/15; 25/25 since Epic #22; 26/26 since Epic #30).** Each is `index.ts`, a default-exported standalone
    component (`host: { class: "contents" }`) with an inline template, plus kebab-case sibling
    components where React has a second component (`toolbar.ts`, `panel-toggle.ts`). The
    directives sit on the same elements React's primitives render (`<div splitterPanel>`), so the
    paths, roles, accessible names and test ids are React's. A component outside the group takes
    the ref as a signal input and reads it through a function
    (`injectSplitter(() => this.splitterRef())`). React's `useId` labels are a per-instance
    counter. `undo-redo`'s history is an effect in its toolbar (Vue's composable inlined), as
    Grid Layout's. `ide-layout/files.ts` shows an Angular file (`workbench.ts`).
  - **`COMPLETE_FRAMEWORKS` is every framework** (`["react", "vue", "angular"]`): a missing
    Angular example fails its spec. `tests/examples.test.ts` wants exactly React's ids.
  - **Specs: polled reads.** Angular, zoneless, renders after the event (its scheduler), so a
    value read once right after a click or a key could be the previous one. Three spec reads now
    poll (`expect.poll`): `undo-redo` (after Undo / Redo and the shortcuts), `keyboard` (after
    Home) and `vertical` (after ArrowDown). React and Vue pass them as before; no other spec
    changed, and no library change was needed.
    A read that must find nothing changed cannot poll (it would pass at once): it first waits for
    two animation frames (`rendered(page)` in `e2e/examples/helpers.ts`), so a change that was
    going to render has rendered (review): `vertical` (ArrowRight), `disabled-panels` (the three
    drags that must not move) and `nested-groups` (each drag, before the other group's value).
  - **Ports:** the Angular embed's dev server is 5186 (React 5184, Vue 5185); its e2e server 4342
    (4340 + its index in `FRAMEWORKS`).
  - **Site:** `project.json` `frameworks` is `["react", "vue", "angular"]`; the keywords stay at the
    contract's maximum of 8, so `angular` replaced `window splitter` (`splitter` already says it).
    The export emits `embed/angular/` with its manifest (`registry: []`, as Vue's), and `site:dev`
    serves the three embeds. The landing's title no longer lists the frameworks (60 characters at
    most); its eyebrow and description do.
  - **Docs:** an `<Framework name="angular">` block after every Vue one (the landing,
    introduction, installation, first split view, Group's controlled layout, hooks, external ref,
    composition); `api/angular.mdx` (the React-to-Angular mapping, the inputs and outputs, the
    injection functions) in its own sidebar section; *Server rendering* says that an Angular group
    registers after its first render in the browser. `docs-reference.test.ts` checks the Angular
    reference (every export, every input on the Angular or the React page, every output and
    `PanelResizeEvent` field on the Angular page, the part states' fields, and an Angular block
    wherever there is a Vue one). The page also says that `splitterGroup` cannot wrap an `<ng-content>`:
    Angular resolves a panel's injection where it is declared, not where it is projected
    (review). The Angular snippets were type-checked once with `ngc` (strict
    templates) in a scratch project outside the repo, as Issue #9's Vue snippets were.
  - **CI:** the e2e matrix lists every `examples/*/playwright.config.ts`, so the Angular job came
    with the app (only the header comment changed); Dockable's and Grid Layout's CI have nothing
    else for Angular.
- **Issue #18 (Epic #22, five example themes):**
  - **Themes:** `light`, `dark`, `ide`, `paper`, `terminal`, in that switcher order. `THEMES` takes
    Dockable's names, titles, schemes and swatches; the descriptions say what a theme does to a
    split view (Dockable's mention tabs). `ide.css`, `paper.css` and `terminal.css` carry Grid
    Layout's palettes (a "From Grid Layout" header) and their `--sp-*` values: `ide` dense, square,
    no motion; `paper` serif, warm, spacious, rounded; `terminal` monospace, square, no motion.
    `light` and `dark` only gained the new tokens, with values that draw what they drew before.
    The playground's switcher and the site export already followed `THEMES`.
  - **Separator shape** (imitating Dockable's `--dk-splitter-size`, `--dk-splitter-grab`,
    `--dk-splitter-bg`, `--dk-grip`): the box is `--sp-separator-size` thick (the engine measures
    it) and filled with `--sp-separator-bg` (per palette); `::before` is the grab area,
    `--sp-separator-grab` thick and centred on the box (negative insets when it is wider), with
    `--sp-separator-line` drawn in its middle (its padding and `background-clip: content-box`, so
    the line and the hit area are one pseudo-element; a focus ring is
    `max(line, --sp-focus-width)`); `::after` is the grip, shown by `--sp-grip` (`none` | `block`,
    `[display:var(--sp-grip)]`). The separator is `relative z-10`, so its grab area wins over the
    panels it overlaps. `ide`: a 1px hairline grabbed over 7px; `paper`: a 12px transparent gutter
    showing the canvas, no line, a grip; `terminal`: a 6px filled bar grabbed over 10px. Dockable
    draws its grip as a child element; here it is a pseudo-element, so the markup of the 15
    examples (three frameworks) did not change: only their `styles.ts` (React's, copied unchanged).
    `styling-showcase` keeps its own grip (always shown) on a box of `max(2 × size, grab)`.
  - **Tests:** `themes.test.ts` lists the new tokens and checks that the grab area is at least
    the box, the line and the focus width, and that `--sp-grip` is `none` or `block`.
    `e2e/themes.spec.ts` checks on computed styles that an example's separator reads the tokens
    and is drawn differently in `light`, `ide`, `paper` and `terminal`, and that a hairline takes
    the pointer beside its line. The smoke and iframe specs run in the five themes.
- **Issue #19 (Epic #22, separator styles):**
  - **Six examples** in `styling` (orders 3 to 8, after `rtl-layout` and `styling-showcase`, `docs`
    `/docs/guides/styling-css`), one style each, in React, Vue and Angular with React's
    `styles.ts` byte for byte: `separator-three-dots` (three dots, `data-testid="dot"`, a column or
    a row from the separator's `data-orientation`), `separator-sash` (a 1px box; `::before` a
    constant 9px hit area, `::after` the sash: 1px, then 4px in `--sp-separator-active` after a
    300ms `transition-delay` on hover and at once while `data-dragging` or focused),
    `separator-collapse-button` (a button inside the separator runs `panel.collapse` /
    `panel.expand`; its name and `aria-expanded` follow `useSplitterState`, its icon turns from the
    panel's `data-collapsed`), `separator-gutter` (panels as cards on the canvas; the separator is
    the `--sp-panel-padding` gap, its line transparent at rest), `separator-size-readout` (a badge,
    `data-testid="readout"`, `aria-hidden`, with `panel-size-by` read by `useSplitterState`, shown
    while `data-dragging` or `focus-visible`) and `separator-drawer-tab` (a vertical group, a line
    of `max(--sp-separator-line, 1px)` with a pull tab, `data-testid="drawer-tab"`).
  - **They read the theme**, not its separator shape: each example draws its own separator (its
    sizes are the example's), with the theme's fonts, radii (a dot or button is round, square
    where `--sp-radius` is 0, from `rounded-[calc(var(--sp-radius)*100)]`), palettes, colour
    tokens (`--sp-separator-color`, `-hover`, `-active`, `--sp-focus-line`) and `--sp-motion`.
    `separator-collapse-button` and `separator-size-readout` keep the theme's separator (its box,
    line and grab area); the button replaces the theme's grip.
  - **Content inside a separator** keeps its events from it (`primitive-contract.mdx`): React's
    capture handlers (`onPointerDownCapture`, `onKeyDownCapture`, `onDoubleClickCapture`) stop
    them, Vue's `.stop` listeners and Angular's `$event.stopPropagation()` likewise; the spec
    fails without them (checked once by removing them). A real double click on the button cannot
    be asserted (its second press lands where the moved button no longer is), so the spec
    dispatches `dblclick` on the button, then on the separator, which still resets.
  - **Workaround** (`docs/docs-examples-gaps.md`, *Separator styled by its panels*): a separator carries none of its panels'
    state, so the button's icon reads the panel before it with `[[data-collapsed]+*_&]:` (the
    panel is the separator's previous sibling in every framework's markup).
  - **Specs** (`e2e/examples/separator-*.spec.ts`) read computed styles and boxes and poll
    (`expect.poll`), never a fixed wait: the sash's delay is read as `transitionDelay` and its
    width polled until 4px.
- **Issue #20 (Epic #22, email client and markdown editor):**
  - **Two apps** in `apps` (orders 2 and 3, after `ide-layout`, height 560), in React, Vue and
    Angular with React's `styles.ts` and plain-TS siblings byte for byte (`email-client/messages.ts`,
    `markdown-editor/render.ts` and `sample.ts`); the second component is a kebab-case sibling in
    Vue and Angular (`email-client/toolbar.vue|ts`, `markdown-editor/view-modes.vue|ts`). Both use
    the theme's separator (the shared `separator` class), so they take each theme's shape.
  - **`email-client`:** one group `mail` given both the restored `model` (`_kit/persistence.ts`,
    key `fragiola-splitter:email-client`, validated with `validateSplitter`, as
    `persistent-layout`) and an external ref for the toolbar's "Folders" toggle (`aria-pressed`
    from `useSplitterState`). Folders: `defaultSize="13rem"`, `minSize="10rem"`, `maxSize="30%"`,
    `collapsible`, `collapsedSize="3.25rem"`; their buttons keep an `aria-label` while the labels
    and unread counts hide (`in-data-collapsed:hidden`). Message list: `defaultSize={320}`,
    `minSize={240}`, `maxSize={440}`. Folders and list are `preserve-pixel-size`, so the reader
    (`minSize="30%"`) takes a window resize. Selected and unread messages are `data-active` /
    `data-unread` (`aria-current` for the open one and the open folder).
  - **`markdown-editor`:** the mode is read from the model (`useSplitterState`: a collapsed editor is
    Preview, a collapsed preview is Editor, else Split), so a drag that collapses a pane presses its
    button. A button runs one `batch`: `panel.expand` of what the mode shows, then
    `panel.collapse` of what it hides; Split expands back to the size the pane had (its restore
    size), not to the defaults (`group.reset` would lose the user's split). The segmented control is
    a `<fieldset aria-label="Mode">` (Biome's `useSemanticElements` refuses `role="group"`); the
    "Stacked" switch sets the group's `orientation`, and the layout, in percent, is kept.
  - **The preview is HTML from `render.ts`** (headings, paragraphs, lists, fenced code, inline code,
    bold, italic; no library): it escapes every piece of the source before adding its own tags,
    which carry no attribute, so the string is safe by construction. React sets it with
    `dangerouslySetInnerHTML` (a `biome-ignore` names the reason), Vue with `v-html`, Angular with
    `[innerHTML]` (its sanitizer keeps those tags as they are): the same output in the three
    frameworks, simpler than a node tree rendered three times. `examples/react/tests/
    markdown-render.test.ts` checks the escaping (only the renderer's tags, no attribute, in every
    construct) and the rendering.
  - **Specs:** `email-client` waits for the list's default 320px before a drag (the px/rem layout
    exists once the group is measured; under load in Vue a drag started earlier missed the
    separator), then reads boxes with `expect.poll`; the viewport resize is
    `page.setViewportSize`. `markdown-editor` checks the modes, the orientation (group
    `data-orientation`, separator `aria-orientation`, `aria-valuenow` kept, stacked boxes) and that
    typed HTML shows as text with no element or handler. No gap needed a workaround.
- **Issue #21 (Epic #22, chat with threads and database console):**
  - **Two apps** in `apps` (orders 4 and 5, height 560), in React, Vue and Angular with React's
    `styles.ts` and plain-TS siblings byte for byte (`chat-thread/data.ts`,
    `database-console/sample.ts`); the header of `chat-thread` is a kebab-case sibling in Vue and
    Angular (`header.vue|ts`), `database-console` has one component. Both use the theme's
    separator (the shared `separator` class). The examples number **25**: Epic #7's 15, six
    separator styles (Issue #19) and the apps `email-client`, `markdown-editor`, `chat-thread`
    and `database-console` beside `ide-layout`.
  - **`chat-thread`:** one group `chat` with an external ref for the header's "Members" toggle
    (`aria-pressed` from `useSplitterState`). Channels: `defaultSize="14rem"`, `minSize="10rem"`,
    `maxSize="20rem"`; conversation `minSize="25%"`; members `defaultSize="13rem"`,
    `minSize="10rem"`, `maxSize="18rem"`, `collapsible` (to 0). The thread's separator and panel
    (`id="thread"`, `defaultSize="30%"`, `minSize="20%"`, `maxSize="45%"`) are rendered while a
    thread is open (`{thread && …}`, `v-if`, `@if`), between the conversation and the members; any
    message's thread uses the same panel, so it comes back at the size the user gave it (the group's
    layout memory). No `preserve-pixel-size` there: the separator that comes with the thread
    shrinks the panels' axis by its width, and preserve-pixel-size panels then kept pixels
    computed from the restored percentages, which moved the thread by about 2px. In React's dev
    build (StrictMode mounts the thread panel twice) the channels and members can come back a
    few pixels off; the production embeds, Vue and Angular restore the remembered layout exactly.
    Sending a message or a reply appends it locally (an uncontrolled `<form>` read with
    `FormData`), no network. Opening a thread while the members are collapsed expands them (a new
    panel set takes its default layout): a gap (`docs/docs-examples-gaps.md`, *Collapsed panel in a
    new set*), no workaround.
  - **`database-console`:** a root group `console` (schema `defaultSize="16rem"`,
    `minSize="12rem"`, `maxSize="40%"`, `preserve-pixel-size`; workspace `minSize="40%"`) and a
    vertical group `query` nested in the workspace (editor `minSize={120}` px; results
    `defaultSize="40%"`, `minSize="7rem"`, `collapsible`, `collapsedSize="2rem"`, the height of
    their title bar), one model. The toolbar reads the external ref from the component that
    renders the group (`useSplitter(splitterRef)`, `useSplitterState`). "Results" toggles them,
    "Run" (and Ctrl/⌘+Enter in the editor) expands them when collapsed and shows a static table
    over `RESULT`'s rows, "Reset layout" runs one `batch` of `group.reset` for both groups. The
    editor is a `<textarea wrap="off">` with as many `rows` as lines (`field-sizing: content`
    where supported) beside a line-number gutter, in one scroll container.
  - **Enter on the results' separator** toggles them: the editor before it does not collapse, so
    the engine toggles the panel after it (Epic #38; the example had its own `keydown` listener
    until then).
  - **`tests/vendored.test.ts`** (Vue and Angular) now compares every `.ts` file of React's
    examples (React's components are `.tsx`, so these are the kit, the `styles.ts` and the data
    and helper siblings) with this app's copy, except `ide-layout/files.ts`, which shows a file of
    the framework (listed in `DIFFERENT`, checked to exist). This app's entry and components
    (`index.vue|ts`, `toolbar.*`, `header.*`, …) have no counterpart there.
  - **Specs:** `chat-thread` waits for the channels' default 14rem before a drag, then checks the
    paths (`/g0/p2` is the thread between the conversation and the members, `aria-controls` of
    both separators), the thread's width after a drag, a close and another thread opened (polled,
    within 1.5px), the members' toggle, the channels' rem limits and sending. `database-console`
    waits for the schema's 16rem, then checks the editor/results drag and the editor's 120px
    minimum, `data-collapsed` from the button and from Enter, Run (expanded, eight rows) and
    Reset (both separators' `aria-valuenow` back to their defaults).
- **Epic #30 (Issues #28 and #29, a live observability console as the landing's showcase):**
  - **`observability-console`** (`apps`, order 6, `layout: "fill"`, height 600, docs
    `/docs/guides/nested-groups`), in React, Vue and Angular with React's `styles.ts` and plain-TS
    siblings byte for byte (`charts.ts`, `tail.ts`, `_kit/telemetry.ts`); the chart is a sibling
    component (`chart.tsx|vue|ts`). Three groups of one model: `console` (services
    `defaultSize="15rem"`, `minSize="11rem"`, `maxSize="30%"`, `collapsible`,
    `collapsedSize="2.75rem"`; center `minSize="30%"`; inspector `defaultSize="17rem"`,
    `minSize="13rem"`, `maxSize="35%"`, `collapsible` to 0), `stream` (vertical, in the center:
    charts `minSize={120}` px; logs `defaultSize="50%"`, `minSize="5rem"`, `collapsible`,
    `collapsedSize="2rem"`) and `metrics` (in the charts: latency | errors, `minSize="25%"` each).
    The layout is saved on every commit of each group (`_kit/persistence.ts`, key
    `fragiola-splitter:observability-console`, validated with `validateSplitter`), "Reset layout"
    runs one `batch` of `group.reset` for the three groups, the toolbar's "Services" and
    "Inspector" toggles collapse their panels (`aria-pressed` from the model), and Enter on the
    charts/logs separator toggles the logs (the engine's rule, as `database-console`).
  - **Live data:** `_kit/telemetry.ts` is a seeded simulation (mulberry32, as data-grid's
    `_kit/market.ts`; seed 7): six fictional services whose p95 latency and error rate walk
    around a profile, incidents, log lines and traces with spans, on the feed's own clock (each
    tick `TICK_MS` = 500ms later, times printed in UTC). It starts warmed up (60 points of
    history). The feed ticks on `setInterval` only while it plays and the document is visible
    (it follows `visibilitychange` while playing); the example starts it paused under
    `prefers-reduced-motion: reduce`, with a Pause/Play button. Nothing is fetched and no
    dependency was added.
  - **Charts are hand-drawn SVG** (`charts.ts`): a fixed viewBox stretched to the panel
    (`preserveAspectRatio="none"`, `vector-effect="non-scaling-stroke"`), so a resize redraws them
    with no measuring and the drawing is the same in the three frameworks; the figures are HTML.
    A selected service filters the charts, logs and traces ("All services" shows the mean).
  - **The log tail** (`role="log"`, `aria-live="off"`, focusable) follows the newest line while it
    is at the bottom and holds when the reader scrolls up ("Jump to latest" brings it back).
    `tail.ts` ignores the scroll the browser makes when the tail's height changes, so dragging a
    separator never stops it following (an e2e failure in Vue before it).
  - **A gap** (`docs/docs-examples-gaps.md`, *Restored pixel-preserved panels*): a restored
    layout's `preserve-pixel-size` panels come back a fraction of a percent off (the first measure
    of a root group counts its separators). The console's side panels therefore keep the default
    `preserve-relative-size`.
  - **Spec** (`e2e/examples/observability-console.spec.ts`) uses Playwright's `page.clock`
    (installed before the page loads) and moves time with `runFor` instead of waiting; values
    are compared only after Pause; reduced motion is `page.emulateMedia`. It covers the feed,
    the drags (both nested groups, logs still streaming), Enter on the separator, the inspector's
    collapse and size, the rail and the service filter, the tail's follow and hold, and the saved
    layout and Reset. `examples/react/tests/telemetry.test.ts` checks the kit (seeding, play,
    pause, visibility, bounds), `charts.ts` and `tail.ts`.
  - **Landing:** the showcase is `observability-console` (height 600, label "Live data, the
    same markup in five themes:"). The front matter's description and the Hero's eyebrow no
    longer name frameworks: the adapters row above the showcase does.
- **Epic #38 (Issues #35 to #37):**
  - **Enter's target.** Enter toggles the panel before the separator when it is collapsible (as
    React Resizable Panels, also when both are), else the panel after it when that one is, else
    nothing, with the same keyboard `separator.move` of that separator only. It extends React
    Resizable Panels where it did nothing and never changes what it does. `database-console` and
    `observability-console` dropped their own `keydown` listener in the three frameworks; their
    specs press Enter as before. A minor changeset says that an app which handled Enter itself on
    such a separator removes its listener (or prevents the event first).
  - **The restored pixel-preserved panels' drift is not fixed** (the Epic's stop condition). A
    separator has no `data-orientation` until the engine bound it and the adapter rendered again,
    so the examples' separators are 0px wide at the engine's first measure, and the next measure
    looks like a group that shrank by their width. Deferring the bind-time measure to the size
    observer leaves px constraints unresolved after binding, and a measure when the last separator
    binds still runs before the adapter's next render; telling the separators' change from a group
    resize needs their (or the group's) size in `group.measure`, or the adapters rendering a
    separator's orientation before it registers. Both are larger than the Epic allowed, so the
    examples and `email-client`'s spec stay as they were. (Fixed by Epic #49, below.)
  - **The docs describe the library as it is**, each behaviour on its part's page: `em` and the
    group's font size on *Size constraints and units*, pixel units on the server and Angular's
    registration on *Server rendering*, commands as the imperative API and what `model.subscribe`
    tells on *The model and commands*, grids and tabsets in the introduction. `site/tests/
    contract.test.ts` writes its fixtures into `guides/testing`. Gaps and workarounds are named,
    not numbered, in `docs/docs-examples-gaps.md`, this file, the examples and the tests.
- **Epic #49 (Issue #36, exact restore of preserve-pixel-size panels):**
  - **A separator's orientation from its first render.** `useSeparator` (React), the Vue
    `useSeparator` composable and the Angular `[splitterSeparator]` directive take
    `aria-orientation`, `data-orientation` and `state.orientation` from the enclosing group's
    declared orientation, rotated, until `engine.get("separator-aria-by")` answers; then the
    engine's value wins as before. The rotation is the adapters' own one-line fallback (the engine's
    `separatorAria` stays the source once bound), so no core key was added. Server-rendered
    separators get their orientation too. This alone fixed the drift of the expanded layout: the
    recorded core fallback (deferring the root group's first `preservePixelSizes`) was not needed.
    Each adapter's `tests/restore.test.*` lays out the separators by `data-orientation` (mocked
    rects) and fails without the fix.
  - **A collapsed panel measured for the first time.** Fixing the drift unmasked a second one in
    `email-client`'s reload with the folders collapsed (35.37% back as 35.264%), until then hidden
    by the first drift and the list's `maxSize` clamp: before the first measure a collapsed size in
    `rem` resolves to 0 and the other panels fill its room, and the first measure gave the room
    back through `validateLayout`'s uniform scaling and clamps. `remeasure` now lets the panels
    that are not collapsed share what the collapsed ones leave in proportion to their sizes,
    whenever a collapsed size resolves to another percentage. No schema or `group.measure` change.
  - **`observability-console` keeps `preserve-relative-size`.** It has shipped with it since its
    first version (it chose it because of the drift, never shipped pixel-preserved side panels),
    and the Epic left changing an example's resize behaviour out of scope; its comments already
    say only what it does.
