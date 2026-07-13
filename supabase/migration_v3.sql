-- ============================================================
-- MIGRAÇÃO v3: corrige o erro de permissão do PCAC ao aprovar,
-- esconde reservado/vendido da tela pública (só Disponível é
-- público), e recria a função de transição do zero.
-- Rode este arquivo INTEIRO no SQL Editor do Supabase.
-- Não apaga nenhum dado.
-- ============================================================

-- 1) Recriar a função de transição de status do zero
--    (garante que está com a versão mais recente, corrige o bug
--    de permissão do PCAC ao aprovar/recusar)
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

-- 2) Recriar a política de UPDATE para Qualidade/PCAC do zero
grant update on itens_nc to authenticated;
drop policy if exists itens_nc_update_staff on itens_nc;
create policy itens_nc_update_staff on itens_nc
  for update to authenticated
  using (is_qualidade() or is_pcac())
  with check (is_qualidade() or is_pcac());

-- 3) Esconder reservado e vendido da tela pública
--    Só "disponível" é visível sem login. Qualidade e PCAC veem tudo.
drop policy if exists itens_nc_select_all on itens_nc;
create policy itens_nc_select_all on itens_nc
  for select using (status = 'disponivel' or is_qualidade() or is_pcac());
