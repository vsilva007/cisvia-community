BEGIN;
SELECT pg_advisory_xact_lock(419732011);
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cisvia_order WHERE fid='EJ-PED-01') OR EXISTS (SELECT 1 FROM cisvia_role WHERE fid='EJ-ROL') THEN
    RAISE EXCEPTION 'La demo ya está instalada';
  END IF;
END $$;
SELECT (extract(epoch FROM date_trunc('day',now()) + interval '12 hours')*1000)::bigint AS start_ms \gset
INSERT INTO cisvia_role(id,fid,type,created,updated) VALUES(gen_random_uuid(),'EJ-ROL','Conducción de ejemplo',now(),now()) RETURNING id AS role_id \gset
INSERT INTO cisvia_permission(id,role_id,fid,code,name,created,updated)
SELECT gen_random_uuid(),:'role_id','EJ-PERM',code,name,now(),now() FROM jsonb_to_recordset(:'permissions'::jsonb) AS p(code smallint,name text) WHERE name='driver';
INSERT INTO cisvia_user(id,fid,name,surname,login,password,role_id,created,updated,active,last_login,login_count)
VALUES(gen_random_uuid(),'EJ-USR','Conductor','de ejemplo',:'login',:'digest',:'role_id',now(),now(),true,0,0) RETURNING id AS driver_id \gset
INSERT INTO cisvia_bases(id,fid,name,latitude,longitude,created,updated) VALUES(gen_random_uuid(),'EJ-BASE','Base de ejemplo',40,-3,now(),now()) RETURNING id AS base_id \gset
INSERT INTO cisvia_user_cisvia_bases VALUES(:'driver_id',:'base_id');
INSERT INTO cisvia_client(id,fid,name,client_code,cif,created,updated) VALUES(gen_random_uuid(),'EJ-CLI','Cliente de ejemplo','EJ-CLI','EJEMPLO',now(),now()) RETURNING id AS client_id \gset
INSERT INTO cisvia_location(id,fid,name,address,latitude,longitude,client_id,created,updated) VALUES(gen_random_uuid(),'EJ-LOC','Depósito de ejemplo','Vía de ejemplo 1',40.01,-3.01,:'client_id',now(),now()) RETURNING id AS location_id \gset
INSERT INTO cisvia_location_cisvia_bases VALUES(:'location_id',:'base_id');
INSERT INTO cisvia_product(id,fid,name,created,updated) VALUES(gen_random_uuid(),'EJ-PRO','Producto de ejemplo',now(),now()) RETURNING id AS product_id \gset
INSERT INTO cisvia_terminal(id,fid,name,address,latitude,longitude,propagate_client_code,created,updated) VALUES(gen_random_uuid(),'EJ-TER','Terminal de ejemplo','Vía de ejemplo 2',40,-3,false,now(),now()) RETURNING id AS terminal_id \gset
INSERT INTO cisvia_provider(id,fid,name,provider_code,created,updated) VALUES(gen_random_uuid(),'EJ-PRV','Proveedor de ejemplo','EJ-PRV',now(),now()) RETURNING id AS provider_id \gset
INSERT INTO cisvia_terminal_cisvia_provider VALUES(:'terminal_id',:'provider_id');
INSERT INTO cisvia_cae(id,fid,num,name,created,updated) VALUES(gen_random_uuid(),'EJ-CAE','EJ-01','Centro de ejemplo',now(),now()) RETURNING id AS cae_id \gset
INSERT INTO cisvia_order(id,fid,date,date_from,date_to,terminal_id,cae_id,status,notes,historified,created,updated)
VALUES(gen_random_uuid(),'EJ-PED-01',:start_ms,:start_ms,:start_ms + 7200000,:'terminal_id',:'cae_id',3,'Pedido sintético',false,now(),now()) RETURNING id AS order_id \gset
INSERT INTO cisvia_order_client(id,fid,order_id,client_id,location_id,created,updated) VALUES(gen_random_uuid(),'EJ-DEST',:'order_id',:'client_id',:'location_id',now(),now()) RETURNING id AS dest_id \gset
INSERT INTO cisvia_charge_order(id,fid,code,order_id,provider_id,expiration,terminal_id,cae_id,status,duplicated,historified,created,updated) VALUES(gen_random_uuid(),'EJ-OC','EJ-OC',:'order_id',:'provider_id',:start_ms + 86400000,:'terminal_id',:'cae_id',5,false,false,now(),now()) RETURNING id AS charge_id \gset
INSERT INTO cisvia_charge_order_product(id,fid,charge_order_id,product_id,quantity,price,created,updated) VALUES(gen_random_uuid(),'EJ-LIN',:'charge_id',:'product_id',1000,1,now(),now()) RETURNING id AS line_id \gset
INSERT INTO cisvia_order_product(id,fid,order_client_id,product_id,quantity,matched,matched_quantity,matched_charge_order_product_id_csv,created,updated) VALUES(gen_random_uuid(),'EJ-ART',:'dest_id',:'product_id',1000,true,1000,:'line_id',now(),now()) RETURNING id AS article_id \gset
INSERT INTO cisvia_planning(id,fid,user_id,order_id,status,ts_start,ts_end,historified,created,updated) VALUES(gen_random_uuid(),'EJ-PLAN',:'driver_id',:'order_id',1,:start_ms,:start_ms + 7200000,false,now(),now()) RETURNING id AS planning_id \gset
INSERT INTO cisvia_planning_task(id,fid,planning_id,type,client_name,terminal_name,location_name,product,quantity,latitude,longitude,ts_planned,ts_real,status,priority,order_product_reference,created,updated)
SELECT gen_random_uuid(),'EJ-T'||task,:'planning_id',task,'Cliente de ejemplo','Terminal de ejemplo','Depósito de ejemplo','Producto de ejemplo',1000,40,-3,:start_ms + (task-1)*3600000,0,0,task,CASE WHEN task=1 THEN :'line_id'::uuid ELSE :'article_id'::uuid END,now(),now() FROM generate_series(1,2) AS task;
COMMIT;
