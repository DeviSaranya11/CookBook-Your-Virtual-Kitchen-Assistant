# CookBook — Your Virtual Kitchen Assistant
## MERN Stack | Vite + React

---

## Setup & Run

### Backend
```bash
cd backend
npm install
node seed.js        # optional: seed sample recipes
node server.js      # starts on http://localhost:5001
```

### Frontend (Vite)
```bash
cd frontend
npm install
npm run dev         # starts on http://localhost:3000
```

### Other Vite commands
```bash
npm run build       # production build → dist/
npm run preview     # preview production build
```

---

## Project Structure

```
cookbook/
├── backend/
│   ├── server.js              # Express entry point
│   ├── seed.js                # Seed sample data
│   ├── .env                   # MONGO_URI, JWT_SECRET, PORT
│   ├── controllers/           # Business logic
│   ├── middleware/auth.js     # JWT verification
│   ├── models/                # Mongoose schemas
│   └── routes/                # API routes
│
└── frontend/
    ├── index.html             # Vite root HTML
    ├── vite.config.js         # Vite config + proxy
    ├── package.json
    └── src/
        ├── main.jsx           # Entry point
        ├── App.jsx            # Routes
        ├── index.css
        ├── components/        # Navbar, Footer, RecipeCard, Toast
        ├── pages/             # Home, Recipes, RecipeDetail, etc.
        └── context/           # AuthContext, ThemeContext
```

---

## Key difference from CRA
| | Create React App | Vite |
|---|---|---|
| Start command | `npm start` | `npm run dev` |
| Entry file | `src/index.js` | `src/main.jsx` |
| HTML location | `public/index.html` | `index.html` (root) |
| Script tag | auto-injected | `<script type="module" src="/src/main.jsx">` |
| Proxy config | `"proxy"` in package.json | `server.proxy` in vite.config.js |
| Build tool | Webpack | Vite (esbuild) |
| Speed | Slow | Much faster |

---

Demo login: `demo@cookbook.com` / `password123`
