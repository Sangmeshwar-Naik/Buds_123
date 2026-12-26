---
name: add-product
description: Use when adding a new earphone or headphone model to the AURIX store, including its 3D model.
---

1. Add an entry to `products` in `src/data.ts` with a unique `id` and every field filled.
2. If it needs a new shape, add a `Kind` in `src/data.ts` and a branch in `buildModel` in `src/lib/models.ts`.
3. Update the answers in the finder quiz (`src/components/Extras.tsx`) so the product can be recommended.
4. Run `npm run build`, then check the shop grid, 3D quick view, compare table and zero-gravity section.
