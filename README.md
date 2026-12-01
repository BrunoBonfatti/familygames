# Family Games

Chess, Checkers and Treasure Trail for the family. Works offline once opened, and each game installs as an app.

Play at **https://brunobonfatti.github.io/familygames/**

| Address | What |
|---|---|
| `/familygames/` | Games hub and family leaderboard |
| `/familygames/chess/` | Chess (themes, 3D, CPU levels) |
| `/familygames/checkers/` | Checkers (Brazilian and English rules, CPU) |
| `/familygames/treasure/` | Treasure Trail dice race (2 to 4 players, CPU) |

## Editing

Sources live in `_src/` (ignored by GitHub Pages). Edit there, then run `python3 _src/build.py` to rebuild the published files at the root.
Shared code is in `_src/shared/`. Each game keeps its version history in its own page (What's new) and in `CHANGELOG.md`.
