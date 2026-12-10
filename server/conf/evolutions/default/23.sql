# --- !Ups

CREATE TABLE cisvia_google_maps_usage (
  day date PRIMARY KEY,
  requests bigint NOT NULL CHECK (requests >= 0)
);
CREATE TABLE cisvia_google_maps_domain_usage (
  day date NOT NULL,
  domain text NOT NULL,
  requests bigint NOT NULL CHECK (requests >= 0),
  PRIMARY KEY (day, domain)
);

# --- !Downs

DROP TABLE cisvia_google_maps_domain_usage;
DROP TABLE cisvia_google_maps_usage;
