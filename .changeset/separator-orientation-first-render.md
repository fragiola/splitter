---
"@fragiola/splitter": patch
"@fragiola/splitter-react": patch
"@fragiola/splitter-vue": patch
"@fragiola/splitter-angular": patch
---

A layout restored from `model.get("splitter-json")` comes back exactly, `preserve-pixel-size` panels included. A separator renders its `aria-orientation`, `data-orientation` and `state.orientation` from its first render (and in server-rendered markup), from its group's orientation until the engine binds it, so a separator styled by its orientation has its size at the group's first measure. A collapsed panel whose collapsed size resolves to another percentage when the group is measured (a `rem` or `px` size measured for the first time) no longer changes the ratios of the other panels.
