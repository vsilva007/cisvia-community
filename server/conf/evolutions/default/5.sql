# --- !Ups

ALTER TABLE public.pdb_user ADD IF NOT EXISTS last_login bigint NULL;
ALTER TABLE public.pdb_user ADD IF NOT EXISTS login_count BIGINT NULL;
UPDATE public.pdb_user SET last_login = 0, login_count = 0;

# --- !Downs

ALTER TABLE public.pdb_user DROP IF EXISTS last_login;
ALTER TABLE public.pdb_user DROP IF EXISTS login_count;