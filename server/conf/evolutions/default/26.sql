# --- !Ups

DO $$
BEGIN
    IF to_regclass('public.cisvia_seed_activity_pending') IS NOT NULL THEN
        WITH examples AS (
            (SELECT 'CREATE' AS action, 'Order' AS entity_type, id, fid AS label,
                jsonb_build_array(jsonb_build_object('type','Order','id',id,'label',fid,'route','/orders/' || id || '/view')) AS details
             FROM cisvia_order ORDER BY id LIMIT 10)
            UNION ALL
            (SELECT 'UPDATE','ChargeOrder',id,fid,
                jsonb_build_array(jsonb_build_object('type','ChargeOrder','id',id,'label',fid,'route','/chargeOrders/' || id || '/view'))
             FROM cisvia_charge_order ORDER BY id LIMIT 5)
            UNION ALL
            (SELECT 'ASSIGN','ChargeOrder',c.id,c.fid,
                jsonb_build_array(jsonb_build_object('type','ChargeOrder','id',c.id,'label',c.fid,'route','/chargeOrders/' || c.id || '/view'),
                    jsonb_build_object('type','Order','id',o.id,'label',o.fid,'route','/orders/' || o.id || '/view'))
             FROM cisvia_charge_order c JOIN cisvia_order o ON o.id=c.order_id ORDER BY c.id LIMIT 5)
            UNION ALL
            (SELECT 'CREATE','Planning',id,fid,
                jsonb_build_array(jsonb_build_object('type','Planning','id',id,'label',fid,'route','/plannings/' || id || '/view'))
             FROM cisvia_planning ORDER BY id LIMIT 5)
            UNION ALL
            (SELECT 'CREATE','PlanningTaskIncidence',i.id,i.fid,
                jsonb_build_array(jsonb_build_object('type','PlanningTaskIncidence','id',i.id,'label',i.fid,'route','/incidences/' || t.id),
                    jsonb_build_object('type','Planning','id',p.id,'label',p.fid,'route','/plannings/' || p.id || '/view'))
             FROM cisvia_planning_task_incidence i JOIN cisvia_planning_task t ON t.id=i.planning_task_id
             JOIN cisvia_planning p ON p.id=t.planning_id ORDER BY i.id LIMIT 5)
        ), numbered AS (
            SELECT *, row_number() OVER (ORDER BY entity_type,action,id) AS position, count(*) OVER () AS total FROM examples
        )
        INSERT INTO cisvia_activity_log (id,occurred_at,user_id,user_name,display_name,action,entities,entity_type,entity_details)
        SELECT md5('cisvia-initial-audit-' || e.entity_type || e.action || e.id)::uuid,
            (extract(epoch FROM date_trunc('day',current_timestamp)) * 1000 +
                extract(epoch FROM current_timestamp - date_trunc('day',current_timestamp)) * 1000 * e.position / (e.total + 1))::bigint,
            u.id,u.login,trim(concat_ws(' ',u.name,u.surname)),e.action,
            '[Ejemplo] ' || e.entity_type || ': ' || e.label,e.entity_type,e.details::text
        FROM numbered e JOIN cisvia_user u ON u.login=CASE WHEN e.position % 2=0 THEN 'admin' ELSE 'driver' END
        ON CONFLICT (id) DO NOTHING;;
        DROP TABLE cisvia_seed_activity_pending;;
    END IF;;
END;;
$$;

# --- !Downs

SELECT 1;
