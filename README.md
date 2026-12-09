# Planterra website (DDAxITD_Website)

The website for **Planterra**, an AR game that teaches people to grow the real plants they buy from a seed store. It reads the game's Firebase Realtime Database live, so pages update while someone plays.

Plain HTML, CSS and JavaScript with the Firebase JavaScript SDK (loaded from Google's CDN). No build step.

## Pages

| Page | File | Who sees it |
| --- | --- | --- |
| Home | `index.html` | Everyone (live totals only for admins) |
| Plants (the Archive) | `plants.html` | Everyone |
| Log in | `login.html` | Everyone, same account as the game |
| My Garden | `garden.html` | Signed-in player, live |
| Leaderboards | `leaderboards.html` | Admins (while the database is private), live |
| Admin dashboard | `admin.html` | Admins only, live |

## Files

- `css/style.css`: all styles (game palette, phone + desktop)
- `js/firebase.js`: Firebase config and SDK imports
- `js/session.js`: who is logged in and whether they are an admin
- `js/nav.js`: nav bar and footer on every page
- `js/data.js`: plant facts, links to fill in, helpers
- `js/garden-view.js`: the player view shared by My Garden and Admin
- `js/<page>.js`: one script per page
- `images/`: game images (see `images/README.md`)

## Running it locally

The scripts are ES modules, so opening the HTML file directly (`file://`) won't work. Use a local server:

- **VS Code:** install the **Live Server** extension, right-click `index.html`, choose **Open with Live Server**.

## Things to fill in

In `js/data.js`: `STORE_URL`, `GAME_DOWNLOAD_URL`, `YOUTUBE_VIDEO_ID`.
