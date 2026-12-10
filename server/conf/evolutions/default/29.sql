# --- !Ups

CREATE TABLE cisvia_demo_token (
    id uuid PRIMARY KEY,
    version uuid NOT NULL UNIQUE,
    name varchar(160) NOT NULL,
    issued_at bigint NOT NULL,
    expires_at bigint NOT NULL,
    created_by uuid NOT NULL REFERENCES cisvia_user(id),
    CHECK (expires_at > issued_at)
);
CREATE INDEX ix_cisvia_demo_token_expiration ON cisvia_demo_token(expires_at);

# --- !Downs

DROP TABLE cisvia_demo_token;
