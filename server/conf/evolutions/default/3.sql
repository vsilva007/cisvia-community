# --- !Ups

ALTER TABLE public.pdb_planning_task ADD IF NOT EXISTS priority bigint DEFAULT 0 NOT NULL;
UPDATE public.pdb_planning_task SET priority = 0;

# --- !Downs

ALTER TABLE public.pdb_planning_task DROP IF EXISTS priority;