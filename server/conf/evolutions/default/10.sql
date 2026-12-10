# --- !Ups

ALTER TABLE public.pdb_planning ADD IF NOT EXISTS priority int DEFAULT 0 NULL;


# --- !Downs

ALTER TABLE public.pdb_planning DROP IF EXISTS priority;
