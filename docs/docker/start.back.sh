# start minio
minio server /minio-data --console-address :9001 >/log/minio/out.log 2>/log/minio/err.log &

# start postgres
su postgres -c 'postgres -D /database >/log/postgres/out.log 2>/log/postgres/err.log &'
until pg_isready -U postgres; do sleep 1; done

# start node
su node -c 'cd /app && npm run start >/log/app/out.log 2>/log/app/err.log &'

# follow logs
until [ -f /log/minio/out.log -a -f /log/minio/err.log -a -f /log/postgres/out.log -a -f /log/postgres/err.log -a -f /log/app/out.log -a -f /log/app/err.log ]; do sleep 1; done
tail -n+0 -f /log/minio/out.log /log/minio/err.log /log/postgres/out.log /log/postgres/err.log /log/app/out.log /log/app/err.log
