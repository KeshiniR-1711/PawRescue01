# PawRescue

Collaborative animal rescue and adoption web application built with React, Vite, Tailwind CSS v4, and React Router v7.

## Team Ownership

| Developer | Module | Feature Directory | Feature Branch |
| --- | --- | --- | --- |
| **Keshini** | Animal Rescue Module | `src/features/rescue/` | `feature/rescue-module` |
| **Vijay** | Animal Adoption Module | `src/features/adoption/` | `feature/adoption-module` |

## Folder Structure

```text
PawRescue/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/                 # Shared images & media
│   ├── components/
│   │   ├── common/             # Shared UI primitives (PageContainer, ModulePlaceholder)
│   │   └── layout/             # Shared layout shell (Navbar, Footer, MainLayout)
│   ├── features/
│   │   ├── rescue/             # Keshini: Rescue module (components, hooks, pages, services)
│   │   └── adoption/           # Vijay: Adoption module (components, hooks, pages, services)
│   ├── pages/                  # Shared top-level pages (HomePage, NotFoundPage)
│   ├── routes/                 # Centralized routing (AppRoutes, routePaths)
│   ├── utils/                  # Common utilities (cn, formatters)
│   ├── App.jsx
│   ├── index.css               # Tailwind CSS v4 theme & base styles
│   └── main.jsx
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

## Scripts

- `npm run dev` (or `npm.cmd run dev` on Windows PowerShell) — Start Vite development server
- `npm run lint` — Run ESLint across the project
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview production build locally
