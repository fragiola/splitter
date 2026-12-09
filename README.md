<div align="center" id="top">
  <img src=".github/assets/cover.png" width="900" alt="Splitter" />

  <a href="https://fragiola.com/splitter/examples">Demo</a> &#xa0; | &#xa0; <a href="https://fragiola.com/splitter/docs/getting-started/introduction">Docs</a> &#xa0; | &#xa0; <a href="https://www.npmjs.com/package/@fragiola/splitter">npm</a>
</div>

<div align="center">
  <h1>Splitter</h1>
  <h3>Resizable split views for React, Vue and Angular: all the behaviour, none of the CSS.</h3>
</div>

<p align="center">
  <a href="https://github.com/fragiola/splitter/fork" target="_blank">
    <img src="https://img.shields.io/github/forks/fragiola/splitter?" alt="Badge showing the total of project forks"/>
  </a>

  <a href="https://github.com/fragiola/splitter/stargazers" target="_blank">
    <img src="https://img.shields.io/github/stars/fragiola/splitter?" alt="Badge showing the total of project stars"/>
  </a>

  <a href="https://github.com/fragiola/splitter/commits/main" target="_blank">
    <img src="https://img.shields.io/github/commit-activity/m/fragiola/splitter?" alt="Badge showing average commit frequency per month"/>
  </a>

  <a href="https://github.com/fragiola/splitter/commits/main" target="_blank">
    <img src="https://img.shields.io/github/last-commit/fragiola/splitter?" alt="Badge showing when the last commit was made"/>
  </a>

  <a href="https://github.com/fragiola/splitter/issues" target="_blank">
    <img src="https://img.shields.io/github/issues/fragiola/splitter?" alt="Badge showing the total of project issues"/>
  </a>

  <a href="https://github.com/fragiola/splitter/pulls" target="_blank">
    <img src="https://img.shields.io/github/issues-pr/fragiola/splitter?" alt="Badge showing the total of project pull-requests"/>
  </a>

  <a href="https://www.npmjs.com/package/@fragiola/splitter" target="_blank">
    <img src="https://img.shields.io/npm/v/@fragiola/splitter?color=cb3837" alt="Badge showing the published package version"/>
  </a>

  <a href="https://www.npmjs.com/package/@fragiola/splitter" target="_blank">
    <img src="https://img.shields.io/npm/dm/@fragiola/splitter?color=cb3837" alt="Badge showing the package downloads per month"/>
  </a>
</p>

<p align="center">
  <a href="#dart-about">About</a> &#xa0; | &#xa0;
  <a href="#sparkles-features">Features</a> &#xa0; | &#xa0;
  <a href="#package-packages">Packages</a> &#xa0; | &#xa0;
  <a href="#inbox_tray-installation">Installation</a> &#xa0; | &#xa0;
  <a href="#wrench-usage">Usage</a> &#xa0; | &#xa0;
  <a href="https://fragiola.com/splitter/docs/getting-started/introduction">Docs</a> &#xa0; | &#xa0;
  <a href="#hammer_and_wrench-development">Development</a> &#xa0; | &#xa0;
  <a href="#memo-license">License</a>
</p>

## :dart: About ##

Editors, dashboards and admin consoles split the screen into panels that users resize by dragging a separator or with the keyboard, collapse, nest and expect to find the same way on their next visit. **Most split view components ship that behaviour with their own markup, cursors and CSS, and restyling them costs more than the layout itself.** 😩

**Splitter is a headless library of resizable panel groups: nested groups, collapsible panels, size constraints in any CSS unit, right-to-left and a saved JSON layout.** It ships the behaviour, the accessibility (the WAI-ARIA Window Splitter pattern) and three composable primitives for React, Vue and Angular, and **no CSS, no icons, no cursors and no text**. You style every part with `className`, `style` and the `data-*` attributes it exposes. 🎨

**Every change is a named command with a JSON Schema** (`model.run("panel.collapse", { panelId })`), run through your middleware, and the group and panel ids are typed by your own registry (`createSplitterModel<Types>()`). The same commands drive the layout from code, from a test or from an AI assistant. 🤖 It is part of [Fragiola](https://fragiola.com), documented with guides and live examples at [fragiola.com/splitter](https://fragiola.com/splitter).

&#xa0;

https://github.com/user-attachments/assets/a208f2db-45df-43b4-91ee-8e9109c0cc3e

## :sparkles: Features ##

- :left_right_arrow: **Resizing**: pointer drags with pointer capture for mouse, touch and pen, a double click to reset, and commands from code.

- :keyboard: **The Window Splitter keys**: arrows resize, Home and End reach the limits, Enter collapses and F6 moves between separators.

- :straight_ruler: **Constraints in any unit**: minimums, maximums and defaults in `%`, `px`, `em`, `rem`, `vh` or `vw`, and panels that keep their pixels when the group resizes.

- :clamp: **Collapsing**: panels snap shut past a threshold, come back at the size they had, and expose `data-collapsed` for their content.

- :card_index_dividers: **Nested groups**: groups inside panels share one model, and every part has a path.

- :floppy_disk: **A saved layout**: one JSON document saves the whole layout, from `model.get("splitter-json")`.

- :jigsaw: **A typed model**: every change is a command with a JSON Schema, which middleware can veto or rewrite and an assistant can call.

- :globe_with_meridians: **RTL and server rendering**: right-to-left is a mirror, and the server HTML already has every panel's size.

- :art: **Headless primitives**: `Group`, `Panel` and `Separator` in React and Vue, the same three as directives on your own elements in Angular.

- :feather: **Light core**: framework-agnostic, with zero runtime dependencies.

## :package: Packages ##

| Package | Description | Version |
| --- | --- | --- |
| [`@fragiola/splitter`](packages/core) | Framework-free core: layout rules and units, typed model and commands, the JSON document, the engine. | <img src="https://img.shields.io/npm/v/@fragiola/splitter?color=cb3837" alt="@fragiola/splitter version"/> |
| [`@fragiola/splitter-react`](packages/react) | Composable React 19 primitives over the core, with the core re-exported: what a React app installs. | <img src="https://img.shields.io/npm/v/@fragiola/splitter-react?color=cb3837" alt="@fragiola/splitter-react version"/> |
| [`@fragiola/splitter-vue`](packages/vue) | The same primitives, and the hooks as composables, for Vue 3.5, with the core re-exported. | <img src="https://img.shields.io/npm/v/@fragiola/splitter-vue?color=cb3837" alt="@fragiola/splitter-vue version"/> |
| [`@fragiola/splitter-angular`](packages/angular) | The same primitives as standalone directives and the hooks as injection functions for Angular 22 (signals, zoneless), with the core re-exported. | <img src="https://img.shields.io/npm/v/@fragiola/splitter-angular?color=cb3837" alt="@fragiola/splitter-angular version"/> |

Every example of the site exists in React, Vue and Angular (`examples/react`, `examples/vue`, `examples/angular`).

## :inbox_tray: Installation ##

An app installs one package, the one for its framework: it brings the whole core with it.

```bash
# React
$ pnpm add @fragiola/splitter-react

# Vue
$ pnpm add @fragiola/splitter-vue

# Angular
$ pnpm add @fragiola/splitter-angular
```

Code that renders nothing (a server handling layout JSON, a script, a test) can use the core alone: `pnpm add @fragiola/splitter`.

* Peer dependencies: `react` and `react-dom` ^19, `vue` ^3.5, or `@angular/core` ^22;
* The adapter re-exports the whole core, so everything is imported from it;
* Every package is ESM only.

## :wrench: Usage ##

Type your group and panel ids, create the model, then render the three primitives.

```tsx
import {
  createSplitterModel,
  Splitter,
  type SplitterTypes,
} from "@fragiola/splitter-react";

// The ids of your groups and panels: every prop, payload and key that names one is checked.
interface Types extends SplitterTypes {
  readonly groupId: "workbench";
  readonly panelId: "sidebar" | "content";
}

const model = createSplitterModel<Types>();

export function Workbench() {
  return (
    <Splitter.Group id="workbench" model={model} style={{ height: "100vh" }}>
      <Splitter.Panel<Types> id="sidebar" defaultSize="25%" minSize={160} collapsible>
        <nav aria-label="Sidebar">…</nav>
      </Splitter.Panel>
      <Splitter.Separator aria-label="Resize the sidebar" style={{ width: 4 }} />
      <Splitter.Panel<Types> id="content">
        <main>…</main>
      </Splitter.Panel>
    </Splitter.Group>
  );
}

// From anywhere: a button, a shortcut, a test, an AI tool call.
model.run("panel.collapse", { panelId: "sidebar" });
```

The group is a flex row, each panel a flex item sized in percent, and each separator a focusable `role="separator"` that drags, moves with the arrow keys and resets on a double click. Save the layout with `model.get("splitter-json")` and restore it with `createSplitterModel(saved)`.

The same split view in Vue and Angular, the styling guides and the full API are in the [documentation](https://fragiola.com/splitter/docs/getting-started/introduction). Every example runs live on [fragiola.com](https://fragiola.com/splitter/examples).

## :hammer_and_wrench: Development ##

Requires [Node](https://nodejs.org) 24 or newer and [pnpm](https://pnpm.io) 11.

```bash
# Clone this project
$ git clone https://github.com/fragiola/splitter

# Access
$ cd splitter

# Install dependencies
$ pnpm install

# Playground on http://localhost:5173: every example live
$ pnpm dev

# Lint + format, the source layout, and the generated command reference is up to date
$ pnpm check
$ pnpm typecheck

# Unit and component tests
$ pnpm test

# Build every package
$ pnpm build

# The packed packages: exports, publint, attw and a smoke app
$ pnpm check:package

# End-to-end tests (Playwright)
$ pnpm e2e
```

Releasing: [docs/releasing.md](docs/releasing.md). Contributors and agents: read [AGENTS.md](AGENTS.md) first.

## :memo: License ##

This project is licensed under the MIT License. For more details, please refer to the [LICENSE](LICENSE) file.

The behaviour reference is [React Resizable Panels](https://github.com/bvaughn/react-resizable-panels) by Brian Vaughn (MIT); the layout rules derived from it carry its notice in the same [LICENSE](LICENSE) file.


Made with :heart: by <a href="https://github.com/fragiola" target="_blank">Fragiola</a>

&#xa0;

<a href="#top">Back to top</a>
