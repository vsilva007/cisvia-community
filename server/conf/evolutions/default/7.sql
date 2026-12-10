# --- !Ups

ALTER TABLE public.pdb_order_product ADD IF NOT EXISTS shipped_quantity double precision DEFAULT -1 NULL;
ALTER TABLE public.pdb_order_product ADD IF NOT EXISTS unloaded_quantity double precision DEFAULT -1 NULL;
ALTER TABLE public.pdb_order_product ADD IF NOT EXISTS confirmed_quantity double precision DEFAULT -1 NULL;

ALTER TABLE public.pdb_charge_order_product ADD IF NOT EXISTS loaded_quantity double precision DEFAULT -1 NULL;
ALTER TABLE public.pdb_charge_order_product ADD IF NOT EXISTS confirmed_quantity double precision DEFAULT -1 NULL;

ALTER TABLE public.pdb_planning_task ADD IF NOT EXISTS order_product_reference uuid DEFAULT NULL  NULL;

# --- !Downs

ALTER TABLE public.pdb_order_product DROP IF EXISTS shipped_quantity;
ALTER TABLE public.pdb_order_product DROP IF EXISTS unloaded_quantity;
ALTER TABLE public.pdb_order_product DROP IF EXISTS confirmed_quantity;

ALTER TABLE public.pdb_charge_order_product DROP IF EXISTS loaded_quantity;
ALTER TABLE public.pdb_charge_order_product DROP IF EXISTS confirmed_quantity;

ALTER TABLE public.pdb_planning_task DROP IF EXISTS order_product_reference;