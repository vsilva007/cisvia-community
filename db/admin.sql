BEGIN;
SELECT pg_advisory_xact_lock(419732011);
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cisvia_permission p JOIN cisvia_user u ON u.role_id=p.role_id WHERE p.name='administrator') THEN
    RAISE EXCEPTION 'Ya existe una cuenta administradora';
  END IF;
END $$;
INSERT INTO cisvia_role(id,fid,type,created,updated) VALUES(gen_random_uuid(),'COM_ADMIN','Administración',now(),now()) RETURNING id AS role_id \gset
INSERT INTO cisvia_permission(id,role_id,fid,code,name,created,updated)
SELECT gen_random_uuid(), :'role_id', 'COM_ADMIN_'||p.code, p.code, p.name, now(), now()
FROM jsonb_to_recordset(:'permissions'::jsonb) AS p(code smallint,name text) WHERE p.name <> 'driver';
INSERT INTO cisvia_user(id,fid,name,surname,login,password,role_id,created,updated,active,last_login,login_count)
VALUES(gen_random_uuid(),'COM_ADMIN','Administración','Local',:'login',:'digest',:'role_id',now(),now(),true,0,0);
COMMIT;
