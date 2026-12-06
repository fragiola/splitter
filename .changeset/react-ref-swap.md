---
"@fragiola/splitter-react": patch
---

A `ref` object that replaces another on `Splitter.Group`, `Splitter.Panel` or `Splitter.Separator` gets the element, and the old one is cleared: the merged ref was memoized on whether a consumer ref existed, not on which. An inline callback ref still does not detach the part on every render.
