# --- !Ups

create table pdb_trace_log (
  id                            uuid not null,
  fid                           varchar(255),
  action_id                     bigint not null,
  order_id                      uuid,
  charge_order_id               uuid,
  user_id                       uuid not null,
  timestamp                     float not null,
  created                       timestamptz not null,
  updated                       timestamptz not null,
  constraint pk_pdb_trace_log primary key (id)
);

# --- !Downs

drop table if exists pdb_trace_log cascade;