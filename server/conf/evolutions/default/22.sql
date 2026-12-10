# --- !Ups

ALTER TABLE cisvia_activity_log ADD COLUMN display_name text NOT NULL DEFAULT 'UNATTRIBUTED';
ALTER TABLE cisvia_activity_log ADD COLUMN entity_type text NOT NULL DEFAULT '';
ALTER TABLE cisvia_activity_log ADD COLUMN entity_details text NOT NULL DEFAULT '[]';
UPDATE cisvia_activity_log a SET display_name = coalesce(nullif(trim(concat_ws(' ', u.name, u.surname)), ''), 'UNATTRIBUTED') FROM cisvia_user u WHERE u.id = a.user_id;
UPDATE cisvia_activity_log a SET entity_details = json_build_array(
  json_build_object('type', 'Order', 'id', t.order_id, 'label', coalesce(o.fid, t.order_id::text), 'route', '/orders/' || t.order_id::text || '/view'),
  json_build_object('type', 'ChargeOrder', 'id', t.charge_order_id, 'label', coalesce(c.fid, t.charge_order_id::text), 'route', '/chargeOrders/' || t.charge_order_id::text || '/view')
)::text FROM cisvia_trace_log t LEFT JOIN cisvia_order o ON o.id = t.order_id LEFT JOIN cisvia_charge_order c ON c.id = t.charge_order_id WHERE a.id = t.id;
DELETE FROM cisvia_activity_log WHERE entities ~* '^Dashboard([ :/]|$)';

# --- !Downs

ALTER TABLE cisvia_activity_log DROP COLUMN entity_details;
ALTER TABLE cisvia_activity_log DROP COLUMN entity_type;
ALTER TABLE cisvia_activity_log DROP COLUMN display_name;
