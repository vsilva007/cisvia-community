# --- !Ups

ALTER TABLE public.pdb_order ADD IF NOT EXISTS historified boolean DEFAULT false NOT NULL;
ALTER TABLE public.pdb_charge_order ADD IF NOT EXISTS historified boolean DEFAULT false NOT NULL;
ALTER TABLE public.pdb_planning ADD IF NOT EXISTS historified boolean DEFAULT false NOT NULL;

# --- !Downs

ALTER TABLE public.pdb_order DROP IF EXISTS historified;
ALTER TABLE public.pdb_charge_order DROP IF EXISTS historified;
ALTER TABLE public.pdb_planning DROP IF EXISTS historified;
