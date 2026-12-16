# INH-18 fix 3: syntax token contrast (WCAG ratio, computed from sRGB relative luminance)

Backgrounds that code sits on: raised = editor panel, sunk = open-source panel, add = added/diff-add tint, del = diff-del tint (OSS panel only). Required: >= 4.5.
Struck (removed) lines are grey (`--ink-muted` on `--paper-sunk`), unchanged from before. Pen red is not used for any token.

## Light
| Token | Colour | raised #FBFAF6 | sunk #E9E6DC | add #D3EBE2 | del #F5DED6 |
|---|---|---|---|---|---|
| keyword (`--syn-keyword`) | #0A3DC4 | 8.12 | 6.79 | 6.76 | 6.58 |
| type (`--syn-type`) | #0F6A7F | 5.93 | 4.96 | 4.94 | 4.81 |
| string (`--syn-string`) | #1E6B2E | 6.29 | 5.26 | 5.24 | 5.10 |
| comment (`--syn-comment`, italic) | #5B675E | 5.67 | 4.74 | 4.72 | 4.60 |
| number (`--syn-number`) | #7A3FA8 | 6.48 | 5.42 | 5.40 | 5.25 |
| method (`--syn-method`) | #6B5A00 | 6.51 | 5.45 | 5.43 | 5.28 |
| punctuation (`--syn-punct`) | #4F5651 | 7.23 | 6.04 | 6.02 | 5.86 |
| plain text (`--ink`) | #141714 | 17.30 | 14.47 | 14.41 | 14.02 |

## Dark
| Token | Colour | raised #161B18 | sunk #1C221F | add #15352D | del #3A201A |
|---|---|---|---|---|---|
| keyword | #7FB2FF | 8.07 | 7.48 | 6.15 | 6.93 |
| type | #5FD3C0 | 9.61 | 8.91 | 7.32 | 8.25 |
| string | #A5D68A | 10.45 | 9.70 | 7.97 | 8.98 |
| comment (italic) | #92A296 | 6.50 | 6.03 | 4.96 | 5.59 |
| number | #CBA6F7 | 8.58 | 7.96 | 6.55 | 7.38 |
| method | #E2D58F | 11.75 | 10.90 | 8.96 | 10.10 |
| punctuation | #B4BAB1 | 8.80 | 8.17 | 6.71 | 7.56 |
| plain text | #ECEAE3 | 14.49 | 13.44 | 11.05 | 12.45 |

Lowest ratio: 4.60 (light comment on the OSS panel's removed-line tint). All pass AA (4.5).
