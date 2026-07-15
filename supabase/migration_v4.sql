-- ============================================================
-- MIGRAÇÃO v4: corrige o erro ao reservar (o Postgres precisa
-- "ver" a linha que acabou de virar Reservado pra confirmar a
-- alteração). "Vendido" continua escondido de verdade no banco,
-- só pra Qualidade. "Reservado" agora é escondido apenas na tela,
-- não no banco.
-- Rode este arquivo INTEIRO no SQL Editor do Supabase.
-- ============================================================

drop policy if exists itens_nc_select_all on itens_nc;
create policy itens_nc_select_all on itens_nc
  for select using (status <> 'vendido' or is_qualidade());
