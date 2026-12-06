---
"@fragiola/splitter": patch
"@fragiola/splitter-react": patch
"@fragiola/splitter-vue": patch
---

`dist/index.d.ts` no longer ends with `//# sourceMappingURL=index.d.ts.map`: no declaration map is built or shipped, so the comment pointed at a file that does not exist. Packaging only.
