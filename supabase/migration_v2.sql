-- ============================================================
-- MIGRAÇÃO: novo fluxo de reserva (Vendedor reserva sem login,
-- PCAC aprova/recusa, item vendido só visível à Qualidade)
-- Rode este arquivo INTEIRO no SQL Editor do Supabase.
-- Não apaga nenhum dado — só ajusta estrutura e permissões.
-- ============================================================

-- 1) Renomear o status "pedido_gerado" para "vendido" nos dados existentes
update itens_nc set status = 'vendido' where status = 'pedido_gerado';

-- 2) Atualizar a restrição de valores permitidos pra coluna status
alter table itens_nc drop constraint if exists itens_nc_status_check;
alter table itens_nc add constraint itens_nc_status_check
  check (status in ('disponivel','reservado','vendido'));

-- 3) Renomear a coluna de data (só rodar se ela ainda tiver o nome antigo)
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_name = 'itens_nc' and column_name = 'data_pedido_gerado'
  ) then
    alter table itens_nc rename column data_pedido_gerado to data_vendido;
  end if;
end $$;

-- 4) Atualizar o gatilho de validação de transição de status
--    - Qualidade: continua podendo editar tudo, inclusive retornar vendido -> disponivel
--    - PCAC: agora só aprova (reservado -> vendido) ou recusa (reservado -> disponivel)
--    - Visitante sem login (anon): só pode reservar (disponivel -> reservado)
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

-- 5) Permitir que visitantes sem login (anon) tentem atualizar itens
--    (o gatilho acima garante que só conseguem reservar, nada mais)
grant update on itens_nc to anon;

drop policy if exists itens_nc_update_anon_reserve on itens_nc;
create policy itens_nc_update_anon_reserve on itens_nc
  for update to anon
  using (status = 'disponivel')
  with check (status = 'reservado');

-- 6) Esconder itens "vendido" de todo mundo, exceto Qualidade
--    (Vendas e PCAC não veem mais itens já vendidos)
drop policy if exists itens_nc_select_all on itens_nc;
create policy itens_nc_select_all on itens_nc
  for select
  using (status <> 'vendido' or is_qualidade());
