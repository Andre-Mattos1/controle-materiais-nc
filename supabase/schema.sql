-- ============================================================
-- Controle de Materiais Não Conformes — Schema Supabase
-- Rode este arquivo inteiro no SQL Editor do seu projeto Supabase
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- Tabela principal de itens não conformes
-- ------------------------------------------------------------
create table if not exists itens_nc (
  id uuid primary key default gen_random_uuid(),
  categoria text not null check (categoria in ('QUADRADO','RETANGULAR','BARRA','SCH')),
  subtipo text,
  dim1 numeric,
  dim2 numeric,
  parede text,
  acabamento text,
  liga text,
  qtde_m numeric,
  peso numeric,
  amarrado text,
  codigo text not null,
  descricao text not null,
  saldo numeric,
  codigo_nc text,
  descricao_nc text,
  saldo_nc numeric,
  status text not null default 'disponivel' check (status in ('disponivel','reservado','vendido')),
  reservado_por text,
  cliente_pedido text,
  data_reserva timestamptz,
  data_vendido timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_itens_nc_amarrado on itens_nc (amarrado);
create index if not exists idx_itens_nc_status on itens_nc (status);
create index if not exists idx_itens_nc_categoria on itens_nc (categoria);

-- ------------------------------------------------------------
-- Perfis de usuário (vinculados ao auth.users do Supabase)
-- Vendas NÃO tem linha aqui — acessa sem login, só leitura
-- ------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  role text not null check (role in ('qualidade','pcac')),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Log de atividade (auditoria)
-- ------------------------------------------------------------
create table if not exists activity_log (
  id bigint generated always as identity primary key,
  ts timestamptz not null default now(),
  user_name text,
  role text,
  action text,
  item_codigo text,
  detail text
);

-- ------------------------------------------------------------
-- updated_at automático
-- ------------------------------------------------------------
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_itens_nc_updated_at on itens_nc;
create trigger trg_itens_nc_updated_at
  before update on itens_nc
  for each row execute function set_updated_at();

-- ------------------------------------------------------------
-- Funções auxiliares de papel do usuário logado
-- ------------------------------------------------------------
create or replace function current_user_role() returns text as $$
  select role from profiles where id = auth.uid();
$$ language sql stable security definer;

create or replace function is_qualidade() returns boolean as $$
  select current_user_role() = 'qualidade';
$$ language sql stable security definer;

create or replace function is_pcac() returns boolean as $$
  select current_user_role() = 'pcac';
$$ language sql stable security definer;

-- ------------------------------------------------------------
-- Trigger de negócio: valida transições de status por perfil
--   Visitante (sem login): só pode reservar (disponivel -> reservado)
--   PCAC:      aprova (reservado -> vendido) ou recusa (reservado -> disponivel)
--   Qualidade: pode editar qualquer campo, incluindo retornar
--              (vendido -> disponivel) e cadastrar/excluir
-- ------------------------------------------------------------
create or replace function enforce_item_transition() returns trigger as $$
declare
  v_role text := current_user_role();
begin
  if v_role = 'qualidade' then
    return new;
  elsif v_role = 'pcac' then
    if old.status = 'reservado' and new.status = 'vendido' then
      return new;
    elsif old.status = 'reservado' and new.status = 'disponivel' then
      return new;
    else
      raise exception 'PCAC só pode aprovar ou recusar reservas.';
    end if;
  elsif v_role is null then
    if old.status = 'disponivel' and new.status = 'reservado' then
      return new;
    else
      raise exception 'Você só pode reservar itens disponíveis.';
    end if;
  else
    raise exception 'Usuário sem permissão para alterar itens.';
  end if;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_enforce_item_transition on itens_nc;
create trigger trg_enforce_item_transition
  before update on itens_nc
  for each row execute function enforce_item_transition();

-- ------------------------------------------------------------
-- RLS
-- ------------------------------------------------------------
alter table itens_nc enable row level security;
alter table profiles enable row level security;
alter table activity_log enable row level security;

-- itens_nc: leitura pública (Vendas usa isso, sem login)
-- itens "vendido" ficam escondidos de todo mundo, exceto Qualidade
drop policy if exists itens_nc_select_all on itens_nc;
create policy itens_nc_select_all on itens_nc
  for select using (status <> 'vendido' or is_qualidade());

-- itens_nc: visitante sem login pode reservar um item disponível
grant update on itens_nc to anon;
drop policy if exists itens_nc_update_anon_reserve on itens_nc;
create policy itens_nc_update_anon_reserve on itens_nc
  for update to anon
  using (status = 'disponivel')
  with check (status = 'reservado');

-- itens_nc: só Qualidade cadastra
drop policy if exists itens_nc_insert_qualidade on itens_nc;
create policy itens_nc_insert_qualidade on itens_nc
  for insert to authenticated
  with check (is_qualidade());

-- itens_nc: só Qualidade exclui
drop policy if exists itens_nc_delete_qualidade on itens_nc;
create policy itens_nc_delete_qualidade on itens_nc
  for delete to authenticated
  using (is_qualidade());

-- itens_nc: Qualidade ou PCAC podem tentar atualizar
-- (a granularidade fina de quem pode ir de qual status pra qual
--  é validada pelo trigger enforce_item_transition acima)
drop policy if exists itens_nc_update_staff on itens_nc;
create policy itens_nc_update_staff on itens_nc
  for update to authenticated
  using (is_qualidade() or is_pcac())
  with check (is_qualidade() or is_pcac());

-- profiles: cada usuário só vê o próprio perfil
drop policy if exists profiles_select_own on profiles;
create policy profiles_select_own on profiles
  for select to authenticated
  using (id = auth.uid());

-- activity_log: qualquer usuário autenticado (qualidade/pcac) grava
drop policy if exists activity_log_insert_staff on activity_log;
create policy activity_log_insert_staff on activity_log
  for insert to authenticated
  with check (is_qualidade() or is_pcac());

-- activity_log: só staff lê o histórico
drop policy if exists activity_log_select_staff on activity_log;
create policy activity_log_select_staff on activity_log
  for select to authenticated
  using (is_qualidade() or is_pcac());

-- ------------------------------------------------------------
-- Como criar os usuários de Qualidade e PCAC:
-- 1. No painel do Supabase: Authentication > Users > Add user
--    (crie um e-mail + senha para cada pessoa)
-- 2. Copie o UUID do usuário criado
-- 3. Rode, substituindo os valores:
--
-- insert into profiles (id, nome, role) values
--   ('UUID-DO-USUARIO', 'Nome da pessoa', 'qualidade');
--
-- insert into profiles (id, nome, role) values
--   ('UUID-DO-USUARIO', 'Nome da pessoa', 'pcac');
-- ------------------------------------------------------------
