# INH-18 fix 6: open-source panel contrast (line numbers, struck removed line)

Line numbers and the removed line use --ink-muted with no opacity. Removed-line background = 10% --ink-muted over the panel (--paper-sunk). Before: line numbers were --ink-muted at opacity .7.

| Theme | Text | Plain row bg | Added row bg (accent tint) | Removed row bg | Plain | Added | Removed |
|---|---|---|---|---|---|---|---|
| light | line number / removed text / sign #575C56 | #E9E6DC | #D3EBE2 | #dad8cf | 5.48 | 5.46 | 4.79 |
| dark | line number / removed text / sign #A2A79F | #1C221F | #15352D | #292f2c | 6.60 | 5.42 | 5.57 |
