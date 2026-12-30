create table coupons (
  id serial primary key,
  shop_id integer not null references shops(id) on delete cascade,
  code varchar(30) not null,
  percent integer not null check (percent between 1 and 100),
  expires_on date,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (shop_id, code)
);
