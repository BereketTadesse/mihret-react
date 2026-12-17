#!/usr/bin/env bash
# Builds the files to upload to the hosting panel:
#   release/mihret-api.zip       -> upload and extract into the Node.js app folder
#   release/mihret-database.sql  -> import with phpMyAdmin (made from the local MySQL DB in .env)
# Usage (from admin/): npm run bundle
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf release && mkdir -p release/mihret-api/uploads
npm run build

cp -r dist package.json package-lock.json release/mihret-api/
cp deploy/app.js release/mihret-api/app.js
cp deploy/env.production.example release/mihret-api/env.production.example
touch release/mihret-api/uploads/.gitkeep
find release/mihret-api/dist -name '*.tsbuildinfo' -delete

(cd release && zip -qr mihret-api.zip mihret-api)

# Database file: content tables with data, admin_users and messages empty
# (the first super admin is created from ADMIN_EMAIL / ADMIN_PASSWORD on first start).
if [ -f .env ] && grep -q '^DB_TYPE=mysql' .env; then
  set -a; . ./.env; set +a
  export MYSQL_PWD="$DB_PASSWORD"
  opts=(--no-tablespaces --set-gtid-purged=OFF --skip-comments --skip-add-locks
        --single-transaction --default-character-set=utf8mb4 -u "$DB_USER")
  {
    echo "-- Mihret admin API database: tables and website content."
    echo "-- Import into the empty production database with phpMyAdmin."
    echo "SET NAMES utf8mb4;"
    mysqldump "${opts[@]}" "$DB_NAME" categories clients content_entries projects services team_members
    mysqldump "${opts[@]}" --no-data "$DB_NAME" admin_users messages
  } > release/mihret-database.sql
  if grep -q 'utf8mb4_0900' release/mihret-database.sql; then
    sed -i 's/utf8mb4_0900_ai_ci/utf8mb4_unicode_ci/g' release/mihret-database.sql
  fi
else
  echo "Skipping mihret-database.sql: set DB_TYPE=mysql in .env to export it." >&2
fi

ls -lh release
