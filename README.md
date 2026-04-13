# TaskFlow

Task management with auth, projects, and tasks. **Stack:** Go (chi, pgx, golang-migrate, JWT, bcrypt), React + TypeScript (Vite, Tailwind v4, React Query), PostgreSQL 16, Docker Compose + nginx (`/api` → backend).

## Architecture decisions

- Flat `internal/{auth,projects,tasks,db}` packages — enough separation for this size, no hexagonal layers.
- **pgx** + **chi** — PostgreSQL-native driver; small router with clean middleware.
- **golang-migrate** in-process on API startup — `docker compose up` runs migrations; no extra steps.
- **React Query** — server state, caching, optimistic task status updates.
- **nginx** in the frontend image — proxies `/api/` to the API container; dev uses Vite proxy the same way.
- **Seed** — `ON CONFLICT DO NOTHING` so restarts don’t duplicate rows.

## Running locally

Docker + Docker Compose only.

```bash
git clone <your-repo-url>
cd <repo-root>
cp .env.example .env
docker compose up --build
```

- App: http://localhost:3000  
- API: http://localhost:8080  

## Migrations

Run automatically when the API container starts. Files: `backend/migrations/` (each change has `.up.sql` and `.down.sql`).

## Test credentials

```
Email:    test@example.com
Password: password123
```

## API reference

JSON only. Protected routes: `Authorization: Bearer <token>`.

| Method | Path | Notes |
|--------|------|--------|
| POST | `/auth/register` | Body: `name`, `email`, `password` → `201` + `{ token, user }` |
| POST | `/auth/login` | Body: `email`, `password` → `200` + `{ token, user }` |
| GET | `/projects` | Projects you own or where you have assigned tasks |
| POST | `/projects` | Body: `name`, optional `description` |
| GET | `/projects/:id` | Project + `tasks[]` |
| PATCH | `/projects/:id` | Owner only |
| DELETE | `/projects/:id` | Owner only → `204` |
| GET | `/projects/:id/tasks` | Query: `?status=`, `?assignee=` |
| POST | `/projects/:id/tasks` | Create task |
| PATCH | `/tasks/:id` | Partial update |
| DELETE | `/tasks/:id` | Project owner or task creator → `204` |

Example login:

```bash
curl -s -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

Errors: `400` `{ "error": "validation failed", "fields": { ... } }` · `401` `{ "error": "unauthorized" }` · `403` `{ "error": "forbidden" }` · `404` `{ "error": "not found" }`.

## What I’d do with more time

Refresh tokens / revocation · pagination on lists · Go integration tests (`httptest`) · toasts for consistent UI errors · WebSocket or SSE for live task updates · E2E (Playwright) · assignee names via a small users lookup.
