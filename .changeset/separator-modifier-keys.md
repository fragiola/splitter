---
"@fragiola/splitter": patch
---

A focused separator leaves a key with Alt, Ctrl or Meta held alone: Alt+Left (the browser's "back"), Ctrl+Arrow, Meta+Arrow and Ctrl+Home no longer resize the panels and are no longer `preventDefault`ed, as the docs said ("only the keys it handles"). Shift is unchanged (Shift+F6). Enter is `preventDefault`ed only when a panel toggles. This changes behaviour for an app that relied on Ctrl+Arrow resizing. `separatorKeyIntent`'s input gains the optional `altKey`, `ctrlKey` and `metaKey` (additive).
