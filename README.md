# Fin.Dash — Finance Dashboard

A personal finance dashboard I put together for a frontend assignment. It tracks your income, expenses, savings goals, and gives you some decent insights into where your moneys actually going.

Built entierly with plain HTML, CSS, and vanilla JavaScript — no frameworks, no npm, no build tools. Just open the file and you're good to go.

## Getting Started

Just open `index.html` in a browser. Thats literally it.

```
# if you want a local server (totally optional):
python -m http.server 8080
```

No `npm install`, no `node_modules` bloat, no webpack configs. All external stuff loads from CDN.

## What's In Here

### Dashboard
- Four summary cards at the top (Total Balance, Income, Expenses, Savings Rate) with coloured top borders and animated counters
- Balance Trend chart — line chart showing income vs expenses across 6 months
- Daily Expenses — bar chart with previous period comparision
- Summary donut chart with the total amount displayed right in the center
- Transaction list with those nice colored initial circles
- Savings Goal tracker with a progress bar
- Quick Stats card (total transactions, average expense, top spending category, data span)
- Personalized greeting that uses your account name

### Transactions
- Full sortable table with all 70 mock transactions
- Search — just start typing and it filters instantly
- Category and type filters
- Column headers are clickable for sorting
- Add, edit, delete (admin only obviously)
- Export to CSV or JSON

### Analytics
- Same summary cards row as the dashboard for consistancy
- Highest spending category breakdown
- Month-over-month spending trends
- Average expense calculations
- Top 5 biggest expenses with category icons
- Category breakdown with animated progress bars
- Monthly summary table
- Balance Trend chart alongside Monthly Comparision

### User Accounts
Click on your name/avatar in the top right corner to open the account manager. You can:
- **Add new accounts** — each one gets its own separate data
- **Switch between accounts** — click any account to swap instantly  
- **Remove accounts** — trash icon (cant delete the last one though)

Each account has independant transactions, theme preferences, and role settings stored in localStorage.

### Role-Based UI
Theres a role switcher in the top nav. Two modes:
- **Admin** — full CRUD access, can add/edit/delete transactions
- **Viewer** — read-only mode, all the edit buttons dissapear

Just frontend simulation, no actual authentication happening.

### Other Stuff
- **Dark & Light mode** — toggle button in the top nav, preference saved per account
- **Glassmorphism** — subtle backdrop-blur effect on cards and navigation, gives it that frosted glass look
- **Data persistence** — everything saves to localStorage per user account
- **Export** — download transactions as CSV or JSON files
- **Keyboard shortcuts** — press 1/2/3 to switch pages, Ctrl+D toggles theme
- **Responsive** — works on mobile with bottom navigation bar
- **Animations** — counter animations, card fade-ins with staggerd delays, hover effects

## Tech Stack

| What | Why |
|---|---|
| HTML/CSS/JS | No framework needed for this scope, keeps it simple |
| Chart.js 4.4.8 | Charting library, loaded from jsdelivr CDN |
| Lucide Icons 0.469.0 | Clean SVG icon set, loaded from unpkg CDN |
| Google Fonts (Inter) | Professional sans-serif typography |

All external dependancies loaded via CDN with pinned versions. Did a security check on each one — no known vulnerabilites.

## Project Structure

```
frontend assignment/
├── index.html          # main app shell with top navigation
├── css/
│   └── styles.css      # design system, glassmorphism, dark/light themes
├── js/
│   ├── data.js         # mock transaction data + helper functions
│   ├── state.js        # state management with multi-user account support
│   ├── charts.js       # chart.js wrapper (line, bar, donut charts)
│   ├── dashboard.js    # main dashboard page
│   ├── transactions.js # transactions table + CRUD modal
│   ├── insights.js     # analytics/insights page
│   └── app.js          # init, routing, theme, role, account manager
└── README.md
```

## How the State Works

Went with a custom pub/sub store instead of pulling in a library for it. Its an IIFE that wraps the state object with `subscribe()`, `setState()`, and `getState()` methods. When anything changes, all the subscribers get notified so they can re-render there sections.

The multi-user system works by storing each account's data under a seperate localStorage key (`finDash_state_{userId}`). Switching accounts basically saves the current state, loads the new one, and triggers a full re-render. Probably overkill for a demo project but it was fun to implement.

Persistant stuff (transactions, theme, role) auto-saves to localStorage. Filters and page state dont get saved on purpose — felt wierd to refresh and still have a search query sitting there.

## Design Decisions

- **Color palette**: Purple/violet accent tones instead of the typical blue-green combo every finance app uses. The summary cards use semantic colors though — cyan for balance, green for income, red for expenses
- **Glassmorphism**: Cards have `backdrop-filter: blur(12px)` with semi-transparent backgrounds. Its subtle but it adds depth, especially when scrolling
- **Top navigation**: Switched from a sidebar layout to a top nav bar, felt more modern and gives more horizontal space for the dashboard content
- **Colored initial circles**: Transaction list items have colored circles with the first letter, inspired by material design contact avatars
- **Donut center text**: The summary donut shows the total amount overlayed right in the middle, which is a common pattern in finance apps
- **No build tools**: Deliberate choice. Vanilla JS is more then enough for this scope and theres zero setup friction
- **View Report buttons**: Every card has a "View Report" outline button that navigates to the relevent detail page

## Browser Support

Works in all modern browsers — Chrome, Firefox, Safari, Edge. Haven't tested IE11 becuase... its 2026 lol.

## Known Limitations

- No real backend — all data is mocked and stored client-side
- Role switching is just UI simulation, not actual authorization
- Account data lives in localStorage so clearing browser data wipes everthing
- Charts render fresh each time you navigate (no caching)
- The glassmorphism effect might not be super visible on some monitors depending on contrast settings

---

Made for a frontend assignment. Definately not production-ready but I think it demonstrates the core concepts and shows what you can do with just vanilla web tech.
