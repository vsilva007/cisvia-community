# --- !Ups

CREATE TABLE cisvia_activity_log (
  id uuid PRIMARY KEY,
  occurred_at bigint NOT NULL,
  user_id uuid,
  user_name text NOT NULL,
  action varchar(80) NOT NULL,
  entities text NOT NULL
);
CREATE INDEX idx_cisvia_activity_log_page ON cisvia_activity_log (occurred_at DESC, id DESC);
CREATE TABLE cisvia_web_presence (
  session_id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  last_seen bigint NOT NULL
);
CREATE INDEX idx_cisvia_web_presence_seen ON cisvia_web_presence (last_seen DESC);
INSERT INTO cisvia_activity_log (id, occurred_at, user_id, user_name, action, entities)
SELECT t.id, t.timestamp::bigint, t.user_id, coalesce(u.login, 'LEGACY'),
       CASE WHEN t.action_id = 0 THEN 'ASSIGN' ELSE 'ACTION_' || t.action_id END,
       concat('Order: ', coalesce(o.fid, t.order_id::text, '-'), ' / ChargeOrder: ', coalesce(c.fid, t.charge_order_id::text, '-'))
FROM cisvia_trace_log t LEFT JOIN cisvia_user u ON u.id = t.user_id
LEFT JOIN cisvia_order o ON o.id = t.order_id LEFT JOIN cisvia_charge_order c ON c.id = t.charge_order_id;

# --- !Downs

DROP TABLE cisvia_web_presence;
DROP TABLE cisvia_activity_log;
