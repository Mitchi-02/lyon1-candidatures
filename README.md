# Lyon1 Candidatures

University applications management platform built for Université Claude Bernard Lyon 1. It streamlines the processing and evaluation of applications coming from the EEF (Études en France) and eCandidat platforms.

Program managers create evaluation sessions, import application files, and assign them to evaluators. Evaluators review and categorize the applications assigned to them, and the program manager makes the final decisions, with full statistics on the pipeline.

## Monorepo Structure

| Folder      | Description                                                                 |
| ----------- | --------------------------------------------------------------------------- |
| `frontend/` | Next.js app (TailwindCSS, shadcn/ui) — evaluator & manager interfaces        |
| `backend/`  | Node.js / Express API (TypeScript, Drizzle ORM, PostgreSQL, MinIO, Swagger) |
| `docs/`     | Functional specification, database documentation, deployment scripts        |

## Tech Stack

- **Frontend:** Next.js, TypeScript, TailwindCSS
- **Backend:** Node.js, Express, TypeScript, Drizzle ORM
- **Database & Storage:** PostgreSQL, MinIO
- **API Docs:** Swagger UI / OpenAPI
- **Infra:** Docker, Nginx, GitLab CI/CD (deployed on university VMs)

## Getting Started

Each package has its own README with full setup instructions:

- [Backend setup](backend/README.md) — copy `.env.example` to `.env`, `docker compose up -d`, run migrations, `npm run dev`
- [Frontend setup](frontend/README.md) — copy `.env.example` to `.env.local`, `npm run dev`

## Team

Built by a team of 6 students as part of the Master 1 project at Lyon 1.
