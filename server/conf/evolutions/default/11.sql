# --- !Ups

ALTER TABLE public.pdb_data_heptan ADD IF NOT EXISTS empresa varchar(255) NULL;

# --- !Downs

ALTER TABLE public.pdb_data_heptan DROP IF EXISTS empresa;