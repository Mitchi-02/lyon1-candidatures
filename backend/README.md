# Backend

## Setup

1. Copy `.env.example` to `.env` and update values as needed
2. Install dependencies: `npm install`
3. Start services: `docker-compose up -d`
4. Run migrations: `npm run db:migrate`
5. Start dev server: `npm run dev`

## Environment Variables

| Variable             | Default               | Description                          |
| -------------------- | --------------------- | ------------------------------------ |
| `SERVER_PORT`        | 4000                  | Server port                          |
| `SECRET_KEY`         | -                     | JWT secret for signing tokens        |
| `NODE_ENV`           | development           | Environment (development/production) |
| `DB_CONNECTION`      | -                     | PostgreSQL connection string         |
| `MINIO_ENDPOINT`     | localhost             | MinIO server hostname                |
| `MINIO_PORT`         | 9000                  | MinIO server port                    |
| `MINIO_ACCESS_KEY`   | user                  | MinIO access key                     |
| `MINIO_SECRET_KEY`   | password              | MinIO secret key                     |
| `MINIO_BUCKET`       | test                  | MinIO bucket name                    |
| `MINIO_USE_SSL`      | false                 | Use SSL for MinIO connection         |
| `MINIO_EXTERNAL_URL` | http://localhost:9000 | External MinIO URL for frontend      |

## Commands

-   `npm run dev` - Start dev server with auto-reload
-   `npm run build` - Compile TypeScript to JavaScript
-   `npm start` - Run compiled server
-   `npm run db:generate` - Generate new migrations
-   `npm run db:migrate` - Run pending migrations
-   `npm run db:push` - Push schema directly to database (dev only)
-   `npm run seed` - Run database seeders

## API Documentation

- Swagger UI: <http://localhost:4000/docs>
- OpenAPI YAML: <http://localhost:4000/openapi.yaml>
- Guide rapide (Postman/cURL): [`./API_DOC.md`](API_DOC.md)
