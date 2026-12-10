# --- !Ups

drop index ix_pdb_cae_enterprise_id;

alter table pdb_cae drop constraint fk_pdb_cae_enterprise_id;

alter table pdb_cae drop column enterprise_id;


alter table pdb_order add uuid varchar(255);
create unique index pdb_order_uuid_uindex on pdb_order (uuid);

alter table pdb_order add enterprise_id varchar(255);


alter table pdb_product add uuid varchar(255);
create unique index pdb_product_uuid_uindex on pdb_product (uuid);

alter table pdb_product add enterprise_id varchar(255);


alter table pdb_client add uuid varchar(255);
create unique index pdb_client_uuid_uindex on pdb_client (uuid);

alter table pdb_client add enterprise_id varchar(255);

alter table pdb_cae add uuid varchar(255);
create unique index pdb_cae_uuid_uindex on pdb_cae (uuid);

alter table pdb_cae add enterprise_id varchar(255);

alter table pdb_provider add uuid varchar(255);
create unique index pdb_provider_uuid_uindex on pdb_provider (uuid);

alter table pdb_provider add enterprise_id varchar(255);

alter table pdb_terminal add uuid varchar(255);
create unique index pdb_terminal_uuid_uindex on pdb_terminal (uuid);

alter table pdb_terminal add enterprise_id varchar(255);
