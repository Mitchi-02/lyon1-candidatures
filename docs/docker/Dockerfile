# == backend builder layer ==
FROM alpine:3.23 AS backend-builder
RUN apk add --no-cache nodejs npm
RUN adduser -D node && mkdir /app && chown node:node /app
USER node

COPY --chown=node:node ./backend/package.json ./backend/package-lock.json /app/
RUN cd /app && npm ci

COPY --chown=node:node --exclude=.git ./backend/ /app/
RUN cd /app && npm run build && rm -r src

# == frontend builder layer ==
FROM alpine:3.23 AS frontend-builder
RUN apk add --no-cache nodejs npm
RUN adduser -D node && mkdir /app && chown node:node /app
USER node

COPY --chown=node:node ./frontend/package.json ./frontend/package-lock.json /app/
RUN cd /app && npm ci

COPY --chown=node:node --exclude=.git ./frontend/ /app/
ENV NEXT_PUBLIC_API_ROOT='/api/'
RUN cd /app && npm run build

# == runner layer ==
FROM alpine:3.23 AS runner
RUN apk add --no-cache nodejs npm nginx postgresql18 minio

RUN adduser -D node && \
    mkdir -p /database /run/postgresql /log/app /log/postgres /log/minio && \
    chown node:node /log/app && \
    chown postgres:postgres /database /run/postgresql /log/postgres

RUN su postgres -c 'initdb -D /database'

COPY --chown=node:node --from=backend-builder /app/ /app/
RUN su node -c 'cd /app && npm ci --omit dev'

COPY --from=frontend-builder /app/out/ /static/
COPY ./nginx.conf /etc/nginx/http.d/default.conf
COPY --chmod=755 ./start.sh /start.sh

EXPOSE 80
CMD sh /start.sh
