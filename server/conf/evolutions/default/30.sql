# --- !Ups
CREATE UNIQUE INDEX cisvia_login_unique ON cisvia_user (login);
CREATE TABLE cisvia_session (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES cisvia_user(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX cisvia_session_expiry ON cisvia_session (expires_at);

# --- !Downs
DROP TABLE cisvia_session;
DROP INDEX cisvia_login_unique;
