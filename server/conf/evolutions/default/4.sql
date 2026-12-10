# --- !Ups

ALTER TABLE public.pdb_order_product ADD IF NOT EXISTS matched_charge_order_product_id_csv varchar(512) NULL;
UPDATE public.pdb_order_product SET matched_charge_order_product_id_csv = '';

# --- !Downs

ALTER TABLE public.pdb_order_product DROP IF EXISTS matched_charge_order_product_id_csv;