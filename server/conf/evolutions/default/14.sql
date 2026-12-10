# --- !Ups

ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS status SMALLINT DEFAULT 0  NULL;
ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS client varchar(255) DEFAULT '' NULL;
ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS critic boolean DEFAULT false NOT NULL;
ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS no_position boolean DEFAULT false NOT NULL;
ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS terminal varchar(255) DEFAULT '' NULL;
ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS review_status SMALLINT DEFAULT 0  NULL;
ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS review_user varchar(255) DEFAULT '' NULL;
ALTER TABLE public.pdb_data_veosat ADD IF NOT EXISTS datos_geo_heptan boolean DEFAULT false NOT NULL;

create table pdb_data_summary (
  id                            uuid not null,
  date                          bigint default 0,
  base                          varchar(255),
  client                        varchar(255),
  license_plate                 varchar(255),
  count_delivery_note_geo       integer not null,
  count_delivery_note_no_geo    integer not null,
  status_valid                  integer not null,
  status_error                  integer not null,
  status_no_delivery_note       integer not null,
  status_bad_truck              integer not null,
  difference                    integer not null,
  created                       timestamptz not null,
  updated                       timestamptz not null,
  constraint pk_pdb_data_summary primary key (id)
);

# --- !Downs

drop table if exists pdb_data_summary cascade;