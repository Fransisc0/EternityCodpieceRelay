# EternityCodpieceRelay

This KoLmafia relay override enhances the normal `equipment.php` page for
Kingdom of Loathing. When **The Eternity Codpiece** is equipped, its five gem
slots are shown directly beneath the accessory row in KoL's native equipment
style.

Each gem row includes:

- the gem slot number
- the gem's item image
- the gem name
- the gem's buff effect in KoL-style blue text
- a compact `[pop out]` action when KoL exposes one
- a compact swap drop-down based on KoL's existing decoration interface

Empty gem slots render as `empty` in gray.

## Installation

In KoLmafia's graphical CLI, run:

```text
git checkout https://github.com/Fransisc0/EternityCodpieceRelay.git
```

Then open the relay browser and visit the Equipment page as usual.

## Updating

Run this in KoLmafia's graphical CLI:

```text
git update
```

## Files

- `relay/equipment.ash` overrides and enhances KoL's equipment page.
- `relay/eternity_codpiece_gems.css` styles the gem rows.
- `relay/eternity_codpiece_gems.js` reads KoL's decoration UI and renders the
  inline gem list.

## Notes

The relay uses KoL's own decoration UI as its source of truth for current gem
state and swap controls. If KoL changes that page, the relay falls back to
showing empty gem slots rather than breaking the Equipment page.
