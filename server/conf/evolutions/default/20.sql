# --- !Ups

ALTER TABLE cisvia_user ADD COLUMN IF NOT EXISTS photo text;

CREATE INDEX IF NOT EXISTS idx_cisvia_order_created ON cisvia_order (created DESC);
CREATE INDEX IF NOT EXISTS idx_cisvia_charge_order_created ON cisvia_charge_order (created DESC);
CREATE INDEX IF NOT EXISTS idx_cisvia_planning_created ON cisvia_planning (created DESC);
CREATE INDEX IF NOT EXISTS idx_cisvia_trace_log_timestamp ON cisvia_trace_log ("timestamp" DESC);
CREATE INDEX IF NOT EXISTS idx_cisvia_user_last_login ON cisvia_user (last_login DESC);

# --- !Downs

DROP INDEX IF EXISTS idx_cisvia_user_last_login;
DROP INDEX IF EXISTS idx_cisvia_trace_log_timestamp;
DROP INDEX IF EXISTS idx_cisvia_planning_created;
DROP INDEX IF EXISTS idx_cisvia_charge_order_created;
DROP INDEX IF EXISTS idx_cisvia_order_created;
ALTER TABLE cisvia_user DROP COLUMN IF EXISTS photo;
