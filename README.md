# GhostBoard

An anonymous confession board. Write a note, pick how it feels, pin it to the board. No accounts:
each browser gets a random id (kept in `localStorage`) that ties your notes and votes to you.

- **API**: Express 5, Mongoose, Zod (`ghostboard-server/`)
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

## Project layout

```
ghostboard-server/   API (deploy to Render)
ghostboard-client/   React site (deploy to Vercel)
docker-compose.yml   Runs both plus MongoDB locally
render.yaml          Render Blueprint for the API
```

The two folders are independent: each has its own `package.json`, lockfile, Dockerfile and `.env.example`.

## Run it locally for development

```powershell
docker compose up -d mongo
cd ghostboard-server; copy .env.example .env; npm install; npm run dev
```

In a second terminal:

```powershell
cd ghostboard-client; npm install; npm run dev
```

Vite proxies `/api` to `http://localhost:3000`. Run `npm run seed` in `ghostboard-server` to add the sample notes.

## Deploy

Deploy the API first, because the site needs its URL.

### API on Render

1. In Render choose **New > Blueprint** and pick this repository. It reads `render.yaml` and creates
   the `ghostboard-api` web service from `ghostboard-server/`.
   (Or create a **Web Service** by hand: root directory `ghostboard-server`, build `npm ci --omit=dev`,
   start `npm start`, health check path `/health`.)
2. Set the environment variables it asks for:
   - `MONGO_URI`: your MongoDB Atlas connection string. In Atlas, under Network Access, allow
     `0.0.0.0/0` because Render's free plan has no fixed outbound IP.
   - `CORS_ORIGIN`: your Vercel URL, e.g. `https://ghostboard.vercel.app`. Add
     `https://ghostboard-*.vercel.app` (comma-separated) to also allow preview deployments.
3. Once it's live, `https://<your-service>.onrender.com/health` should return `{"status":"ok","db":true}`.

The free plan sleeps after 15 minutes idle, so the first visit afterwards takes up to a minute; the
site shows a "Try again" button if that request times out.

### Site on Vercel

1. Import the repository in Vercel and set **Root Directory** to `ghostboard-client`. The framework
   (Vite) and build settings come from `ghostboard-client/vercel.json`.
2. Add the environment variable `VITE_API_URL` = your Render URL, e.g.
   `https://ghostboard-api.onrender.com` (no trailing slash, no `/api`).
3. Deploy. If you change `VITE_API_URL` later, redeploy: Vite bakes it in at build time.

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
