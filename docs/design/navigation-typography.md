# Navigation and typography

This specification applies to the WEI road sign catalog. The intended audience is Khmer-reading visitors using the sign catalog. Confirm the audience with the site owner before expanding it to another product.

## Reference and original choices

The [Noman still](https://framerusercontent.com/images/OLj4aYlQRV1PUGtMYegFcZfhEsw.jpg) shows a dark rounded capsule on a pale field, four evenly spaced outline icons, a small red dot on one icon, and a soft shadow. The still does not show the menu, Settings transition, or hover state; those behaviors come from the supplied description. The capsule treatment and gear replacing the menu icon are reference ideas. WEI uses three catalog actions at the lower right, its own icons, Khmer labels, a warm paper popover, and settings for English text and motion. No artwork, logo, copy, or layout from the reference is reused.

## Screens and states

| Screen | Main components | States |
| --- | --- | --- |
| Catalog | Search, category chips, sign cards, saved filter, three-action navigation | All signs, filtered, saved, empty, page selected, menu open, Settings open |
| Sign detail | Image, title, description, prompt, JSON, three-action navigation | Prompt/JSON expanded, saved filter route, menu open, Settings open |
| Privacy | Policy text, three-action navigation | Menu open, Settings open |

The navigation contains Catalog, Saved, and Menu. Menu opens a popover with Home, Privacy, and Settings. Selecting Settings changes the pill's menu icon to a gear and opens settings. The gear becomes red on hover. The settings control can hide English descriptions and reduce motion. The selected values persist in browser local storage. Escape and outside click close the popover. Keyboard focus uses a visible 3px outline.

## Exact values

| Role | Values |
| --- | --- |
| Khmer content | `--font-khmer-content`; 16px/1.7 body, 15px minimum, 13px captions, weights 400/500 |
| Khmer display | `--font-khmer-display`; H1 32–40px, H2 24px, H3 20px, line height 1.35, weights 600/700 |
| English | `--font-english`; 16px/1.6 body, 1.2 headings, weights 400/500/600/700 |
| Numbers | `--font-number`; tabular figures in counts, dates, and numeric controls |
| Code | `--font-mono`; 13px/1.6 in prompt, JSON, codes, and machine text |
| Pill | `#1A1A1A` fill, `#33302F` border, 999px radius, 6px inset, 4px action gap, 44px actions, 20px icons, 20px bottom offset, 16–32px right offset |
| Popover | `#FBF8F2` fill, `#DFD4C4` border, 18px radius, 260px width, 10px inset, 12px gap from pill; rows at least 44px tall and 10px radius |
| Gear hover | `#4B2424` background and `#F26C6C` icon |
| Focus | `#9A4B00`, 3px outline with 3px offset |

The original WEI components use canvas `#F5F1E9`, paper `#FBF8F2`, ink `#241F1A`, muted text `#756D63`, separator `#DFD4C4`, amber `#DB850A`, and dark amber `#A65308`. Search is 54px high with an 18px inset and 14px radius. Category chips have a 38px minimum height, 14px horizontal inset, 8px gap, and full pill radius. Sign cards have 16px radius, 18px grid gap, 16px/18px content inset, 16px Khmer title, and 13px English name. The detail image frame has 20px radius and 42px inset on wide screens. Resource and disclosure cards have 16px radius and 22px/24px inset. The privacy card has 20px radius and 28–56px responsive inset.

Code and JSON blocks use `#100E0E` background, `#33302F` border, 12px radius, and 16px/18px padding. The fixed syntax colors are key `#99F2DE`, string `#EBD96A`, number `#EC7249`, punctuation `#8F887D`, keyword/boolean/null `#A8D8F0`, comment `#6E6862`, and plain text `#F5F1EA`.

These values are implemented in `web/globals.css`, `web/fonts.css`, and `src/jsMain/kotlin/Main.kt`. Site content comes from the existing sign data; no audience metrics, testimonials, or customer claims are added. [Audience beyond Khmer-reading catalog visitors: confirm with owner.]
