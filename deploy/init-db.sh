#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username postgres --dbname "$POSTGRES_DB" <<'SQL'
\getenv app_password DB_PASSWORD
CREATE ROLE cisvia LOGIN PASSWORD :'app_password' NOSUPERUSER NOCREATEDB NOCREATEROLE;
ALTER DATABASE cisvia OWNER TO cisvia;
ALTER SCHEMA public OWNER TO cisvia;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
SQL
