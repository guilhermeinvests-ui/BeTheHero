# Be The Hero — Backend

REST API for Be The Hero, where ONGs (non-profit organizations) register,
log in with their access ID and publish incidents (cases) they need help
funding. Built with Node.js, Express, Knex and PostgreSQL.

## Running everything with Docker Compose (recommended)

The three projects are expected side by side:

```
BeTheHero/          <- this repository (backend + docker-compose.yml)
BeTheHero-Web/      <- web frontend
BeTheHero-Mobile/   <- mobile app
```

From this directory, one command builds and starts the database, the
backend (running migrations on start) and the web frontend:

```bash
docker compose up --build
```

- Web: http://localhost:3000
- API: http://localhost:3333
- PostgreSQL: `localhost:5433` (host port 5433, to avoid clashing with a
  local PostgreSQL on 5432; database `bethehero`, user/password
  `postgres`/`postgres` — local development defaults only)

If the web checkout lives elsewhere, point the frontend build at it:

```bash
FRONTEND_CONTEXT=/path/to/BeTheHero-Web docker compose up --build
```

Data persists in the `bethehero-pgdata` Docker volume. To stop:
`docker compose down` (add `-v` to also delete the database volume).

## Environment variables

Configuration comes from environment variables (see `.env.example`):

| Variable      | Default       | Notes                                             |
|---------------|---------------|---------------------------------------------------|
| `NODE_ENV`    | `development` | `development`, `test` or `production`             |
| `PORT`        | `3333`        | Port the API listens on                           |
| `DB_HOST`     | `localhost`   | PostgreSQL host (`db` inside docker compose)      |
| `DB_PORT`     | `5432`        | PostgreSQL port                                   |
| `DB_USER`     | `postgres`    | PostgreSQL user                                   |
| `DB_PASSWORD` | `postgres`    | Local-dev/compose default only — change it elsewhere |
| `DB_NAME`     | `bethehero`   | `bethehero_test` when `NODE_ENV=test`, unless `DB_NAME` is explicitly set |

> Security note: an earlier version of `knexfile.js` contained a committed
> database password. It has been removed from the code, but it remains in
> the git history — if that password was ever reused anywhere, rotate it.

## Local development (without Compose)

Requires Node.js 22+ and a running PostgreSQL.

```bash
npm install
createdb bethehero            # or: psql -c "CREATE DATABASE bethehero;"
npm run migrate               # knex migrate:latest
npm run dev                   # nodemon src/server.js (http://localhost:3333)
```

Adjust `DB_HOST`/`DB_PORT`/`DB_USER`/`DB_PASSWORD`/`DB_NAME` if your
PostgreSQL differs from the defaults above. `npm start` runs the server
without nodemon (`node src/server.js`).

## Tests

Integration tests need a test PostgreSQL database (default name
`bethehero_test`):

```bash
createdb bethehero_test       # or: psql -c "CREATE DATABASE bethehero_test;"
npm test
```

`npm test` sets `NODE_ENV=test`, so the API connects to `bethehero_test`
(unless `DB_NAME` is explicitly set) and each integration suite rolls back
and re-runs the migrations before every test. If your PostgreSQL is not on
`localhost:5432` with user/password `postgres`/`postgres`, pass the
`DB_*` variables, e.g. `DB_PORT=5433 npm test`.

## API endpoints

| Method   | Route            | Description                                                        |
|----------|------------------|--------------------------------------------------------------------|
| `POST`   | `/sessions`      | Log in with an ONG `id`; returns the ONG name                      |
| `GET`    | `/ongs`          | List all ONGs                                                      |
| `POST`   | `/ongs`          | Create an ONG (`name`, `email`, `whatsapp`, `city`, `uf`); returns its `id` |
| `GET`    | `/profile`       | List incidents of the ONG in the `Authorization` header            |
| `GET`    | `/incidents`     | List incidents, 5 per page (`?page=`), with `X-Total-Count` header; returns `{ incidents }` |
| `POST`   | `/incidents`     | Create an incident (`title`, `description`, `value`) for the ONG in the `Authorization` header |
| `DELETE` | `/incidents/:id` | Delete an incident owned by the ONG in the `Authorization` header (`204`; `401` if owned by another ONG, `404` if it does not exist) |
