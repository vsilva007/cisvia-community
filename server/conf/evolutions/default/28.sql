# --- !Ups

DO $$
DECLARE
    entity record;;
    item record;;
    candidate text;;
    inserted integer;;
    alphabet text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';;
BEGIN
    IF to_regclass('public.cisvia_seed_fids_pending') IS NOT NULL THEN
        CREATE TEMP TABLE cisvia_seed_fid_map (entity_type text, entity_id uuid, fid text) ON COMMIT DROP;;
        FOR entity IN SELECT * FROM (VALUES
            ('cisvia_order','PE','Order'), ('cisvia_order_client','PE','OrderClient'),
            ('cisvia_order_product','PE','OrderProduct'), ('cisvia_charge_order','OC','ChargeOrder'),
            ('cisvia_charge_order_product','OC','ChargeOrderProduct'), ('cisvia_planning','PL','Planning'),
            ('cisvia_planning_task','PT','PlanningTask'), ('cisvia_planning_task_incidence','PT','PlanningTaskIncidence'),
            ('cisvia_user','US','User'), ('cisvia_role','RO','Role'), ('cisvia_permission','PE','Permission'),
            ('cisvia_client','CL','Client'), ('cisvia_location','LO','Location'), ('cisvia_provider','PR','Provider'),
            ('cisvia_terminal','TE','Terminal'), ('cisvia_cae','CA','Cae'), ('cisvia_product','PR','Product'),
            ('cisvia_bases','BA','Bases'), ('cisvia_trace_log','TR','Trace'), ('cisvia_enterprise','EM','Enterprise')
        ) AS entities(table_name, prefix, entity_type) LOOP
            FOR item IN EXECUTE format('SELECT id FROM %I ORDER BY id',entity.table_name) LOOP
                LOOP
                    SELECT entity.prefix || '_' || string_agg(substr(alphabet,1+floor(random()*length(alphabet))::integer,1),'')
                    INTO candidate FROM generate_series(1,10);;
                    INSERT INTO cisvia_friendly_id(fid) VALUES(candidate) ON CONFLICT (fid) DO NOTHING;;
                    GET DIAGNOSTICS inserted = ROW_COUNT;;
                    EXIT WHEN inserted=1;;
                END LOOP;;
                EXECUTE format('UPDATE %I SET fid=$1 WHERE id=$2',entity.table_name) USING candidate,item.id;;
                INSERT INTO cisvia_seed_fid_map VALUES(entity.entity_type,item.id,candidate);;
            END LOOP;;
        END LOOP;;
        WITH updated AS (
            SELECT a.id, jsonb_agg(CASE WHEN m.fid IS NOT NULL THEN jsonb_set(e.value,'{label}',to_jsonb(m.fid)) ELSE e.value END ORDER BY e.position) AS details
            FROM cisvia_activity_log a CROSS JOIN LATERAL jsonb_array_elements(a.entity_details::jsonb) WITH ORDINALITY e(value,position)
            LEFT JOIN cisvia_seed_fid_map m ON m.entity_type=e.value->>'type' AND m.entity_id::text=e.value->>'id'
            GROUP BY a.id
        )
        UPDATE cisvia_activity_log a SET entity_details=u.details::text,
            entities=CASE WHEN a.entities LIKE '[Ejemplo] %' THEN '[Ejemplo] ' ELSE '' END ||
                (SELECT string_agg((v->>'type') || ': ' || (v->>'label'), ' / ') FROM jsonb_array_elements(u.details) v)
        FROM updated u WHERE a.id=u.id;;
        DROP TABLE cisvia_seed_fids_pending;;
    END IF;;
END;;
$$;

# --- !Downs

SELECT 1;
