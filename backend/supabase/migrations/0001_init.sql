-- PriceCheck — schema inicial (Postgres / Supabase)
-- Aplicar via Supabase SQL Editor ou `supabase db push`.
-- Catálogo/lojas/deals são leitura pública (RN07); dados de usuário usam RLS (RNF02/RN04).

create extension if not exists "pgcrypto";

-- ============================ Catalog & Pricing ============================
create table if not exists public.products (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  brand           text not null default '',
  size            text not null default '',
  category        text not null default '',
  current_price   numeric(10,2) not null default 0,
  avg_price       numeric(10,2) not null default 0,
  historical_price numeric(10,2) not null default 0,
  image_url       text not null default '',
  barcode         text unique,
  sparkline_type  text not null default 'stable'
                    check (sparkline_type in ('up','down','stable','slight-down')),
  created_at      timestamptz not null default now()
);
create index if not exists idx_products_category on public.products (category);

create table if not exists public.product_price_history (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  price       numeric(10,2) not null,
  captured_at timestamptz not null default now()
);
create index if not exists idx_pph_product_captured
  on public.product_price_history (product_id, captured_at);

-- ============================ Stores & Deals ===============================
create table if not exists public.stores (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  lat        double precision not null,
  lng        double precision not null,
  created_at timestamptz not null default now()
);

create table if not exists public.deals (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  store_id   uuid not null references public.stores (id) on delete cascade,
  price      numeric(10,2) not null,
  badge      text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_deals_product on public.deals (product_id);
create index if not exists idx_deals_store on public.deals (store_id);

-- ============================ Shopping Lists ===============================
create table if not exists public.shopping_lists (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_lists_user on public.shopping_lists (user_id);

create table if not exists public.list_items (
  id          uuid primary key default gen_random_uuid(),
  list_id     uuid not null references public.shopping_lists (id) on delete cascade,
  product_id  uuid references public.products (id) on delete set null,
  name        text not null,
  size        text not null default '',
  category    text not null default '',
  avg_price   numeric(10,2) not null default 0,
  best_price  numeric(10,2) not null default 0,
  checked     boolean not null default false,
  image_url   text not null default '',
  alternative jsonb
);
create index if not exists idx_list_items_list on public.list_items (list_id);

-- ============================ Savings & Stats ==============================
create table if not exists public.savings_history (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null,
  store_name text not null default '',
  savings    numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_savings_user on public.savings_history (user_id);

-- ================================ RLS ======================================
alter table public.products enable row level security;
alter table public.product_price_history enable row level security;
alter table public.stores enable row level security;
alter table public.deals enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.list_items enable row level security;
alter table public.savings_history enable row level security;

-- Leitura pública (RN07)
create policy "public read products" on public.products
  for select using (true);
create policy "public read price history" on public.product_price_history
  for select using (true);
create policy "public read stores" on public.stores
  for select using (true);
create policy "public read deals" on public.deals
  for select using (true);

-- Deals: usuário autenticado cria os seus (RF06)
create policy "auth insert deals" on public.deals
  for insert with check (auth.uid() = created_by);

-- Listas: dono apenas (RN04)
create policy "owner all lists" on public.shopping_lists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Itens: pertencem a uma lista do dono (RN04)
create policy "owner all list_items" on public.list_items
  for all using (
    exists (
      select 1 from public.shopping_lists l
      where l.id = list_items.list_id and l.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.shopping_lists l
      where l.id = list_items.list_id and l.user_id = auth.uid()
    )
  );

-- Histórico de economia: dono apenas (RN04)
create policy "owner all savings" on public.savings_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- NOTA: o backend usa a service_role key, que ignora RLS por design. As policies
-- acima protegem o acesso direto via anon key (defesa em profundidade — RNF02).
