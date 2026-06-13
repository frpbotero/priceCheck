-- Registra intenção de uso de features futuras (ex: Personal Shopper).
-- Sem RLS restritiva — qualquer request do backend pode inserir (service_role key).
-- user_id é opcional para capturar também cliques de usuários não autenticados.

create table if not exists public.feature_interest_events (
  id          uuid primary key default gen_random_uuid(),
  event_name  text not null,
  user_id     uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

create index if not exists idx_fie_event_name on public.feature_interest_events (event_name);
create index if not exists idx_fie_created_at on public.feature_interest_events (created_at);

alter table public.feature_interest_events enable row level security;

-- Backend usa service_role key (ignora RLS). Nenhuma policy pública de insert.
-- Apenas leitura administrativa via service_role.
