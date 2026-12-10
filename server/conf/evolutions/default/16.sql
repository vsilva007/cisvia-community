# --- !Ups

ALTER TABLE public.pdb_charge_order ADD IF NOT EXISTS optimal_use_date bigint DEFAULT NULL NULL;
ALTER TABLE public.pdb_charge_order ADD IF NOT EXISTS priority int DEFAULT NULL NULL;

