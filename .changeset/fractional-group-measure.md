---
"@fragiola/splitter": patch
---

The engine measures a group in fractional pixels. It summed the panels' `offsetWidth` / `offsetHeight`, whole pixels, so the axis of a group that never resized flipped by a pixel while a separator moved: every flip ran a `group.measure`, moved `preserve-pixel-size` panels and raised `ResizeObserver loop completed with undelivered notifications`. A group that does not resize now reports a constant axis (still in layout pixels under a CSS zoom or a scale transform). No API change.
