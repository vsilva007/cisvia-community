# --- !Ups

create table pdb_bases (
  id                            uuid not null,
  fid                           varchar(255),
  name                          varchar(255),
  created                       timestamptz not null,
  updated                       timestamptz not null,
  constraint pk_pdb_bases primary key (id)
);

create table pdb_user_pdb_bases (
  pdb_user_id                   uuid not null,
  pdb_bases_id                  uuid not null,
  constraint pk_pdb_user_pdb_bases primary key (pdb_user_id,pdb_bases_id)
);

create table pdb_location_pdb_bases (
  pdb_location_id               uuid not null,
  pdb_bases_id                  uuid not null,
  constraint pk_pdb_location_pdb_bases primary key (pdb_location_id,pdb_bases_id)
);

alter table pdb_location_pdb_bases add constraint fk_pdb_location_pdb_bases_pdb_location foreign key (pdb_location_id) references pdb_location (id) on delete restrict on update restrict;
create index ix_pdb_location_pdb_bases_pdb_location on pdb_location_pdb_bases (pdb_location_id);

alter table pdb_location_pdb_bases add constraint fk_pdb_location_pdb_bases_pdb_bases foreign key (pdb_bases_id) references pdb_bases (id) on delete restrict on update restrict;
create index ix_pdb_location_pdb_bases_pdb_bases on pdb_location_pdb_bases (pdb_bases_id);

alter table pdb_user_pdb_bases add constraint fk_pdb_user_pdb_bases_pdb_user foreign key (pdb_user_id) references pdb_user (id) on delete restrict on update restrict;
create index ix_pdb_user_pdb_bases_pdb_user on pdb_user_pdb_bases (pdb_user_id);

alter table pdb_user_pdb_bases add constraint fk_pdb_user_pdb_bases_pdb_bases foreign key (pdb_bases_id) references pdb_bases (id) on delete restrict on update restrict;
create index ix_pdb_user_pdb_bases_pdb_bases on pdb_user_pdb_bases (pdb_bases_id);


# --- !Downs

alter table if exists pdb_location_pdb_bases drop constraint if exists fk_pdb_location_pdb_bases_pdb_location;
drop index if exists ix_pdb_location_pdb_bases_pdb_location;

alter table if exists pdb_location_pdb_bases drop constraint if exists fk_pdb_location_pdb_bases_pdb_bases;
drop index if exists ix_pdb_location_pdb_bases_pdb_bases;

alter table if exists pdb_user_pdb_bases drop constraint if exists fk_pdb_user_pdb_bases_pdb_user;
drop index if exists ix_pdb_user_pdb_bases_pdb_user;

alter table if exists pdb_user_pdb_bases drop constraint if exists fk_pdb_user_pdb_bases_pdb_bases;
drop index if exists ix_pdb_user_pdb_bases_pdb_bases;

drop table if exists pdb_bases cascade;

drop table if exists pdb_location_pdb_bases cascade;

drop table if exists pdb_user_pdb_bases cascade;