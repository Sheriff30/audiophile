# Audiophile

An online shop: a Frontend Mentor challenge, built full-stack. The rules in the parent folder's `CLAUDE.md` apply. This file adds what is specific to this app and wins where the two differ.

- **Design:** the Figma file in the parent's `designs/audiophile`. Never copy it into this repository. Its tokens are in `src/app-config/audiophile.css`: `type-*` for text, `brand`, `night`, `mist` for colour
- **Text sizes** always come from a `type-*` utility, which also handles Arabic
- **Motion:** `Reveal` for sections, `settle` for a picture inside one, `rise-in` for the hero, `glide` and `glide-quick` for hover
- **Money:** `src/lib/contexts/cartMath.ts` shows totals, `audiophile.place_order` charges them. Change both together
- **A new product** needs `src/lib/constants/products.ts`, both `catalogue.json` files, its pictures in `public/assets`, and a row in `audiophile.products`
- **Database:** the `audiophile` schema of the shared `portfolio` project. Migrations go through that project's own history, with names starting `audiophile_`
- **Never** send or store e-Money numbers or PINs
