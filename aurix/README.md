# AURIX — concept earphone store

## Quickest look
Open `AURIX-preview.html` (one level above this folder) by double-clicking it. No install.

## Develop
Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev           # local server
    npm run build         # production files in dist/
    npm run build:single  # one self-contained HTML file in dist-single/

## Features
- 3D earbuds you can rotate, in five colourways that recolour the whole site
- Exploded view with seven labelled layers
- Zero-gravity playground: throw products, switch gravity, shake
- Sound lab: synthesised loop, four tunings, simulated noise control, sound positioning, five-tone listening profile
- Shop with search, filters, sorting, saved items, 3D quick view and compare
- Bag with coupons (AURIX10, FLY500), demo checkout and order tracking
- Product finder quiz, battery planner, FAQ
- Ctrl+K quick search; bag, saved items, colour and orders persist in the browser

## Before using it for a real store
Specifications, prices and product names are placeholders. There is no backend: no payments,
accounts, stock or email. Orders exist only in the visitor's browser.
The font loads from Google Fonts and falls back to a system font offline.

See `ANTIGRAVITY_GUIDE.md` for agent setup and prompts.
