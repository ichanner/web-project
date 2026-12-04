# TableTap

Scan the code on the table, order from a phone, and follow the ticket from the kitchen to the table.

## Stack

| Layer | Choice |
| --- | --- |
| Front end | Next.js 14 (App Router) + React |
| API | Express |
| Realtime | Socket.io |
| Database | MongoDB |
| Cache + queue | Redis |
| Image processing | ImageMagick |
| Local environment | Docker Compose |

## Layout

```
server/        Express API, Socket.io, MongoDB + Redis access, seed script
web/           Next.js app (diner menu, kitchen board, floor view, dashboard)
```

## Who owns what

| Area | Owner |
| --- | --- |
| Server foundation, data layer (Mongo + Redis), REST routes, auth, seed | Haoxuan |
| Socket.io rooms + kitchen board screen | Ian |
| Diner menu, cart and order tracker | Adrian |
| Floor view, manager dashboard, Docker, README | Peter |

Interfaces are fixed so we can work in parallel: the API paths and socket events
below are the contract. If something needs to change, change it here first.

## API sketch

```
POST   /api/auth/login            staff sign in
GET    /api/diner/menu?token=     menu for a table code
POST   /api/diner/orders          place an order
GET    /api/kitchen/orders        open tickets
PATCH  /api/orders/:id/items/:itemId   move one item along
GET    /api/floor                 tables + open orders
GET    /api/analytics?days=14     manager report
```

## Socket rooms

```
restaurant:<id>   every staff screen
session:<id>      one diner's order tracker
```

Events pushed from the server: `order:new`, `order:updated`, `table:closed`,
`service:request`, `service:ack`, `menu:soldout`, `menu:updated`.

## Running it

Not wired up yet. The API will start with `cd server && npm install && npm start`
once the routes land; the web app follows.

## Working on it

- One branch per area, e.g. `feat/server-core`, `feat/diner-web`.
- Small commits, one thing at a time.
- Pull `main` before you push; open a PR if you touched someone else's area.
