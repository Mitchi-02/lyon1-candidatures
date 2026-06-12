# Deploying to production

## Dependencies

Hard dependencies: `docker`, `docker-compose`

Preprod watch dependencies: `entr`

## Deploying the whole stack as a production app

```sh
# Clone the latest versions from the repos
./admin.sh clone-back
./admin.sh clone-front
# Or link specific versions from somewhere else on the system
./admin.sh link-back path/to/backend
./admin.sh link-front path/to/frontend

# Deploy the whole stack on port 80
docker compose up
# Or deploy the whole stack on a specific port
projet4c_port=8080 docker compose up

# Seed the database
./admin.sh seed docker-projet4c-1
```

## Deploying the stack as separate frontend/backend for preproduction

### Preparing the environment

```sh
# Create a network for the stacks
docker network create projet4c-preprod
```

### Deploying the backend

```sh
# Clone the latest version from the repo
./admin.sh clone-back
# Or link a specific version from somewhere else on the system
./admin.sh link-back path/to/backend

# Deploy the backend
docker compose -f compose.back.yml up

# Seed the database
./admin.sh seed docker-projet4c-back-1
```

### Deploying the frontend

```sh
# Clone the latest version from the repo
./admin.sh clone-front
# Or link a specific version from somewhere else on the system
./admin.sh link-front path/to/frontend

# Deploy the frontend on port 80
docker compose -f compose.front.yml up
# Or deploy the frontend on a specific port
projet4c_port=8080 docker compose -f compose.front.yml up
```

### Watching the CI to automatically redeploy on updates

```sh
# Start daemons watching for updates
./admin.sh watch-back
./admin.sh watch-front
```

## Persisting the database when redeploying

The Postgres database and MinIO object store are not mounted to the host FS, and no scripts are given to save and restore them.

However, they can be trivially saved and restored with `docker cp`, as they're located in `/database` and `/minio-data` in the backend container.
