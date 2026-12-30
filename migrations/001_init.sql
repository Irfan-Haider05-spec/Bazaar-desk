create table shops (
  id serial primary key,
  name varchar(80) not null,
  city varchar(60) not null default 'Lahore',
  created_at timestamptz not null default now()
);

create table users (
  id serial primary key,
  shop_id integer references shops(id) on delete cascade,
  name varchar(80) not null,
  email varchar(160) not null,
  password_hash text not null,
  role varchar(20) not null default 'SELLER' check (role in ('SELLER', 'ADMIN')),
  phone varchar(30),
  created_at timestamptz not null default now()
);
create index users_shop_idx on users (shop_id);
create index users_email_idx on users (lower(email));

create table products (
  id serial primary key,
  shop_id integer not null references shops(id) on delete cascade,
  name varchar(120) not null,
  sku varchar(40) not null,
  description text not null default '',
  image_url text,
  price integer not null check (price >= 0),
  stock integer not null default 0,
  created_at timestamptz not null default now(),
  unique (shop_id, sku)
);

create table customers (
  id serial primary key,
  shop_id integer not null references shops(id) on delete cascade,
  name varchar(80) not null,
  phone varchar(30) not null,
  email varchar(160),
  city varchar(60),
  created_at timestamptz not null default now()
);
create index customers_shop_idx on customers (shop_id);

create table orders (
  id serial primary key,
  shop_id integer not null references shops(id) on delete cascade,
  customer_id integer not null references customers(id),
  status varchar(20) not null default 'PENDING' check (status in ('PENDING', 'PAID', 'SHIPPED', 'CANCELLED')),
  subtotal integer not null,
  discount integer not null default 0,
  total integer not null,
  coupon_code varchar(30),
  created_at timestamptz not null default now()
);
create index orders_customer_idx on orders (customer_id);

create table order_items (
  id serial primary key,
  order_id integer not null references orders(id) on delete cascade,
  product_id integer not null,
  quantity integer not null,
  unit_price integer not null
);
create index order_items_order_idx on order_items (order_id);
