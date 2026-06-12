#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

case "$1" in
  'clone-back')
    rm -rf backend
    git clone https://forge.univ-lyon1.fr/project-4c/backend.git --depth 1 -b main
    ;;
  'clone-front')
    rm -rf frontend
    git clone https://forge.univ-lyon1.fr/project-4c/frontend.git --depth 1 -b main
    ;;
  'link-back')
    rm -rf backend
    ln -s "$2" backend
    ;;
  'link-front')
    rm -rf frontend
    ln -s "$2" frontend
    ;;
  'seed')
    docker cp ./backend "$2":/seed
    docker exec "$2" env \
      no_proxy="$no_proxy" NO_PROXY="$NO_PROXY" \
      ftp_proxy="$ftp_proxy" FTP_PROXY="$FTP_PROXY" \
      https_proxy="$https_proxy" HTTPS_PROXY="$HTTPS_PROXY" \
      http_proxy="$http_proxy" HTTP_PROXY="$HTTP_PROXY" \
      all_proxy="$all_proxy" ALL_PROXY="$ALL_PROXY" \
      NODE_ENV=development sh -c \
      'cd /seed && npm ci && npm run db:migrate && npm run db:seed && rm -rf /seed'
    ;;
  'watch-back')
    setsid ./admin.watch-back.sh >./backend.refresh.log 2>&1 </dev/null &
    ;;
  'watch-front')
    setsid ./admin.watch-front.sh >./frontend.refresh.log 2>&1 </dev/null &
    ;;
  *)
    echo $'Usage: \x1b[32m./admin.sh \x1b[34m<subcommand> \x1b[33m[args]\x1b[m'
    echo $'  \x1b[32m./admin.sh \x1b[34mclone-back\x1b[m'
    echo $'  \x1b[32m./admin.sh \x1b[34mclone-front\x1b[m'
    echo $'  \x1b[32m./admin.sh \x1b[34mlink-back \x1b[33m<path/to/backend>\x1b[m'
    echo $'  \x1b[32m./admin.sh \x1b[34mlink-front \x1b[33m<path/to/frontend>\x1b[m'
    echo $'  \x1b[32m./admin.sh \x1b[34mseed \x1b[33m<container-name>\x1b[m'
    echo $'  \x1b[32m./admin.sh \x1b[34mwatch-back\x1b[m'
    echo $'  \x1b[32m./admin.sh \x1b[34mwatch-front\x1b[m'
    ;;
esac
