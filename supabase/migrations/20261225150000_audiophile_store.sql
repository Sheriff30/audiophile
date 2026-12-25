-- Audiophile's shop, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists audiophile;
grant usage on schema audiophile to anon, authenticated, service_role;

create table audiophile.products (
  slug text primary key,
  category text not null check (category in ('headphones', 'speakers', 'earphones')),
  price integer not null check (price > 0)
);

insert into audiophile.products (slug, category, price) values
  ('xx99-mark-two-headphones', 'headphones', 2999),
  ('xx99-mark-one-headphones', 'headphones', 1750),
  ('xx59-headphones', 'headphones', 899),
  ('zx9-speaker', 'speakers', 4500),
  ('zx7-speaker', 'speakers', 3500),
  ('yx1-earphones', 'earphones', 599);

create table audiophile.orders (
  id uuid primary key,
  number bigint generated always as identity (start with 1001) unique,
  -- Null for a guest's order.
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254 and email like '%_@_%._%'),
  phone text not null check (char_length(phone) between 5 and 30),
  address text not null check (char_length(address) between 1 and 200),
  zip text not null check (char_length(zip) between 1 and 12),
  city text not null check (char_length(city) between 1 and 100),
  country text not null check (char_length(country) between 1 and 100),
  payment text not null check (payment in ('e-money', 'cash')),
  subtotal integer not null,
  shipping integer not null,
  vat integer not null,
  total integer not null,
  created_at timestamptz not null default now()
);
create index orders_user_id_created_at_idx on audiophile.orders (user_id, created_at desc);
create index orders_email_created_at_idx on audiophile.orders (lower(email), created_at);

create table audiophile.order_items (
  order_id uuid not null references audiophile.orders (id) on delete cascade,
  slug text not null references audiophile.products (slug),
  quantity integer not null check (quantity between 1 and 10),
  -- What one cost on the day.
  price integer not null,
  primary key (order_id, slug)
);
create index order_items_slug_idx on audiophile.order_items (slug);

alter table audiophile.products enable row level security;
alter table audiophile.orders enable row level security;
alter table audiophile.order_items enable row level security;

grant select on audiophile.products to anon, authenticated;
grant select on audiophile.orders, audiophile.order_items to authenticated;

create policy "Anyone can see what is sold" on audiophile.products for select to anon, authenticated using (true);
create policy "Buyers see their own orders" on audiophile.orders for select to authenticated using (user_id = (select auth.uid()));
create policy "Buyers see what they ordered" on audiophile.order_items for select to authenticated
  using (exists (select 1 from audiophile.orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- The only way to order. Prices, shipping and VAT come from here, never from the browser. No card or e-Money details are
-- taken: this shop is a demonstration. Sending the same id again answers with the order already stored.
create function audiophile.place_order(
  order_id uuid, name text, email text, phone text, address text, zip text, city text, country text, payment text, items jsonb
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  buyer uuid := auth.uid();
  goods integer;
  lines integer;
  placed audiophile.orders;
begin
  -- One at a time per id, so two copies of a request can't both store it.
  perform pg_advisory_xact_lock(hashtextextended(order_id::text, 0));
  select * into placed from audiophile.orders o where o.id = order_id;

  if placed.id is null then
    if jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) not between 1 and 20 then
      raise exception 'The cart is empty' using errcode = '22023';
    end if;
    if (select count(*) from audiophile.orders o where lower(o.email) = lower(trim(place_order.email)) and o.created_at > now() - interval '1 hour') >= 10 then
      raise exception 'Too many orders' using errcode = '54000';
    end if;

    select count(p.slug), sum(p.price * (i ->> 'quantity')::integer)
      into lines, goods
      from jsonb_array_elements(items) i left join audiophile.products p on p.slug = i ->> 'slug';
    if lines <> jsonb_array_length(items) then
      raise exception 'Unknown product' using errcode = '22023';
    end if;

    insert into audiophile.orders (id, user_id, name, email, phone, address, zip, city, country, payment, subtotal, shipping, vat, total)
    values (order_id, buyer, trim(place_order.name), trim(place_order.email), trim(place_order.phone), trim(place_order.address),
      trim(place_order.zip), trim(place_order.city), trim(place_order.country), place_order.payment, goods, 50, floor(goods * 0.2), goods + 50)
    returning * into placed;

    insert into audiophile.order_items (order_id, slug, quantity, price)
    select placed.id, p.slug, (i ->> 'quantity')::integer, p.price
      from jsonb_array_elements(items) i join audiophile.products p on p.slug = i ->> 'slug';
  elsif placed.user_id is distinct from buyer then
    raise exception 'Unknown order' using errcode = '42501';
  end if;

  return jsonb_build_object('id', placed.id, 'number', placed.number, 'created_at', placed.created_at,
    'subtotal', placed.subtotal, 'shipping', placed.shipping, 'vat', placed.vat, 'total', placed.total);
end;
$$;
revoke execute on function audiophile.place_order from public;
grant execute on function audiophile.place_order to anon, authenticated;
