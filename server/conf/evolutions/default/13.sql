# --- !Ups

ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS valid_pd boolean DEFAULT false  NULL;
ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS inside boolean DEFAULT false  NULL;
ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS base varchar(255) DEFAULT ''  NULL;
ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS additional_info varchar(255) DEFAULT ''  NULL;

ALTER TABLE public.pdb_data_heptan ADD IF NOT EXISTS base varchar(255) DEFAULT ''  NULL;

ALTER TABLE public.pdb_bases ADD IF NOT EXISTS latitude float DEFAULT 0  NULL;
ALTER TABLE public.pdb_bases ADD IF NOT EXISTS longitude float DEFAULT 0  NULL;