---
'@trieb.work/payload-plugin-backup-mongodb': patch
---

Fix ESM loading in Node: relative imports in `dist/` now use explicit `.js`
extensions and `next/server` is imported as `next/server.js`, so the package
loads outside bundlers.
