# @fragiola/splitter

## 0.2.2

### Patch Changes

- [#50](https://github.com/fragiola/splitter/pull/50) [`ca38588`](https://github.com/fragiola/splitter/commit/ca38588d7bdc15cd868788ff85bd160131777d4a) Thanks [@maurodesouza](https://github.com/maurodesouza)! - A layout restored from `model.get("splitter-json")` comes back exactly, `preserve-pixel-size` panels included. A separator renders its `aria-orientation`, `data-orientation` and `state.orientation` from its first render (and in server-rendered markup), from its group's orientation until the engine binds it, so a separator styled by its orientation has its size at the group's first measure. A collapsed panel whose collapsed size resolves to another percentage when the group is measured (a `rem` or `px` size measured for the first time) no longer changes the ratios of the other panels.

## 0.2.1

### Patch Changes

- [#47](https://github.com/fragiola/splitter/pull/47) [`b68c7c5`](https://github.com/fragiola/splitter/commit/b68c7c56f62f9d6fc53f0a15d739b868f4395b4f) Thanks [@maurodesouza](https://github.com/maurodesouza)! - `dist/index.d.ts` no longer ends with `//# sourceMappingURL=index.d.ts.map`: no declaration map is built or shipped, so the comment pointed at a file that does not exist. Packaging only.

- [#47](https://github.com/fragiola/splitter/pull/47) [`d050e4a`](https://github.com/fragiola/splitter/commit/d050e4ae0e217d202d473608d852dadf4844768a) Thanks [@maurodesouza](https://github.com/maurodesouza)! - The engine measures a group in fractional pixels. It summed the panels' `offsetWidth` / `offsetHeight`, whole pixels, so the axis of a group that never resized flipped by a pixel while a separator moved: every flip ran a `group.measure`, moved `preserve-pixel-size` panels and raised `ResizeObserver loop completed with undelivered notifications`. A group that does not resize now reports a constant axis (still in layout pixels under a CSS zoom or a scale transform). No API change.

- [#47](https://github.com/fragiola/splitter/pull/47) [`ee770c1`](https://github.com/fragiola/splitter/commit/ee770c1322b1d71db3f0a4a70df7260888f062e2) Thanks [@maurodesouza](https://github.com/maurodesouza)! - A focused separator leaves a key with Alt, Ctrl or Meta held alone: Alt+Left (the browser's "back"), Ctrl+Arrow, Meta+Arrow and Ctrl+Home no longer resize the panels and are no longer `preventDefault`ed, as the docs said ("only the keys it handles"). Shift is unchanged (Shift+F6). Enter is `preventDefault`ed only when a panel toggles. This changes behaviour for an app that relied on Ctrl+Arrow resizing. `separatorKeyIntent`'s input gains the optional `altKey`, `ctrlKey` and `metaKey` (additive).

## 0.2.0

### Minor Changes

- [#39](https://github.com/fragiola/splitter/pull/39) [`cc0f99b`](https://github.com/fragiola/splitter/commit/cc0f99b36e03f37704af58846fc4fdb025968752) Thanks [@maurodesouza](https://github.com/maurodesouza)! - Enter on a focused separator now toggles the panel after it when the panel before it is not collapsible: a results pane below an editor or logs below charts collapse and expand from the keyboard with no code in the app. When the panel before is collapsible, Enter still toggles it, as before (also when both are). If your app handled Enter on such a separator itself, remove that listener, or the panel toggles twice; a listener that runs first and calls `preventDefault()` keeps control.

## 0.1.0

### Minor Changes

- [#14](https://github.com/fragiola/splitter/pull/14) [`e6abcde`](https://github.com/fragiola/splitter/commit/e6abcded30c6981d0d22b7c6d4542caa176d6c3a) Thanks [@maurodesouza](https://github.com/maurodesouza)! - First release. `@fragiola/splitter` is the framework-free core: the pure layout rules and units (percent, pixels, `em`, `rem`, `vh`, `vw`), a typed model whose every change is a command through a bus with middleware and events (`run`, `can`, `check`, `get`, `is`), a JSON v1 document with its JSON Schema and validator, and the engine that binds a group to the DOM: measurement, pointer drags, the Window Splitter keyboard, right-to-left, collapse, constraints and ARIA values. Zero runtime dependencies.
