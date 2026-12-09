# Images

Drop the game's images here with these exact names. Until a file exists, the site shows an emoji in its place, so nothing breaks.

| File | What it is | Shown on |
| --- | --- | --- |
| `logo.png` | Planterra logo / title art | Nav bar (small, square works best) |
| `packet-chili.png`, `packet-banana.png`, `packet-cactus.png` | The seed packet images players scan | Home, My Garden |
| `plant-chili.png`, `plant-banana.png`, `plant-cactus.png` | Plant icons or sprites (transparent PNG) | Everywhere a plant is named |
| `archive-chili.png`, `archive-banana.png`, `archive-cactus.png` | The in-game Archive pages (`Assets/Images/Icons/Infodumpallabt*.png`) | Plants page |

File names are lowercase. `.png` is expected; to use `.jpg`, change the extension in `js/data.js` (`pic(...)` calls) and `js/plants.js`.
