# --- !Ups

ALTER TABLE public.pdb_order ADD IF NOT EXISTS date_from bigint NOT NULL;
ALTER TABLE public.pdb_order ADD IF NOT EXISTS date_to bigint NOT NULL;
UPDATE public.pdb_order SET date_from = 0, date_to = 0;

ALTER TABLE public.pdb_charge_order ADD IF NOT EXISTS notes varchar(255) NULL;
ALTER TABLE public.pdb_charge_order ADD IF NOT EXISTS modality varchar(255) NULL;

# --- !Downs

ALTER TABLE public.pdb_order DROP IF EXISTS date_from;
ALTER TABLE public.pdb_order DROP IF EXISTS date_to;

ALTER TABLE public.pdb_charge_order DROP IF EXISTS notes;
ALTER TABLE public.pdb_charge_order DROP IF EXISTS modality;