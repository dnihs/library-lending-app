# Library Book Lending Desk

A responsive Single Page Application (SPA) built with **React**, **TypeScript**, **Vite**, **Bootstrap 5**, **React Router**, and **Zustand** for module **Advanced Client-Side Development**.

Public visitors can browse, search, filter, and inspect the library catalog, and an authenticated librarian can lend/return books, manage active loans, and perform full CRUD operations on catalog records.

> **Live Deployed URL:** [https://dnihs.github.io/library-lending-app/](https://dnihs.github.io/library-lending-app/)

### Demo Librarian Credentials
- **Username:** `librarian@library.demo`
- **Password:** `library2026`

---

## 1. Setup and Installation

### Prerequisites
- **Node.js 24+** with **npm**

### Install Dependencies
```bash
git clone https://github.com/dnihs/library-lending-app.git
cd library-lending-app
npm install
```

---

## 2. Running the Application and Tests

| Command              | Description                                                  |
| :------------------- | :----------------------------------------------------------- |
| `npm run dev`        | Starts the Vite local development server                     |
| `npm run build`      | Runs TypeScript type-checking (`tsc -b`) and builds the production bundle |
| `npm run preview`    | Preview the production build                                 |
| `npm run lint`       | Runs ESLint across the codebase                              |
| `npm test`           | Runs all Vitest unit and component tests once (`vitest run`) |
| `npm run test:watch` | Runs Vitest in interactive watch mode                        |
| `npm run deploy`     | Builds and publish `dist/` to GitHub Pages via `gh-pages`    |

### Vitest Configuration and Test Coverage

Tests are written with **Vitest** and **React Testing Library** (`@testing-library/jest-dom`, `@testing-library/user-event`, and `jsdom`) with 17 passing tests across 6 suites.

- **Configuration:** `vite.config.ts` sets `environment: 'jsdom'`, `setupFiles: './src/test/setup.ts'`, and `globals: true`. `src/test/setup.ts` registers `@testing-library/jest-dom/vitest`.

| Test Suite (`src/test/`)  | Coverage                                                     |
| :------------------------ | :----------------------------------------------------------- |
| `validation.test.ts`      | All 5 book validation rules, login validation, and borrow due-date/borrower checks |
| `bookService.test.ts`     | Mocked `fetch()` (HTTP 200, HTTP 404, invalid JSON) and duplicate-ISBN rejection on create |
| `BookCard.test.tsx`       | Book metadata, cover `alt` text, `StatusBadge` states, and `<Link>` route target |
| `BookForm.test.tsx`       | Disabled submit when invalid, blur validation errors, pre-populated edit mode, and valid submit |
| `ProtectedRoute.test.tsx` | Redirects to `/login` when logged out or token expired; renders route when valid |
| `BooksPage.test.tsx`      | Loading spinner, live search filtering, `EmptyState`, and `Reset Filters` |

---

## 3. Implemented Features

| Feature Area                  | Implementation Summary                                       |
| :---------------------------- | :----------------------------------------------------------- |
| **React and TypeScript**      | Functional components with typed props/state, union types (`BookStatus`, `BookGenre`), `import type`, and zero inappropriate `any` types. |
| **Routing (`HashRouter`)**    | 8 routes inside a shared `Layout`: `/`, `/books`, `/books/:id`, `/login`, protected `/books/new`, `/books/:id/edit`, `/loans`, and `*` (404). Uses React Router `<Link>` throughout. |
| **Data and Async States**     | Single `BOOKS_DATA_URL` in `bookService.ts` via `resolveAssetUrl('data/books.json')`, handling loading, error (with retry), empty, and success states. |
| **CRUD and Lending**          | Create, Read, Update (pre-populated `BookForm`), Delete (`ConfirmModal`), Borrow, and Return with immediate UI updates, per-operation errors, and toast feedback. |
| **Forms and Validation**      | Controlled inputs via `FormField`, 5 book rules (title, author, ISBN-10/13, year, description) plus login/borrow validation, inline field errors (no `alert()`), and disabled invalid submit. |
| **Search, Filter and Sort**   | Custom `useBookFilters` hook supporting search (title, author, ISBN), genre/status filters, sorting, and one-click reset. |
| **Simulated Auth**            | `authService.ts` + `useAuthStore` issue a 1-hour demo token in `sessionStorage`; `ProtectedRoute` redirects unauthenticated/expired users, and logout clears state and redirects to `/`. |
| **Responsive and Accessible** | Verified at 375 px and 1280 px with no horizontal overflow, semantic landmarks, skip-to-content button,  focus outlines, associated labels, high-contrast badges, and descriptive `alt` text. |

### State Management Placement
| Category                   | Location                                                     | Rationale                                                    |
| :------------------------- | :----------------------------------------------------------- | :----------------------------------------------------------- |
| **Server / Catalog State** | Zustand (`useBookStore`) + `bookService.ts`                  | Fetched once on layout mount (`ensureBooksLoaded`) and shared across Home, Catalog, Detail, Edit, and Loans without prop drilling. |
| **Session / Auth State**   | Zustand (`useAuthStore`) + `authService.ts` (`sessionStorage`) | Shared across `Layout`, `ProtectedRoute`, `BookDetailPage`, and `LoginPage`; persists across tab refreshes and clears on tab close. |
| **Shared Client Feedback** | Zustand (`useToastStore`)                                    | Cross-route transient notifications that remain visible after navigation redirects (e.g., Login, Logout, Create, Delete). |
| **Local UI State**         | Component `useState`                                         | Strictly local concerns: modal visibility (`showDeleteModal`, `showBorrowModal`, `returnTarget`), controlled form values/touched state, per-operation errors, and `useBookFilters` controls. |

### Security Limitations (Simulated Authentication)
Client-side authentication and route guards in a static SPA are **UX controls only and are not real security implementations**:
- Demo credentials and token generation live in client-side code visible in browser DevTools.
- Storing a token in `sessionStorage` limits persistence to the active browser tab, but any script running on the page can read `sessionStorage`, leaving it exposed to **Cross-Site Scripting (XSS)** attacks.
- In a production system, authentication would be verified by a backend server issuing **`HttpOnly`, `Secure`, `SameSite` cookies** alongside server-side authorization on every API request.

---

## 4. Screenshots of Key Pages

### Home Page (Desktop)
![Home Page showing catalog overview statistics and featured books](docs/home-desktop.png)

### Book Catalog with Search, Filters and Sorting
![Catalog page with search, genre, status, and sort controls](docs/catalog-filters.png)

### Book Detail Page (Signed-In Librarian Actions)
![Book detail page showing metadata and Lend, Edit, and Delete actions](docs/book-detail.png)

### Edit Book Form (Pre-Populated Controlled Form)
![Pre-populated Edit Book form with controlled fields and validation](docs/book-form.png)

### Active Loans Management
![Active Loans page showing borrowed books and Return actions](docs/active-loans.png)

### Mobile Responsive View (375 px - iPhone SE)
![Mobile responsive view at 375 px width with zero horizontal overflow](docs/mobile-375px.png)

---

## 5. JSON Data Structure

The catalog dataset is stored at `public/data/books.json` and contains **12 realistic book records** (2 across each of the 6 genres, with 8 `available` and 4 `borrowed` records). It is fetched via a single centralized URL (`BOOKS_DATA_URL`) resolved against `import.meta.env.BASE_URL` for GitHub Pages compatibility.

| Field           | Type                            | Description                                                  |
| :-------------- | :------------------------------ | :----------------------------------------------------------- |
| `id`            | `string`                        | Unique book identifier used in dynamic routes (`/books/:id`) |
| `title`         | `string`                        | Book title (2-120 characters)                                |
| `author`        | `string`                        | Author name (2-80 characters)                                |
| `isbn`          | `string`                        | Unique ISBN-10 or ISBN-13 identifier                         |
| `genre`         | `BookGenre`                     | One of `Computer Science`, `Fiction`, `Science`, `History`, `Biography`, `Design` |
| `publishedYear` | `number`                        | Four-digit publication year (1450-current year)              |
| `description`   | `string`                        | Summary of the book (15-500 characters)                      |
| `coverImage`    | `string`                        | Relative path to local SVG cover artwork under `public/`     |
| `status`        | `'available' ` or  `'borrowed'` | Current lending availability                                 |
| `borrowerName`  | `string` or `null`              | Name of current borrower when `borrowed`, else `null`        |
| `dueDate`       | `string` or `null`              | ISO date (`YYYY-MM-DD`) when `borrowed`, else `null`         |

### Sample Record
```json
  {
    "id": "4",
    "title": "Project Hail Mary",
    "author": "Andy Weir",
    "isbn": "978-0593135204",
    "genre": "Fiction",
    "publishedYear": 2021,
    "description": "A lone astronaut wakes up millions of miles from Earth with fragmented memories and must solve an interstellar crisis to save humanity.",
    "coverImage": "images/book-cover-default.svg",
    "status": "borrowed",
    "borrowerName": "Liam O'Connor",
    "dueDate": "2026-12-19"
  }
```

---

## 6. Reflection

I used React, TypeScript, Vite, Bootstrap 5, React Router and Zustand to build the Library Book Lending Desk for this coursework. I selected the library book lending domain because it could have a public catalog, which anyone could browse, and an authenticated area to allow librarian(s) to insert, delete, update and lend books, without adding further user roles to the project.

I encountered several issues while working on this assignment, including deploying to GitHub which proved to be challenging, due to full page refreshes on sub-routes breaking, and relative paths of the json file and the svg image being potentially problematic in a static host, solved by switching to HashRouter, and using the base URL of Vite for asset paths. Another difficulty I encountered was ESLint complaining about invoking Date.now() in order to determine if the session was still valid, this was addressed by ensuring that session validations were performed within a useEffect. Lastly I struggled to render the active loans view appropriately on a 375px wide mobile device because the tables would need horizontal scrolling, this was solved by stacking cards on mobile view.

One of the major lessons I learned during this coursework is how easy it is to maintain a React app when state is kept in the right place. Using Zustand for shared catalog and login state made it possible. Setting up Vitest and React Testing Library tests also made me pay more attention towards edge cases like invalid forms and expired sessions. As further improvements, I would use a real backend API so the data can be saved even after refresh, and I would add pagination to the catalog.

The demo token is stored in `sessionStorage` with a one-hour expiry for simulated login, allowing refreshing the tab without immediately logging librarians out. Also, because JavaScript on the page can still read `sessionStorage`, it is vulnerable to Cross-Site Scripting (XSS) attacks in a real app,  and to prevent that the backend should issue cookies with `HttpOnly`, `Secure`, and `SameSite` attributes. I used AI tools (Gemini 4) during development to help plan the structure, review my code, documentation and debug ESLint and Vitest setup issues, while the writing, testing, and checking the final application was done by myself.

---

## 7. AI Use Declaration

- In accordance with Section 14 of the coursework specification;
  - **Tools Used:** Gemini 4.
  - **Purpose:** Used as a learning and planning aid to break down coursework requirements, design the folder and state-management structure, generate the sample catalog dataset (`public/data/books.json`) and placeholder cover SVG (`public/images/book-cover-default.svg`), review and refine TypeScript/React component and Vitest test patterns, documentation planning, structure and troubleshoot ESLint (`react-hooks/purity`) and GitHub Pages (`HashRouter` / `BASE_URL`) configuration issues.
  - **Rough Proportion Influenced:** Roughly 35-40% of the submitted code (primarily sample data, initial boilerplate/validation drafts, and test patterns) was influenced by AI guidance, excluding standard Vite/React/Bootstrap template scaffolding. Every file was manually entered, formatted, linted, tested, committed incrementally, and verified by me.