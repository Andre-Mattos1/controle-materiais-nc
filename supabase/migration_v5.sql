-- ============================================================
-- MIGRAÇÃO v5: corrige de vez o erro de permissão ao reservar e
-- ao aprovar/recusar pedidos, usando funções no banco (RPC) que
-- não esbarram no conflito entre "o que o usuário pode alterar"
-- e "o que o usuário pode ver depois de alterar".
-- Rode este arquivo INTEIRO no SQL Editor do Supabase.
-- ============================================================

-- Reservar um ou mais amarrados de uma vez (usado por qualquer
-- visitante, sem login)
create or replace function reservar_amarrados(p_amarrados text[], p_nome text, p_cliente text)
returns void as $$
begin
  update itens_nc
  set status = 'reservado',
      reservado_por = p_nome,
      cliente_pedido = p_cliente,
      data_reserva = now()
  where amarrado = any(p_amarrados) and status = 'disponivel';
end;
$$ language plpgsql security definer;

grant execute on function reservar_amarrados(text[], text, text) to anon, authenticated;

-- Aprovar ou recusar um pedido inteiro (usado só pelo PCAC)
create or replace function decidir_pedido(p_pedido text, p_aprovar boolean)
returns void as $$
declare
  v_role text := current_user_role();
begin
  if v_role <> 'pcac' then
    raise exception 'Apenas PCAC pode aprovar ou recusar pedidos.';
  end if;

  if p_aprovar then
    update itens_nc
    set status = 'vendido', data_vendido = now()
    where cliente_pedido = p_pedido and status = 'reservado';
  else
    update itens_nc
    set status = 'disponivel', reservado_por = null, cliente_pedido = null, data_reserva = null
    where cliente_pedido = p_pedido and status = 'reservado';
  end if;
end;
$$ language plpgsql security definer;

grant execute on function decidir_pedido(text, boolean) to authenticated;
