# --- !Ups

DROP TABLE IF EXISTS public.pdb_data_ax;
DROP TABLE IF EXISTS public.pdb_data_heptan;

CREATE TABLE pdb_data_heptan
(
    id uuid not null,
    cod_cliente varchar(255),
    nombre_cliente varchar(255),
    id_descarga varchar(255),
    nombre_descarga varchar(255),
    direccion_descarga varchar(255),
    cp_descarga varchar(255),
    poblacion_descarga varchar(255),
    provincia_descarga varchar(255),
    num_albaran varchar(255),
    doc_circulacion varchar(255),
    matricula varchar(255),
    fecha bigint,
    latitude float,
    longitude float,
    created                       timestamptz not null,
    updated                       timestamptz not null,
    constraint pk_pdb_data_heptan primary key (id)
);

ALTER TABLE public.pdb_data_veosat DROP IF EXISTS discard;

# --- !Downs

drop table if exists pdb_data_heptan cascade;
