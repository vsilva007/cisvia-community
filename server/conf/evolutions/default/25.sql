# --- !Ups

INSERT INTO cisvia_role (id,fid,type,created,updated)
VALUES ('de000000-0000-4000-8000-000000000001','ROL_DEMO','DEMO',now(),now());
INSERT INTO cisvia_permission (id,role_id,fid,code,name,created,updated)
SELECT md5('cisvia-demo-permission-' || name)::uuid, 'de000000-0000-4000-8000-000000000001',
       'DEMO_' || name, code, name, now(), now()
FROM (SELECT DISTINCT ON (name) name,code FROM cisvia_permission
      WHERE name ~ '-(home|view)$'
         OR name ~ '^(orders|charge-orders|plannings|planning-tasks|planning-task-incidences)-(add|edit|delete|complete|incidence|send|locks|expires)$'
         OR name IN ('assignation','scheduler','trace') ORDER BY name,code) permissions;
INSERT INTO cisvia_permission (id,role_id,fid,code,name,created,updated)
VALUES (md5('cisvia-demo-permission-planning-task-incidences-edit')::uuid,'de000000-0000-4000-8000-000000000001',
'DEMO_planning-task-incidences-edit',75,'planning-task-incidences-edit',now(),now()) ON CONFLICT (id) DO NOTHING;
INSERT INTO cisvia_permission (id,role_id,fid,code,name,created,updated)
SELECT md5('cisvia-demo-permission-' || name)::uuid,'de000000-0000-4000-8000-000000000001',
       'DEMO_' || name,0,name,now(),now()
FROM unnest(ARRAY['assignation','base-home','base-view','bases-home','bases-view','cae-home','cae-view','caes-home','caes-view','charge-orders-add','charge-orders-edit','charge-orders-home','charge-orders-view','clients-home','clients-view','locations-home','locations-view','orders-add','orders-edit','orders-home','orders-view','planning-task-incidences-add','planning-task-incidences-home','planning-task-incidences-view','planning-tasks-add','planning-tasks-edit','planning-tasks-home','planning-tasks-view','plannings-add','plannings-edit','plannings-home','plannings-view','products-home','products-view','providers-home','providers-view','reports-home','roles-home','roles-view','scheduler','terminal-home','terminal-view','terminals-home','terminals-view','trace','users-home','users-view']) AS names(name)
ON CONFLICT (id) DO NOTHING;
INSERT INTO cisvia_user (id,fid,name,surname,login,password,role_id,last_login,login_count,active,created,updated)
VALUES ('de000000-0000-4000-8000-000000000002','USR_DEMO','Demo','Cisvia','cisvia.demo','!token-only',
        'de000000-0000-4000-8000-000000000001',0,0,true,now(),now());

CREATE TABLE cisvia_demo_record (
    entity_table text NOT NULL,
    entity_id uuid NOT NULL,
    PRIMARY KEY (entity_table,entity_id)
);

CREATE FUNCTION cisvia_demo_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    row_data jsonb;;
    row_id uuid;;
    parent_table text;;
    parent_id uuid;;
    assignment_count integer;;
BEGIN
    IF current_setting('cisvia.demo',true) IS DISTINCT FROM 'true' THEN
        IF TG_OP = 'DELETE' AND TG_TABLE_NAME IN ('cisvia_order','cisvia_charge_order','cisvia_planning','cisvia_planning_task','cisvia_planning_task_incidence','cisvia_order_client','cisvia_order_product','cisvia_charge_order_product') THEN
            DELETE FROM cisvia_demo_record WHERE entity_table=TG_TABLE_NAME AND entity_id=(to_jsonb(OLD)->>'id')::uuid;;
            RETURN OLD;;
        END IF;;
        IF TG_OP='DELETE' THEN RETURN OLD;; END IF;;
        RETURN NEW;;
    END IF;;
    PERFORM pg_advisory_xact_lock(26092026);;
    IF TG_TABLE_NAME NOT IN ('cisvia_order','cisvia_charge_order','cisvia_planning','cisvia_planning_task','cisvia_planning_task_incidence',
                            'cisvia_order_client','cisvia_order_product','cisvia_charge_order_product') THEN
        RAISE EXCEPTION USING ERRCODE='PDM02', MESSAGE='DEMO_READ_ONLY';;
    END IF;;
    row_data := CASE WHEN TG_OP='DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END;;
    row_id := (row_data->>'id')::uuid;;
    IF TG_OP <> 'INSERT' AND NOT EXISTS (SELECT 1 FROM cisvia_demo_record WHERE entity_table=TG_TABLE_NAME AND entity_id=row_id) THEN
        RAISE EXCEPTION USING ERRCODE='PDM02', MESSAGE='DEMO_READ_ONLY';;
    END IF;;
    IF TG_OP='DELETE' THEN
        DELETE FROM cisvia_demo_record WHERE entity_table=TG_TABLE_NAME AND entity_id=row_id;;
        RETURN OLD;;
    END IF;;
    IF TG_OP='UPDATE' AND NEW.id IS DISTINCT FROM OLD.id THEN
        RAISE EXCEPTION USING ERRCODE='PDM02', MESSAGE='DEMO_READ_ONLY';;
    END IF;;
    parent_table := CASE TG_TABLE_NAME
        WHEN 'cisvia_charge_order' THEN 'cisvia_order' WHEN 'cisvia_planning' THEN 'cisvia_order'
        WHEN 'cisvia_order_client' THEN 'cisvia_order' WHEN 'cisvia_order_product' THEN 'cisvia_order_client'
        WHEN 'cisvia_charge_order_product' THEN 'cisvia_charge_order' WHEN 'cisvia_planning_task' THEN 'cisvia_planning'
        WHEN 'cisvia_planning_task_incidence' THEN 'cisvia_planning_task' END;;
    parent_id := (row_data->> CASE TG_TABLE_NAME
        WHEN 'cisvia_charge_order' THEN 'order_id' WHEN 'cisvia_planning' THEN 'order_id'
        WHEN 'cisvia_order_client' THEN 'order_id' WHEN 'cisvia_order_product' THEN 'order_client_id'
        WHEN 'cisvia_charge_order_product' THEN 'charge_order_id' WHEN 'cisvia_planning_task' THEN 'planning_id'
        WHEN 'cisvia_planning_task_incidence' THEN 'planning_task_id' END)::uuid;;
    IF parent_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM cisvia_demo_record WHERE entity_table=parent_table AND entity_id=parent_id) THEN
        RAISE EXCEPTION USING ERRCODE='PDM03', MESSAGE='DEMO_RELATION_READ_ONLY';;
    END IF;;
    IF TG_TABLE_NAME='cisvia_planning_task' AND row_data->>'order_product_reference' IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM cisvia_demo_record WHERE entity_id=(row_data->>'order_product_reference')::uuid
          AND entity_table=CASE WHEN (row_data->>'type')::int=1 THEN 'cisvia_charge_order_product' ELSE 'cisvia_order_product' END
    ) THEN RAISE EXCEPTION USING ERRCODE='PDM03', MESSAGE='DEMO_RELATION_READ_ONLY';; END IF;;
    IF TG_OP='INSERT' THEN
        IF TG_TABLE_NAME IN ('cisvia_order','cisvia_charge_order','cisvia_planning','cisvia_planning_task','cisvia_planning_task_incidence')
           AND (SELECT count(*) FROM cisvia_demo_record WHERE entity_table=TG_TABLE_NAME) >= 5 THEN
            RAISE EXCEPTION USING ERRCODE='PDM01', MESSAGE='DEMO_LIMIT_REACHED';;
        END IF;;
        INSERT INTO cisvia_demo_record VALUES (TG_TABLE_NAME,row_id);;
    END IF;;
    IF TG_TABLE_NAME IN ('cisvia_charge_order','cisvia_planning') AND parent_id IS NOT NULL THEN
        SELECT count(*) INTO assignment_count FROM (
            SELECT c.id FROM cisvia_charge_order c JOIN cisvia_demo_record d ON d.entity_table='cisvia_charge_order' AND d.entity_id=c.id WHERE c.order_id IS NOT NULL AND c.id<>row_id
            UNION ALL
            SELECT p.id FROM cisvia_planning p JOIN cisvia_demo_record d ON d.entity_table='cisvia_planning' AND d.entity_id=p.id WHERE p.id<>row_id
        ) assignments;;
        IF assignment_count >= 5 THEN RAISE EXCEPTION USING ERRCODE='PDM01', MESSAGE='DEMO_ASSIGNMENT_LIMIT';; END IF;;
    END IF;;
    RETURN NEW;;
END;;
$$;

DO $$ DECLARE item record;; BEGIN
    FOR item IN SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename LIKE 'cisvia_%'
        AND tablename NOT IN ('cisvia_demo_record','cisvia_sequence','cisvia_activity_log','cisvia_web_presence','cisvia_google_maps_usage','cisvia_google_maps_domain_usage') LOOP
        EXECUTE format('CREATE TRIGGER cisvia_demo_guard BEFORE INSERT OR UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE PROCEDURE cisvia_demo_guard()',item.tablename);;
    END LOOP;;
END $$;

# --- !Downs

DO $$ DECLARE item record;; BEGIN
    FOR item IN SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename LIKE 'cisvia_%' LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS cisvia_demo_guard ON %I',item.tablename);;
    END LOOP;;
END $$;
DROP FUNCTION cisvia_demo_guard();
DROP TABLE cisvia_demo_record;
DELETE FROM cisvia_user WHERE id='de000000-0000-4000-8000-000000000002';
DELETE FROM cisvia_permission WHERE role_id='de000000-0000-4000-8000-000000000001';
DELETE FROM cisvia_role WHERE id='de000000-0000-4000-8000-000000000001';
