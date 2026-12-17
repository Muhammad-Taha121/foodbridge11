# FoodBridge front end

React 18 + Vite + React Router + lucide-react. See the **root `README.md`** for full MERN setup, demo logins, API endpoints and the CRUD demo script.

    npm install
    npm run dev      # http://localhost:5173 (proxy: /api -> localhost:5000)
    npm test         # unit tests for src/rules.js
    npm run build

All data comes from the Express API via `src/api.js` and `src/store.jsx`; the session is an httpOnly cookie. There is no localStorage state and no demo seed in the browser.
