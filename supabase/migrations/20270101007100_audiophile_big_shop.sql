-- The big shop: colours and stock, reviews and questions, coupons, points, saved carts and addresses, orders that can be
-- followed, cancelled and sent back, and the back office. Everything the first shop had keeps working as it was.
alter table audiophile.products drop constraint products_category_check;
alter table audiophile.products
  add constraint products_category_check check (category in ('headphones', 'speakers', 'earphones', 'turntables', 'electronics', 'accessories')),
  add column was integer check (was > price),
  -- How it sells, for the "most popular" order. Never shown as a number.
  add column rank integer not null default 0,
  add column stars_sum integer not null default 0,
  add column stars_count integer not null default 0;

insert into audiophile.products (slug, category, price, was, rank) values
  ('xx99-mark-two-headphones', 'headphones', 2999, null, 421),
  ('xx99-mark-one-headphones', 'headphones', 1750, null, 530),
  ('xx59-headphones', 'headphones', 899, null, 777),
  ('zx9-speaker', 'speakers', 4500, null, 96),
  ('zx7-speaker', 'speakers', 3500, null, 143),
  ('yx1-earphones', 'earphones', 599, null, 688),
  ('xx80-open-headphones', 'headphones', 1290, null, 214),
  ('xx40-headphones', 'headphones', 349, 429, 1186),
  ('xx21-headphones', 'headphones', 129, null, 2043),
  ('yx3-earbuds', 'earphones', 189, 219, 3120),
  ('yx5-monitors', 'earphones', 749, null, 167),
  ('zx2-portable-speaker', 'speakers', 159, null, 2688),
  ('zx4-smart-speaker', 'speakers', 279, null, 1422),
  ('zx5-bookshelf-speakers', 'speakers', 1180, null, 398),
  ('zx12-floor-speakers', 'speakers', 5200, 5900, 61),
  ('zx15-subwoofer', 'speakers', 890, null, 233),
  ('zx20-soundbar', 'speakers', 699, 799, 742),
  ('tt1-turntable', 'turntables', 649, null, 511),
  ('tt5-turntable', 'turntables', 2950, null, 48),
  ('ax1-amplifier', 'electronics', 1450, null, 327),
  ('ax9-valve-amplifier', 'electronics', 3400, null, 39),
  ('dx1-dac', 'electronics', 420, null, 604),
  ('sx1-streamer', 'electronics', 880, null, 281),
  ('headphone-stand', 'accessories', 89, null, 934),
  ('woven-cable', 'accessories', 59, null, 1207),
  ('record-brush', 'accessories', 45, null, 866),
  ('travel-case', 'accessories', 49, 59, 1510)
on conflict (slug) do update set was = excluded.was, rank = excluded.rank;

create table audiophile.variants (
  slug text not null references audiophile.products (slug) on delete cascade,
  colour text not null check (colour ~ '^[a-z]{2,20}$'),
  stock integer not null check (stock between 0 and 9999),
  -- What the shelf is filled back to each night: a demonstration would otherwise sell out for good.
  usual integer not null,
  position smallint not null,
  touched_at timestamptz not null default now(),
  primary key (slug, colour)
);
insert into audiophile.variants (slug, colour, stock, usual, position) values
  ('xx99-mark-two-headphones', 'black', 12, 12, 0),
  ('xx99-mark-one-headphones', 'black', 9, 9, 0),
  ('xx59-headphones', 'silver', 23, 23, 0),
  ('zx9-speaker', 'black', 6, 6, 0),
  ('zx7-speaker', 'black', 8, 8, 0),
  ('yx1-earphones', 'black', 34, 34, 0),
  ('xx80-open-headphones', 'walnut', 9, 9, 0),
  ('xx80-open-headphones', 'black', 14, 14, 1),
  ('xx40-headphones', 'black', 46, 46, 0),
  ('xx40-headphones', 'white', 21, 21, 1),
  ('xx40-headphones', 'clay', 3, 3, 2),
  ('xx21-headphones', 'navy', 64, 64, 0),
  ('xx21-headphones', 'sand', 38, 38, 1),
  ('xx21-headphones', 'black', 0, 0, 2),
  ('yx3-earbuds', 'white', 88, 88, 0),
  ('yx3-earbuds', 'black', 52, 52, 1),
  ('yx3-earbuds', 'clay', 17, 17, 2),
  ('yx5-monitors', 'red', 12, 12, 0),
  ('yx5-monitors', 'silver', 6, 6, 1),
  ('yx5-monitors', 'black', 2, 2, 2),
  ('zx2-portable-speaker', 'clay', 41, 41, 0),
  ('zx2-portable-speaker', 'sage', 33, 33, 1),
  ('zx2-portable-speaker', 'black', 57, 57, 2),
  ('zx4-smart-speaker', 'graphite', 29, 29, 0),
  ('zx4-smart-speaker', 'sand', 34, 34, 1),
  ('zx4-smart-speaker', 'sage', 0, 0, 2),
  ('zx5-bookshelf-speakers', 'walnut', 16, 16, 0),
  ('zx5-bookshelf-speakers', 'white', 11, 11, 1),
  ('zx5-bookshelf-speakers', 'black', 8, 8, 2),
  ('zx12-floor-speakers', 'walnut', 3, 3, 0),
  ('zx12-floor-speakers', 'black', 4, 4, 1),
  ('zx12-floor-speakers', 'white', 1, 1, 2),
  ('zx15-subwoofer', 'black', 13, 13, 0),
  ('zx15-subwoofer', 'white', 7, 7, 1),
  ('zx15-subwoofer', 'walnut', 5, 5, 2),
  ('zx20-soundbar', 'black', 24, 24, 0),
  ('zx20-soundbar', 'white', 19, 19, 1),
  ('tt1-turntable', 'walnut', 18, 18, 0),
  ('tt1-turntable', 'black', 12, 12, 1),
  ('tt1-turntable', 'white', 9, 9, 2),
  ('tt5-turntable', 'silver', 4, 4, 0),
  ('tt5-turntable', 'black', 2, 2, 1),
  ('ax1-amplifier', 'silver', 15, 15, 0),
  ('ax1-amplifier', 'black', 11, 11, 1),
  ('ax9-valve-amplifier', 'walnut', 5, 5, 0),
  ('ax9-valve-amplifier', 'black', 3, 3, 1),
  ('dx1-dac', 'black', 27, 27, 0),
  ('dx1-dac', 'silver', 22, 22, 1),
  ('sx1-streamer', 'silver', 14, 14, 0),
  ('sx1-streamer', 'black', 17, 17, 1),
  ('headphone-stand', 'walnut', 42, 42, 0),
  ('headphone-stand', 'black', 36, 36, 1),
  ('headphone-stand', 'white', 28, 28, 2),
  ('woven-cable', 'clay', 70, 70, 0),
  ('woven-cable', 'black', 95, 95, 1),
  ('woven-cable', 'sand', 44, 44, 2),
  ('record-brush', 'walnut', 58, 58, 0),
  ('record-brush', 'oak', 31, 31, 1),
  ('travel-case', 'graphite', 81, 81, 0),
  ('travel-case', 'sand', 37, 37, 1),
  ('travel-case', 'navy', 26, 26, 2);

-- ---------------------------------------------------------------- orders: colours, delivery, discounts, and where they are

alter table audiophile.orders
  add column state text not null default 'placed' check (state in ('placed', 'packed', 'shipped', 'delivered', 'cancelled')),
  add column method text not null default 'standard' check (method in ('standard', 'express', 'collect')),
  add column coupon text,
  add column discount integer not null default 0 check (discount >= 0),
  add column points_used integer not null default 0 check (points_used >= 0),
  add column points_worth integer not null default 0 check (points_worth >= 0),
  add column wrap integer not null default 0 check (wrap >= 0),
  add column note text check (char_length(note) <= 200);

alter table audiophile.order_items add column colour text not null default '';
alter table audiophile.order_items drop constraint order_items_pkey;
alter table audiophile.order_items add primary key (order_id, slug, colour);

create table audiophile.order_steps (
  order_id uuid not null references audiophile.orders (id) on delete cascade,
  state text not null,
  at timestamptz not null default now(),
  primary key (order_id, state)
);
insert into audiophile.order_steps (order_id, state, at) select id, 'placed', created_at from audiophile.orders;

create function audiophile.keep_steps() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.state <> old.state then
    insert into audiophile.order_steps (order_id, state) values (new.id, new.state) on conflict (order_id, state) do update set at = now();
  end if;
  return null;
end $$;
create trigger keep_steps after insert or update of state on audiophile.orders for each row execute function audiophile.keep_steps();

create table audiophile.returns (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references audiophile.orders (id) on delete cascade,
  slug text not null,
  colour text not null,
  quantity integer not null check (quantity between 1 and 10),
  reason text not null check (reason in ('sound', 'fit', 'faulty', 'wrong', 'other')),
  note text check (char_length(note) <= 500),
  state text not null default 'asked' check (state in ('asked', 'approved', 'refused', 'refunded')),
  created_at timestamptz not null default now(),
  unique (order_id, slug, colour),
  foreign key (order_id, slug, colour) references audiophile.order_items (order_id, slug, colour) on delete cascade
);

-- ---------------------------------------------------------------- the buyer's own things

create table audiophile.saved (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  slug text not null references audiophile.products (slug) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, slug)
);
create index saved_slug_idx on audiophile.saved (slug);

create table audiophile.alerts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  slug text not null,
  colour text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, slug, colour),
  foreign key (slug, colour) references audiophile.variants (slug, colour) on delete cascade
);
create index alerts_variant_idx on audiophile.alerts (slug, colour);

create table audiophile.carts (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  lines jsonb not null check (jsonb_typeof(lines) = 'array' and pg_column_size(lines) < 8000),
  updated_at timestamptz not null default now()
);

create table audiophile.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 40),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 5 and 30),
  address text not null check (char_length(address) between 1 and 200),
  zip text not null check (char_length(zip) between 1 and 12),
  city text not null check (char_length(city) between 1 and 100),
  country text not null check (char_length(country) between 1 and 100),
  created_at timestamptz not null default now()
);
create index addresses_user_id_idx on audiophile.addresses (user_id, created_at);
create function audiophile.few_addresses() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from audiophile.addresses a where a.user_id = new.user_id) >= 10 then
    raise exception 'Too many addresses' using errcode = '54000';
  end if;
  return new;
end $$;
create trigger few_addresses before insert on audiophile.addresses for each row execute function audiophile.few_addresses();

-- One point for each dollar of goods; a hundred are worth two dollars.
create table audiophile.points (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  order_id uuid references audiophile.orders (id) on delete set null,
  amount integer not null check (amount <> 0),
  why text not null check (why in ('order', 'spent', 'cancelled', 'review', 'gift')),
  created_at timestamptz not null default now()
);
create index points_user_id_idx on audiophile.points (user_id, created_at desc);
create index points_order_id_idx on audiophile.points (order_id);

-- ---------------------------------------------------------------- reviews, questions, coupons

create table audiophile.reviews (
  id uuid primary key default gen_random_uuid(),
  slug text not null references audiophile.products (slug) on delete cascade,
  user_id uuid references auth.users (id) on delete cascade,
  author text not null check (char_length(author) between 1 and 60),
  stars smallint not null check (stars between 1 and 5),
  title text not null check (char_length(title) between 1 and 80),
  body text not null check (char_length(body) between 1 and 1500),
  lang text not null check (lang in ('en', 'ar')),
  -- The buyer has an order with it.
  is_verified boolean not null default false,
  -- Written for the demonstration, and said to be so wherever it is shown.
  is_sample boolean not null default false,
  state text not null default 'waiting' check (state in ('waiting', 'shown', 'hidden')),
  helpful integer not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, slug)
);
create index reviews_slug_idx on audiophile.reviews (slug, state, created_at desc);

create table audiophile.review_votes (
  review_id uuid not null references audiophile.reviews (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary key (review_id, user_id)
);
create index review_votes_user_id_idx on audiophile.review_votes (user_id);

create function audiophile.keep_stars() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op <> 'INSERT' and old.state = 'shown' then
    update audiophile.products set stars_sum = stars_sum - old.stars, stars_count = stars_count - 1 where slug = old.slug;
  end if;
  if tg_op <> 'DELETE' and new.state = 'shown' then
    update audiophile.products set stars_sum = stars_sum + new.stars, stars_count = stars_count + 1 where slug = new.slug;
  end if;
  return null;
end $$;
create trigger keep_stars after insert or delete or update of stars, state on audiophile.reviews for each row execute function audiophile.keep_stars();

create function audiophile.keep_helpful() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update audiophile.reviews set helpful = helpful + 1 where id = new.review_id;
  else
    update audiophile.reviews set helpful = helpful - 1 where id = old.review_id;
  end if;
  return null;
end $$;
create trigger keep_helpful after insert or delete on audiophile.review_votes for each row execute function audiophile.keep_helpful();

create table audiophile.questions (
  id uuid primary key default gen_random_uuid(),
  slug text not null references audiophile.products (slug) on delete cascade,
  user_id uuid references auth.users (id) on delete cascade,
  author text not null check (char_length(author) between 1 and 60),
  body text not null check (char_length(body) between 3 and 500),
  lang text not null check (lang in ('en', 'ar')),
  answer text check (char_length(answer) between 1 and 1000),
  is_sample boolean not null default false,
  answered_at timestamptz,
  created_at timestamptz not null default now()
);
create index questions_slug_idx on audiophile.questions (slug, created_at desc);
create index questions_user_id_idx on audiophile.questions (user_id);

create table audiophile.coupons (
  code text primary key check (code ~ '^[A-Z0-9]{3,20}$'),
  kind text not null check (kind in ('percent', 'amount', 'delivery')),
  value integer not null default 0 check (value >= 0 and (kind <> 'percent' or value between 1 and 90)),
  minimum integer not null default 0 check (minimum >= 0),
  category text,
  uses integer not null default 0,
  most integer check (most > 0),
  ends_at timestamptz,
  is_on boolean not null default true,
  created_at timestamptz not null default now()
);
insert into audiophile.coupons (code, kind, value, minimum, category) values
  ('WELCOME10', 'percent', 10, 0, null),
  ('VINYL15', 'percent', 15, 500, 'turntables'),
  ('FIFTY', 'amount', 50, 400, null),
  ('SHIPFREE', 'delivery', 0, 200, null);

-- Who works here. Filled by hand, from the dashboard: nothing in the app can add to it.
create table audiophile.staff (user_id uuid primary key references auth.users (id) on delete cascade);
create function audiophile.is_staff() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from audiophile.staff s where s.user_id = auth.uid())
$$;

-- ---------------------------------------------------------------- who sees what

do $$
declare t text;
begin
  foreach t in array array['variants', 'order_steps', 'returns', 'saved', 'alerts', 'carts', 'addresses', 'points', 'reviews', 'review_votes', 'questions', 'coupons', 'staff'] loop
    execute format('alter table audiophile.%I enable row level security', t);
  end loop;
end $$;

grant select on audiophile.variants, audiophile.reviews, audiophile.questions to anon, authenticated;
grant select on audiophile.order_steps, audiophile.returns, audiophile.points, audiophile.coupons to authenticated;
grant select, insert, delete on audiophile.saved, audiophile.alerts, audiophile.review_votes to authenticated;
grant select, insert, update, delete on audiophile.carts, audiophile.addresses to authenticated;

create policy "Anyone sees the colours" on audiophile.variants for select to anon, authenticated using (true);
create policy "Anyone reads shown reviews" on audiophile.reviews for select to anon, authenticated
  using (state = 'shown' or user_id = (select auth.uid()) or (select audiophile.is_staff()));
create policy "Anyone reads questions" on audiophile.questions for select to anon, authenticated
  using (answer is not null or user_id = (select auth.uid()) or (select audiophile.is_staff()));

create policy "Own saved" on audiophile.saved for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Own alerts" on audiophile.alerts for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Own cart" on audiophile.carts for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Own addresses" on audiophile.addresses for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Own votes" on audiophile.review_votes for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Own points" on audiophile.points for select to authenticated using (user_id = (select auth.uid()));
create policy "Staff see coupons" on audiophile.coupons for select to authenticated using ((select audiophile.is_staff()));

drop policy "Buyers see their own orders" on audiophile.orders;
create policy "Buyers see their own orders, staff see all" on audiophile.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select audiophile.is_staff()));
drop policy "Buyers see what they ordered" on audiophile.order_items;
create policy "Items follow their order" on audiophile.order_items for select to authenticated
  using (exists (select 1 from audiophile.orders o where o.id = order_id));
create policy "Steps follow their order" on audiophile.order_steps for select to authenticated
  using (exists (select 1 from audiophile.orders o where o.id = order_id));
create policy "Returns follow their order" on audiophile.returns for select to authenticated
  using (exists (select 1 from audiophile.orders o where o.id = order_id));

-- ---------------------------------------------------------------- the shelf

-- Everything that changes about the products, in one answer. The first look each day fills up what visitors have bought.
create function audiophile.shelf() returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  update audiophile.variants set stock = usual, touched_at = now() where stock <> usual and touched_at < now() - interval '1 day';
  return (
    select jsonb_object_agg(p.slug, jsonb_build_object(
      'price', p.price, 'was', p.was, 'rank', p.rank, 'stars', p.stars_sum, 'reviews', p.stars_count,
      'stock', (select jsonb_object_agg(v.colour, v.stock) from audiophile.variants v where v.slug = p.slug)))
    from audiophile.products p);
end $$;

-- Everyone looking at a product sees its count go down as someone else buys. The channel is open to all, so what it says is
-- only "look again": the numbers themselves are always asked of the shelf.
create function audiophile.ring_stock() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send('{}', 'stock', 'audiophile:shelf', false);
  return null;
end $$;
create trigger ring_stock after update of stock on audiophile.variants for each row when (new.stock <> old.stock) execute function audiophile.ring_stock();

-- ---------------------------------------------------------------- buying

create function audiophile.find_coupon(p_code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('code', c.code, 'kind', c.kind, 'value', c.value, 'minimum', c.minimum, 'category', c.category)
  from audiophile.coupons c
  where c.code = upper(trim(p_code)) and c.is_on and (c.ends_at is null or c.ends_at > now()) and (c.most is null or c.uses < c.most)
$$;

create function audiophile.order_json(o audiophile.orders) returns jsonb language sql stable security definer set search_path = '' as $$
  select to_jsonb(o) - 'user_id'
    || jsonb_build_object(
      'order_items', (select jsonb_agg(jsonb_build_object('slug', i.slug, 'colour', i.colour, 'quantity', i.quantity, 'price', i.price) order by i.price desc) from audiophile.order_items i where i.order_id = o.id),
      'order_steps', (select jsonb_agg(jsonb_build_object('state', s.state, 'at', s.at) order by s.at) from audiophile.order_steps s where s.order_id = o.id),
      'returns', (select coalesce(jsonb_agg(jsonb_build_object('slug', r.slug, 'colour', r.colour, 'quantity', r.quantity, 'reason', r.reason, 'state', r.state)), '[]') from audiophile.returns r where r.order_id = o.id))
$$;

-- The way to buy in the big shop. The browser says what and how many; every price, discount and delivery charge comes from
-- here. `expected` is the total the buyer was shown: if it isn't this one, nothing is bought and they are shown the new one.
create function audiophile.checkout(details jsonb, items jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := (details ->> 'id')::uuid;
  v_buyer uuid := auth.uid();
  v_email text := trim(details ->> 'email');
  v_method text := coalesce(details ->> 'method', 'standard');
  v_points integer := coalesce((details ->> 'points')::integer, 0);
  v_wrap integer := case when (details ->> 'wrap')::boolean then 5 else 0 end;
  v_shipping integer := case coalesce(details ->> 'method', 'standard') when 'express' then 95 when 'collect' then 0 else 50 end;
  v_coupon jsonb;
  v_goods integer;
  v_meant integer;
  v_discount integer := 0;
  v_worth integer;
  v_known integer;
  v_line record;
  v_order audiophile.orders;
begin
  if v_id is null then raise exception 'No id' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(v_id::text, 0));
  select * into v_order from audiophile.orders o where o.id = v_id;
  if v_order.id is not null then
    if v_order.user_id is distinct from v_buyer then raise exception 'Unknown order' using errcode = '42501'; end if;
    return audiophile.order_json(v_order);
  end if;

  if jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) not between 1 and 40 then
    raise exception 'The cart is empty' using errcode = '22023';
  end if;
  if (select count(*) from audiophile.orders o where lower(o.email) = lower(v_email) and o.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Too many orders' using errcode = '54000';
  end if;

  create temporary table if not exists pg_temp.basket (slug text, colour text, quantity integer, price integer, category text) on commit drop;
  truncate pg_temp.basket;
  insert into pg_temp.basket
    select i.slug, i.colour, sum(i.quantity), min(p.price), min(p.category)
    from jsonb_to_recordset(items) as i(slug text, colour text, quantity integer)
    join audiophile.variants v on v.slug = i.slug and v.colour = i.colour
    join audiophile.products p on p.slug = i.slug
    where i.quantity between 1 and 10
    group by 1, 2;
  select count(*) into v_known from pg_temp.basket;
  if v_known <> jsonb_array_length(items) then raise exception 'Unknown product' using errcode = '22023'; end if;
  select sum(price * quantity) into v_goods from pg_temp.basket;

  if nullif(trim(details ->> 'coupon'), '') is not null then
    v_coupon := audiophile.find_coupon(details ->> 'coupon');
    if v_coupon is null then raise exception 'That coupon has ended' using errcode = 'P0001', detail = 'coupon'; end if;
    select coalesce(sum(price * quantity), 0) into v_meant from pg_temp.basket where v_coupon ->> 'category' is null or category = v_coupon ->> 'category';
    if v_meant = 0 or v_meant < (v_coupon ->> 'minimum')::integer then raise exception 'The coupon does not fit this cart' using errcode = 'P0001', detail = 'coupon'; end if;
    case v_coupon ->> 'kind'
      when 'percent' then v_discount := floor(v_meant * (v_coupon ->> 'value')::integer / 100.0);
      when 'amount' then v_discount := least((v_coupon ->> 'value')::integer, v_meant);
      else v_shipping := 0;
    end case;
  end if;

  if v_points <> 0 then
    if v_buyer is null or v_points < 0 or v_points % 100 <> 0 then raise exception 'Unknown points' using errcode = '22023'; end if;
    -- One order at a time per buyer, so the same points can't be spent twice.
    perform pg_advisory_xact_lock(hashtextextended('points' || v_buyer::text, 0));
    if v_points > (select coalesce(sum(amount), 0) from audiophile.points where user_id = v_buyer) then
      raise exception 'Not enough points' using errcode = 'P0001', detail = 'points';
    end if;
  end if;
  v_worth := v_points / 50;
  if v_worth > v_goods - v_discount then raise exception 'Too many points' using errcode = 'P0001', detail = 'points'; end if;

  if (details ->> 'expected')::integer is distinct from v_goods - v_discount - v_worth + v_shipping + v_wrap then
    raise exception 'The price has changed' using errcode = 'P0001', detail = 'price';
  end if;

  -- Always in the same order, so two carts can't wait for each other.
  for v_line in select * from pg_temp.basket order by slug, colour loop
    update audiophile.variants set stock = stock - v_line.quantity, touched_at = now()
      where slug = v_line.slug and colour = v_line.colour and stock >= v_line.quantity;
    if not found then raise exception 'Out of stock' using errcode = 'P0001', detail = 'stock', hint = v_line.slug || '/' || v_line.colour; end if;
  end loop;

  insert into audiophile.orders (id, user_id, name, email, phone, address, zip, city, country, payment, subtotal, shipping, vat, total,
    method, coupon, discount, points_used, points_worth, wrap, note)
  values (v_id, v_buyer, trim(details ->> 'name'), v_email, trim(details ->> 'phone'), trim(details ->> 'address'), trim(details ->> 'zip'),
    trim(details ->> 'city'), trim(details ->> 'country'), details ->> 'payment', v_goods, v_shipping, floor((v_goods - v_discount - v_worth) * 0.2),
    v_goods - v_discount - v_worth + v_shipping + v_wrap, v_method, v_coupon ->> 'code', v_discount, v_points, v_worth, v_wrap,
    case when v_wrap > 0 then nullif(trim(details ->> 'note'), '') end)
  returning * into v_order;
  insert into audiophile.order_items (order_id, slug, colour, quantity, price) select v_id, slug, colour, quantity, price from pg_temp.basket;

  if v_coupon is not null then update audiophile.coupons set uses = uses + 1 where code = v_coupon ->> 'code'; end if;
  if v_buyer is not null then
    if v_points > 0 then insert into audiophile.points (user_id, order_id, amount, why) values (v_buyer, v_id, -v_points, 'spent'); end if;
    if v_goods - v_discount - v_worth > 0 then
      insert into audiophile.points (user_id, order_id, amount, why) values (v_buyer, v_id, v_goods - v_discount - v_worth, 'order');
    end if;
  end if;
  return audiophile.order_json(v_order);
end $$;

-- An order's number and the e-mail it was placed with open it, for someone who bought without an account.
create function audiophile.track_order(p_number bigint, p_email text) returns jsonb language sql stable security definer set search_path = '' as $$
  select audiophile.order_json(o) from audiophile.orders o where o.number = p_number and lower(o.email) = lower(trim(p_email))
$$;

create function audiophile.own_order(p_id uuid, p_email text) returns audiophile.orders language plpgsql security definer set search_path = '' as $$
declare v audiophile.orders;
begin
  select * into v from audiophile.orders o where o.id = p_id and (o.user_id = auth.uid() or lower(o.email) = lower(trim(p_email))) for update;
  if v.id is null then raise exception 'Unknown order' using errcode = '42501'; end if;
  return v;
end $$;

create function audiophile.undo_order(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  update audiophile.orders set state = 'cancelled' where id = p_id;
  update audiophile.variants v set stock = least(v.stock + i.quantity, 9999), touched_at = now()
    from audiophile.order_items i where i.order_id = p_id and i.slug = v.slug and i.colour = v.colour;
  insert into audiophile.points (user_id, order_id, amount, why)
    select p.user_id, p_id, -sum(p.amount), 'cancelled' from audiophile.points p where p.order_id = p_id group by p.user_id having sum(p.amount) <> 0;
end $$;

create function audiophile.cancel_order(p_id uuid, p_email text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v audiophile.orders := audiophile.own_order(p_id, p_email);
begin
  if v.state <> 'placed' then raise exception 'It has been packed' using errcode = 'P0001', detail = 'state'; end if;
  perform audiophile.undo_order(p_id);
  return (select audiophile.order_json(o) from audiophile.orders o where o.id = p_id);
end $$;

create function audiophile.ask_return(p_id uuid, p_email text, p_slug text, p_colour text, p_quantity integer, p_reason text, p_note text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v audiophile.orders := audiophile.own_order(p_id, p_email);
begin
  if v.state <> 'delivered' then raise exception 'It has not arrived' using errcode = 'P0001', detail = 'state'; end if;
  if not exists (select 1 from audiophile.order_items i where i.order_id = p_id and i.slug = p_slug and i.colour = p_colour and i.quantity >= p_quantity) then
    raise exception 'Not in this order' using errcode = '22023';
  end if;
  insert into audiophile.returns (order_id, slug, colour, quantity, reason, note) values (p_id, p_slug, p_colour, p_quantity, p_reason, nullif(trim(p_note), ''));
  return audiophile.order_json(v);
end $$;

-- ---------------------------------------------------------------- saying something

create function audiophile.my_name() returns text language sql stable security definer set search_path = '' as $$
  select left(coalesce(nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''), split_part(u.email, '@', 1)), 60)
  from auth.users u where u.id = auth.uid()
$$;

-- One review each. A buyer's is shown at once; anyone else's waits for the shop to read it.
create function audiophile.write_review(p_slug text, p_stars integer, p_title text, p_body text, p_lang text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_bought boolean;
  v_state text;
begin
  if v_user is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  v_bought := exists (select 1 from audiophile.order_items i join audiophile.orders o on o.id = i.order_id where o.user_id = v_user and i.slug = p_slug and o.state <> 'cancelled');
  v_state := case when v_bought then 'shown' else 'waiting' end;
  insert into audiophile.reviews as r (slug, user_id, author, stars, title, body, lang, is_verified, state)
    values (p_slug, v_user, audiophile.my_name(), p_stars, trim(p_title), trim(p_body), p_lang, v_bought, v_state)
    on conflict (user_id, slug) do update set stars = excluded.stars, title = excluded.title, body = excluded.body, lang = excluded.lang,
      is_verified = excluded.is_verified, created_at = now(), state = case when r.state = 'hidden' then 'hidden' else excluded.state end;
  return v_state;
end $$;

create function audiophile.ask_question(p_slug text, p_body text, p_lang text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if (select count(*) from audiophile.questions q where q.user_id = auth.uid() and q.created_at > now() - interval '1 day') >= 10 then
    raise exception 'Too many questions' using errcode = '54000';
  end if;
  insert into audiophile.questions (slug, user_id, author, body, lang) values (p_slug, auth.uid(), audiophile.my_name(), trim(p_body), p_lang);
end $$;

-- ---------------------------------------------------------------- the back office

create function audiophile.staff_only() returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not audiophile.is_staff() then raise exception 'Staff only' using errcode = '42501'; end if;
end $$;

create function audiophile.office_order(p_id uuid, p_state text) returns void language plpgsql security definer set search_path = '' as $$
declare v_from text;
begin
  perform audiophile.staff_only();
  select state into v_from from audiophile.orders where id = p_id for update;
  if v_from is null or v_from in ('delivered', 'cancelled') then raise exception 'It is finished' using errcode = 'P0001', detail = 'state'; end if;
  if p_state = 'cancelled' then perform audiophile.undo_order(p_id);
  else update audiophile.orders set state = p_state where id = p_id;
  end if;
end $$;

create function audiophile.office_stock(p_slug text, p_colour text, p_stock integer) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform audiophile.staff_only();
  update audiophile.variants set stock = p_stock, usual = p_stock, touched_at = now() where slug = p_slug and colour = p_colour;
end $$;

create function audiophile.office_price(p_slug text, p_price integer, p_was integer) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform audiophile.staff_only();
  update audiophile.products set price = p_price, was = p_was where slug = p_slug;
end $$;

create function audiophile.office_review(p_id uuid, p_state text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform audiophile.staff_only();
  update audiophile.reviews set state = p_state where id = p_id;
end $$;

create function audiophile.office_answer(p_id uuid, p_answer text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform audiophile.staff_only();
  update audiophile.questions set answer = nullif(trim(p_answer), ''), answered_at = now() where id = p_id;
end $$;

create function audiophile.office_return(p_id uuid, p_state text) returns void language plpgsql security definer set search_path = '' as $$
declare v audiophile.returns;
begin
  perform audiophile.staff_only();
  select * into v from audiophile.returns where id = p_id for update;
  if v.state in ('refunded', 'refused') then raise exception 'It is finished' using errcode = 'P0001', detail = 'state'; end if;
  update audiophile.returns set state = p_state where id = p_id;
  if p_state = 'refunded' then
    update audiophile.variants set stock = least(stock + v.quantity, 9999), touched_at = now() where slug = v.slug and colour = v.colour;
  end if;
end $$;

create function audiophile.office_coupon(p_code text, p_kind text, p_value integer, p_minimum integer, p_category text, p_is_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform audiophile.staff_only();
  insert into audiophile.coupons (code, kind, value, minimum, category, is_on) values (upper(trim(p_code)), p_kind, p_value, p_minimum, p_category, p_is_on)
    on conflict (code) do update set kind = excluded.kind, value = excluded.value, minimum = excluded.minimum, category = excluded.category, is_on = excluded.is_on;
end $$;

-- Functions answer to no one until told otherwise.
revoke execute on all functions in schema audiophile from public, anon, authenticated;
grant execute on function audiophile.place_order, audiophile.shelf, audiophile.find_coupon, audiophile.checkout, audiophile.track_order,
  audiophile.cancel_order, audiophile.ask_return, audiophile.is_staff to anon, authenticated;
grant execute on function audiophile.write_review, audiophile.ask_question, audiophile.office_order, audiophile.office_stock, audiophile.office_price,
  audiophile.office_review, audiophile.office_answer, audiophile.office_return, audiophile.office_coupon to authenticated;

insert into audiophile.reviews (slug, author, stars, title, body, lang, is_sample, state, created_at) values
  ('xx80-open-headphones', 'Karim N.', 5, 'Another room', 'I kept taking them off to check the speakers were off. Voices are simply in front of you.', 'en', true, 'shown', now() - interval '9 days'),
  ('xx80-open-headphones', 'Tomas V.', 4, 'Not for the office', 'Everyone near me could sing along by Friday. At home, after ten, nothing beats them.', 'en', true, 'shown', now() - interval '62 days'),
  ('xx80-open-headphones', 'حسام ف.', 5, 'الصوت في الأوضة مش في ودني', 'أول مرة أسمع الكمنجات كل واحدة في مكانها. محتاجة أمبليفاير، من غيره صوتها واطي.', 'ar', true, 'shown', now() - interval '115 days'),
  ('xx40-headphones', 'Daniel O.', 5, 'Made my commute shorter', 'The train is still there, I just can’t hear it. Charged them twice this month.', 'en', true, 'shown', now() - interval '46 days'),
  ('xx40-headphones', 'Marek S.', 4, 'Great, slightly tight', 'The first week they press a little. After that I forget them. Bass is a touch more than I need.', 'en', true, 'shown', now() - interval '99 days'),
  ('xx40-headphones', 'عمر ج.', 5, 'الميكروفون أنقذني', 'بعمل مكالمات من الشارع ومحدش بيسألني إنت فين. والبطارية مش بتخلص.', 'ar', true, 'shown', now() - interval '152 days'),
  ('xx40-headphones', 'Peter H.', 3, 'Good, not magic', 'Voices still come through the noise cancelling. Everything else is what I hoped.', 'en', true, 'shown', now() - interval '205 days'),
  ('xx21-headphones', 'Samir K.', 5, 'Survived two sons', 'Dropped, sat on, left in a garden. Still fine. I bought a second pair.', 'en', true, 'shown', now() - interval '83 days'),
  ('xx21-headphones', 'محمود ر.', 4, 'كويسة على سعرها', 'بتتطبق في الجيب وصوتها حلو. في الهوا بتتحرك شوية.', 'ar', true, 'shown', now() - interval '136 days'),
  ('xx21-headphones', 'Luca B.', 4, 'The right size', 'They fold small enough that I actually take them.', 'en', true, 'shown', now() - interval '189 days'),
  ('yx3-earbuds', 'Adam W.', 5, 'They stay', 'Ran a half marathon in the rain and touched them once.', 'en', true, 'shown', now() - interval '120 days'),
  ('yx3-earbuds', 'كريم س.', 5, 'أصغر من ما توقعت', 'المقاس الصغير جه على ودني بالظبط. والعلبة بتقعد أسبوع.', 'ar', true, 'shown', now() - interval '173 days'),
  ('yx3-earbuds', 'Jon E.', 3, 'Case scratches', 'Sound is lovely. The case looked a year old after a week in my pocket with keys.', 'en', true, 'shown', now() - interval '226 days'),
  ('yx5-monitors', 'Tarek A.', 5, 'For the drummer in the family', 'Twenty-six decibels of quiet before the noise cancelling anyone else needs a battery for.', 'en', true, 'shown', now() - interval '157 days'),
  ('yx5-monitors', 'Hugo M.', 4, 'Honest to a fault', 'Bad recordings sound like bad recordings. That is not the monitors’ fault.', 'en', true, 'shown', now() - interval '210 days'),
  ('zx2-portable-speaker', 'Ziad M.', 5, 'It did fall in', 'It floated. It kept playing. My brother did neither.', 'en', true, 'shown', now() - interval '194 days'),
  ('zx2-portable-speaker', 'يوسف ه.', 4, 'رفيق الساحل', 'صوته عالي وواضح في الهوا الطلق. اتنين منه مع بعض حاجة تانية خالص.', 'ar', true, 'shown', now() - interval '247 days'),
  ('zx2-portable-speaker', 'Oscar L.', 4, 'Two evenings', 'Claimed twenty hours, gave me nineteen. I can live with that.', 'en', true, 'shown', now() - interval '300 days'),
  ('zx4-smart-speaker', 'Nabil F.', 4, 'Learned my kitchen', 'I moved it from the shelf to the corner and it stopped booming after one song.', 'en', true, 'shown', now() - interval '231 days'),
  ('zx4-smart-speaker', 'Erik J.', 5, 'The switch is real', 'I took it apart to check. The microphone switch does cut the wire.', 'en', true, 'shown', now() - interval '284 days'),
  ('zx5-bookshelf-speakers', 'Omar T.', 5, 'Ten years of looking, over', 'I put on a record I know by heart and noticed the drummer breathing.', 'en', true, 'shown', now() - interval '268 days'),
  ('zx5-bookshelf-speakers', 'فادي ك.', 5, 'تستاهل كرسي قدامها', 'حطيتهم على رف خشب وأمبليفاير 50 وات. البيت كله بقى بيقعد في الأوضة دي.', 'ar', true, 'shown', now() - interval '321 days'),
  ('zx5-bookshelf-speakers', 'Simon P.', 4, 'Give them a week', 'A little stiff out of the box. By day five they had opened up.', 'en', true, 'shown', now() - interval '34 days'),
  ('zx12-floor-speakers', 'Rashid B.', 5, 'My neighbours sent biscuits', 'They like the same music, it turns out. Low notes you can stand in.', 'en', true, 'shown', now() - interval '305 days'),
  ('zx12-floor-speakers', 'Anton G.', 4, 'Measure your door', 'Magnificent. Also one hundred and ten centimetres tall. Mine went in through the window.', 'en', true, 'shown', now() - interval '18 days'),
  ('zx15-subwoofer', 'Hany S.', 5, 'Fast, not fat', 'It goes low and stops when it should. You notice it only when you turn it off.', 'en', true, 'shown', now() - interval '342 days'),
  ('zx15-subwoofer', 'Ben R.', 4, 'Heavier than it looks', 'Nineteen kilos. Ask a friend.', 'en', true, 'shown', now() - interval '55 days'),
  ('zx20-soundbar', 'Khaled D.', 5, 'My father heard the dialogue', 'For the first time in years nobody turned the volume up for the talking and down for the shooting.', 'en', true, 'shown', now() - interval '39 days'),
  ('zx20-soundbar', 'أيمن ع.', 4, 'كابل واحد فعلًا', 'وصلته في دقيقتين. البيز محتاج الصب ووفر لو الصالة كبيرة.', 'ar', true, 'shown', now() - interval '92 days'),
  ('tt1-turntable', 'Sam D.', 5, 'Side A in ten minutes', 'I had never set one up. The card in the box has four drawings and they are enough.', 'en', true, 'shown', now() - interval '76 days'),
  ('tt1-turntable', 'طارق م.', 5, 'أسطوانات أبويا رجعت', 'جهزته في ربع ساعة وشغلت أم كلثوم من أسطوانة سنة 1967. مفيش وصف.', 'ar', true, 'shown', now() - interval '129 days'),
  ('tt1-turntable', 'Willem K.', 4, 'Preamp is fine', 'I went around the built-in preamp in the end, but it is better than it needed to be.', 'en', true, 'shown', now() - interval '182 days'),
  ('tt5-turntable', 'Gerard L.', 5, 'Silence, then music', 'You wait for the hiss and it doesn’t come. The signed sheet is a nice touch.', 'en', true, 'shown', now() - interval '113 days'),
  ('ax1-amplifier', 'Yassin R.', 5, 'The knob', 'I turn it when nothing is playing. It is that kind of knob.', 'en', true, 'shown', now() - interval '150 days'),
  ('ax1-amplifier', 'Philip N.', 4, 'All it needs', 'Runs cool, sounds like nothing at all, which is the highest praise I have.', 'en', true, 'shown', now() - interval '203 days'),
  ('ax1-amplifier', 'شريف ل.', 5, 'قوي وساكت', 'مشغّل بيه ZX5 ومش محتاج أكتر من ربع المفتاح.', 'ar', true, 'shown', now() - interval '256 days'),
  ('ax9-valve-amplifier', 'Magdi H.', 5, 'Winter, sorted', 'It warms the room and everything played in it. Off by summer, probably.', 'en', true, 'shown', now() - interval '187 days'),
  ('ax9-valve-amplifier', 'Lars T.', 4, 'Mind the cat', 'The cage is there for a reason and the reason has whiskers.', 'en', true, 'shown', now() - interval '240 days'),
  ('dx1-dac', 'Ali Z.', 5, 'My laptop stopped hissing', 'I didn’t know it was hissing.', 'en', true, 'shown', now() - interval '224 days'),
  ('dx1-dac', 'Colin F.', 4, 'Small and serious', 'Drives my 150 ohm pair with half the knob to spare. I would have liked a second input.', 'en', true, 'shown', now() - interval '277 days'),
  ('sx1-streamer', 'Mina G.', 5, 'Found my old files', 'It read a hard disk from 2009 without a word and showed me the sleeves.', 'en', true, 'shown', now() - interval '261 days'),
  ('sx1-streamer', 'Victor A.', 4, 'Quiet in both senses', 'No fan, no pop-ups. The remote could light up.', 'en', true, 'shown', now() - interval '314 days'),
  ('headphone-stand', 'Islam E.', 5, 'Doesn’t slide', 'One hand, off they come. Small thing, every day.', 'en', true, 'shown', now() - interval '298 days'),
  ('headphone-stand', 'Noah C.', 4, 'Heavier than the headphones', 'Which is the point.', 'en', true, 'shown', now() - interval '11 days'),
  ('woven-cable', 'Bassel Y.', 5, 'No more knots', 'Six months in a bag and it comes out straight.', 'en', true, 'shown', now() - interval '335 days'),
  ('woven-cable', 'جلال ن.', 4, 'اللون أحلى في الحقيقة', 'المتر ونص كفاية للمكتب، وقصير للكنبة.', 'ar', true, 'shown', now() - interval '48 days'),
  ('record-brush', 'Fred I.', 5, 'Two turns', 'I thought that one was scratched. It was dusty.', 'en', true, 'shown', now() - interval '32 days'),
  ('travel-case', 'Amr Q.', 5, 'Took a suitcase on top', 'And the headphones inside didn’t notice.', 'en', true, 'shown', now() - interval '69 days'),
  ('travel-case', 'Jakob D.', 4, 'The pocket!', 'Finally a place for the cable. The zip is stiff for the first week.', 'en', true, 'shown', now() - interval '122 days'),
  ('xx99-mark-two-headphones', 'Ramy K.', 5, 'I stopped shopping', 'That is the review. I stopped reading about headphones.', 'en', true, 'shown', now() - interval '106 days'),
  ('xx99-mark-two-headphones', 'Edgar W.', 4, 'Expensive, and it shows', 'Every part feels like someone argued about it. They could include a hard case at this price.', 'en', true, 'shown', now() - interval '159 days'),
  ('xx99-mark-two-headphones', 'سيف م.', 5, 'تفاصيل عمري ما سمعتها', 'رجعت أسمع كل ألبوماتي من الأول.', 'ar', true, 'shown', now() - interval '212 days'),
  ('xx99-mark-one-headphones', 'Paul J.', 5, 'Still the reference', 'I mix on them eight hours a day. My ears complain about the music, never the headphones.', 'en', true, 'shown', now() - interval '143 days'),
  ('xx99-mark-one-headphones', 'Wael O.', 4, 'Warm and patient', 'A bit more bass than the Mark II. I prefer it.', 'en', true, 'shown', now() - interval '196 days'),
  ('xx59-headphones', 'Hatem I.', 4, 'The sensible one', 'Most of the big ones for a third of the money.', 'en', true, 'shown', now() - interval '180 days'),
  ('xx59-headphones', 'Leo S.', 4, 'Good company', 'Comfortable for a flight, a little warm for a summer.', 'en', true, 'shown', now() - interval '233 days'),
  ('zx9-speaker', 'Sherif D.', 5, 'They argue with the room and win', 'My living room is a bad shape. I no longer know that.', 'en', true, 'shown', now() - interval '217 days'),
  ('zx9-speaker', 'Martin Q.', 5, 'Worth the stairs', 'Four floors up, two men, one evening. No regrets.', 'en', true, 'shown', now() - interval '270 days'),
  ('zx7-speaker', 'Medhat R.', 5, 'A piano sounds like a piano', 'That is harder than it reads.', 'en', true, 'shown', now() - interval '254 days'),
  ('zx7-speaker', 'Ian B.', 4, 'Clear, maybe too clear', 'You will hear which of your records were made in a hurry.', 'en', true, 'shown', now() - interval '307 days'),
  ('yx1-earphones', 'Galal T.', 5, 'Tiny orchestra', 'I don’t understand how that much room fits in there.', 'en', true, 'shown', now() - interval '291 days'),
  ('yx1-earphones', 'Nils H.', 4, 'Good seal is everything', 'Try all the tips. With the right ones the bass arrives.', 'en', true, 'shown', now() - interval '344 days');

insert into audiophile.questions (slug, author, body, lang, answer, is_sample, answered_at, created_at) values
  ('xx80-open-headphones', 'Bilal', 'Will a phone drive them?', 'en', 'It will play them, quietly. At 150 ohms they want a headphone amplifier; the DX1 has plenty to spare.', true, now() - interval '60 days', now() - interval '61 days'),
  ('xx40-headphones', 'نادر', 'بتشتغل على جهازين في نفس الوقت؟', 'ar', 'أيوه، موبايل ولابتوب مع بعض، وبتنقل لوحدها لما حد يتصل.', true, now() - interval '43 days', now() - interval '44 days'),
  ('zx5-bookshelf-speakers', 'Kai', 'How close to the wall can they stand?', 'en', 'Ten centimetres is fine: the port is at the front. In a corner, turn the bass down a little.', true, now() - interval '79 days', now() - interval '80 days'),
  ('tt1-turntable', 'Yehia', 'Can I use it with powered speakers and nothing else?', 'en', 'Yes. Switch on the built-in preamp at the back and run the RCA cable straight to them.', true, now() - interval '34 days', now() - interval '35 days'),
  ('ax1-amplifier', 'سامي', 'ينفع أوصل عليه البيك أب مباشرة؟', 'ar', 'أيوه، فيه مدخل فونو للإبر العادية. وصّل سلك الأرضي في المسمار اللي جنبه.', true, now() - interval '51 days', now() - interval '52 days'),
  ('ax9-valve-amplifier', 'Harris', 'What do new valves cost, and who fits them?', 'en', 'About 220 dollars for a matched set of four, and you do: they push in, and it sets its own bias.', true, now() - interval '28 days', now() - interval '29 days'),
  ('zx15-subwoofer', 'Rafik', 'Does it work with the ZX20 without a cable?', 'en', 'It pairs with the soundbar over Wi-Fi. It still needs a socket, of course.', true, now() - interval '17 days', now() - interval '18 days'),
  ('yx3-earbuds', 'Tamer', 'Can I use one at a time?', 'en', 'Either one, yes. The other keeps charging in the case.', true, now() - interval '72 days', now() - interval '73 days'),
  ('dx1-dac', 'Jules', 'Does it need a driver on Windows?', 'en', 'Not on Windows 10 or later, a Mac, or Linux. Plug it in and choose it as the output.', true, now() - interval '39 days', now() - interval '40 days'),
  ('zx9-speaker', 'Fouad', 'Do they need an amplifier?', 'en', 'No, each has its own inside. Connect a source and a socket and you are done.', true, now() - interval '89 days', now() - interval '90 days');
