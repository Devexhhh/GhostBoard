# GhostBoard

An anonymous confession board. Write a note, pick how it feels, pin it to the board. No accounts:
each browser gets a random id (kept in `localStorage`) that ties your notes and votes to you.

- **API**: Express 5, Mongoose, Zod (`src/`)
- **Client**: React 19, Vite, Tailwind 4 (`ghostboard-client/`), with components from
  [Magic UI](https://magicui.design) (Marquee, NumberTicker, ShimmerButton),
  [React Bits](https://reactbits.dev) (BlurText, ClickSpark, Noise) and
  [Phosphor Icons](https://phosphoricons.com)

## Run it with Docker

```powershell
docker compose up -d --build
```

Open http://localhost:8080. Compose starts three containers:

| Container | What it does | Port |
| --- | --- | --- |
| `ghostboard-mongo` | MongoDB 8, data in the `ghostboard_mongo-data` volume | `27018` on your machine |
| `ghostboard-server` | The API. Seeds 10 sample notes into an empty database | internal only |
| `ghostboard-client` | nginx serving the built client, proxying `/api/*` to the server | `8080` |

Settings you can put in the root `.env` (or your shell) before `docker compose up`:

- `CLIENT_PORT`: port for the website (default `8080`)
- `MONGO_HOST_PORT`: port Mongo is published on (default `27018`, so it won't clash with another Mongo on 27017)
- `SEED_ON_EMPTY=false`: start with an empty board
- `GHOSTBOARD_MONGO_URI`: use a different MongoDB instead of the bundled one. For a Mongo container you
  already run with its port published on 27017:
  `mongodb://<user>:<password>@host.docker.internal:27017/ghostboard?authSource=admin`

Stop with `docker compose down` (add `-v` to also delete the database volume).

## Run it locally for development

```powershell
docker compose up -d mongo
copy .env.example .env
npm install
npm run dev
```

In a second terminal:

```powershell
cd ghostboard-client; npm install; npm run dev
```

Vite proxies `/api` to `http://localhost:3000`. Run `npm run seed` to add the sample notes.

## API

All routes are under `/confessions`. Send the browser's id in an `X-Ghost-Id` header (a UUID).

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/feed?page&limit&sort=hot\|new\|top&mood=` | Paginated board. Each note includes `myVote`, `isMine`, `hasReported` |
| `GET` | `/stats` | Totals, notes in the last 24h, count per mood |
| `POST` | `/` | `{ title, body, mood }`; 3 per hour per ghost |
| `GET` | `/:id` | One note |
| `DELETE` | `/:id` | Your own notes only; removes its replies too |
| `POST` | `/:id/vote` | `{ value: 1 \| -1 \| 0 }`; 0 removes your vote |
| `POST` | `/:id/report` | Hidden after 5 reports; you can't report your own |
| `GET` | `/:id/replies` | Replies, oldest first; flags the note's writer |
| `POST` | `/:id/replies` | `{ body }`; 20 per hour per ghost |

`GET /health` reports API and database status.
