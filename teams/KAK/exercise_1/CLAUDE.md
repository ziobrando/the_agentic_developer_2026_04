# CLAUDE.md - KAK Team Exercise 1

## Project: Personal Financial Management App

A web-based personal finance application for managing bills, salaries, and family bank accounts.

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Storage**: IndexedDB via Dexie.js (local, offline-capable)
- **Routing**: React Router DOM

## Commands

```bash
npm install      # Install dependencies
npm run dev      # Start dev server
npm run build    # Production build
npm run preview  # Preview production build
npm run test     # Run tests (Vitest)
npm run test:ui  # Run tests with UI
```

## Testing

- **Vitest**: Fast unit/integration tests (Vite-native)
- **React Testing Library**: Component testing
- **jsdom**: Browser environment simulation

Tests live alongside components: `Component.test.jsx` next to `Component.jsx`

## Project Structure

```
src/
├── main.jsx           # Entry point
├── App.jsx            # Main app with routing
├── db/database.js     # Dexie.js IndexedDB setup
├── components/        # React components
│   ├── Layout.jsx     # App shell with navigation
│   ├── Dashboard.jsx  # Overview/summary
│   ├── Bills.jsx      # Bill tracking
│   ├── Income.jsx     # Salary management
│   └── Accounts.jsx   # Bank accounts
├── hooks/             # Custom React hooks
└── utils/             # Helpers (formatters, etc.)
```

## Data Model

- **Bills**: name, amount, dueDate, frequency, category, isPaid, familyMember
- **Income**: source, amount, frequency, nextPayDate, familyMember
- **Accounts**: name, type, balance, owner, lastUpdated
- **FamilyMembers**: name, color

## Development Notes

- All data stored locally in browser IndexedDB
- No backend/server required
- Currency: EUR (default)
