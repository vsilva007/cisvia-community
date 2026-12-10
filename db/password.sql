BEGIN;
SELECT id AS account FROM cisvia_user WHERE login=:'login' AND fid <> 'USR_DEMO' FOR UPDATE \gset
UPDATE cisvia_user SET password=:'digest', updated=now() WHERE id=:'account';
DELETE FROM cisvia_session WHERE user_id=:'account';
COMMIT;
