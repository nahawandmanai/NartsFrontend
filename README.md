# N'arts — Frontend

Web client of **N'arts**, an online shop for coloring books, paid **cash on delivery** in Tunisia.
It talks to the REST API in [NartsBackend](https://github.com/nahawandmanai/NartsBackend).

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/tests-Vitest-6E9F18?logo=vitest&logoColor=white)

## Features

- **Catalogue** of coloring books, with a details popup built on the native `<dialog>` element.
- **Cart** kept in `localStorage`, so it survives page reloads, with a limit per book that matches the API.
- **Checkout, cash on delivery**: delivery fee and the free-delivery threshold come from the API, so the total is shown before logging in.
- **Accounts**: registration and login with a JWT, added to API calls by an HTTP interceptor; protected pages behind a route guard.
- **My orders**: order history with each order's status.
- Pastel design, French UI, prices formatted for Tunisia (`fr-TN` locale, TND).

## Tech stack

Angular 22 (standalone components, **signals** and `computed` for state, functional guard and interceptor) · TypeScript · Vitest · Prettier

## Pages

| Route | Page | Access |
|---|---|---|
| `/` | catalogue, about section | public |
| `/login` | login and registration | public |
| `/panier` | cart and checkout | public (login asked when ordering) |
| `/commandes` | my orders | logged in |

## Project structure

```
src/app
├── auth/     login page, AuthService (session in a signal), guard, JWT interceptor
├── books/    catalogue, book details popup, BookService
├── cart/     cart page and CartService
├── orders/   my orders page and OrderService
├── about/    about section
└── shared/   contact details, reveal-on-scroll directive
```

## Running locally

Requirements: **Node.js** (with npm) and the [backend](https://github.com/nahawandmanai/NartsBackend) running on `http://localhost:8080`.

```bash
npm install
npm start
```

Then open **http://localhost:4200**.

The API URL is set in `src/environments/environment.development.ts` (development) and `src/environments/environment.ts` (production build).

## Other commands

```bash
npm test         # unit tests (Vitest)
npm run build    # production build in dist/
```
