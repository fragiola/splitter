# @fragiola/splitter-react

## 0.2.2

### Patch Changes

- [#50](https://github.com/fragiola/splitter/pull/50) [`ca38588`](https://github.com/fragiola/splitter/commit/ca38588d7bdc15cd868788ff85bd160131777d4a) Thanks [@maurodesouza](https://github.com/maurodesouza)! - A layout restored from `model.get("splitter-json")` comes back exactly, `preserve-pixel-size` panels included. A separator renders its `aria-orientation`, `data-orientation` and `state.orientation` from its first render (and in server-rendered markup), from its group's orientation until the engine binds it, so a separator styled by its orientation has its size at the group's first measure. A collapsed panel whose collapsed size resolves to another percentage when the group is measured (a `rem` or `px` size measured for the first time) no longer changes the ratios of the other panels.
- Updated dependencies [[`ca38588`](https://github.com/fragiola/splitter/commit/ca38588d7bdc15cd868788ff85bd160131777d4a)]:
  - @fragiola/splitter@0.2.2

## 0.2.1

### Patch Changes

- [#47](https://github.com/fragiola/splitter/pull/47) [`b68c7c5`](https://github.com/fragiola/splitter/commit/b68c7c56f62f9d6fc53f0a15d739b868f4395b4f) Thanks [@maurodesouza](https://github.com/maurodesouza)! - `dist/index.d.ts` no longer ends with `//# sourceMappingURL=index.d.ts.map`: no declaration map is built or shipped, so the comment pointed at a file that does not exist. Packaging only.

- [#47](https://github.com/fragiola/splitter/pull/47) [`8e9c294`](https://github.com/fragiola/splitter/commit/8e9c294389cfa52364431504fc7b5cba8c154959) Thanks [@maurodesouza](https://github.com/maurodesouza)! - A `ref` object that replaces another on `Splitter.Group`, `Splitter.Panel` or `Splitter.Separator` gets the element, and the old one is cleared: the merged ref was memoized on whether a consumer ref existed, not on which. An inline callback ref still does not detach the part on every render.
- Updated dependencies [[`b68c7c5`](https://github.com/fragiola/splitter/commit/b68c7c56f62f9d6fc53f0a15d739b868f4395b4f), [`d050e4a`](https://github.com/fragiola/splitter/commit/d050e4ae0e217d202d473608d852dadf4844768a), [`ee770c1`](https://github.com/fragiola/splitter/commit/ee770c1322b1d71db3f0a4a70df7260888f062e2)]:
  - @fragiola/splitter@0.2.1

## 0.2.0

### Patch Changes

- Updated dependencies [[`cc0f99b`](https://github.com/fragiola/splitter/commit/cc0f99b36e03f37704af58846fc4fdb025968752)]:
  - @fragiola/splitter@0.2.0

## 0.1.0

### Minor Changes

- [#14](https://github.com/fragiola/splitter/pull/14) [`e6abcde`](https://github.com/fragiola/splitter/commit/e6abcded30c6981d0d22b7c6d4542caa176d6c3a) Thanks [@maurodesouza](https://github.com/maurodesouza)! - First release. `@fragiola/splitter-react` is the React 19 adapter: the unstyled `Splitter.Group`, `Splitter.Panel` and `Splitter.Separator` primitives (nested groups, `render` to swap an element, state as `data-*` and ARIA), the hooks (`useGroup`, `usePanel`, `useSeparator`, `useSplitter`, `useSplitterRef`, `useSplitterState`), and the whole core re-exported, so a React app installs this one package.

### Patch Changes

- Updated dependencies [[`e6abcde`](https://github.com/fragiola/splitter/commit/e6abcded30c6981d0d22b7c6d4542caa176d6c3a)]:
  - @fragiola/splitter@0.1.0
