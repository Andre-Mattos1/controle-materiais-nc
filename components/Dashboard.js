'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { groupByAmarrado, groupByPedido, fmtNum, proximoAmarradoSugerido } from '../lib/utils';
import SummaryCards from './SummaryCards';
import Filters from './Filters';
import AmarradoGroup from './AmarradoGroup';
import PendingApprovals from './PendingApprovals';
import ReserveModal from './ReserveModal';
import ConfirmModal from './ConfirmModal';
import ItemFormModal from './ItemFormModal';
import ThemeToggle from './ThemeToggle';
import ResumoView from './ResumoView';
import RelatorioModal from './RelatorioModal';

const PAGE_SIZE = 1000;

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null); // { nome, role } ou null (Vendas / visitante)
  const [filters, setFilters] = useState({ q: '', categoria: '', liga: '', acabamento: '', status: '' });
  const [tab, setTab] = useState('itens'); // 'itens' | 'resumo'

  const [selectedAmarrados, setSelectedAmarrados] = useState(new Set());
  const [reserveGroups, setReserveGroups] = useState(null); // grupos escolhidos pra reservar
  const [confirmState, setConfirmState] = useState(null); // { action, payload }
  const [formOpen, setFormOpen] = useState(false);
  const [formItem, setFormItem] = useState(null);
  const [relatorioOpen, setRelatorioOpen] = useState(false);

  const [toast, setToast] = useState(null);

  function showToast(msg, type = 'success') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }

  const loadProfile = useCallback(async (session) => {
    if (!session) {
      setProfile(null);
      return;
    }
    const { data } = await supabase.from('profiles').select('nome, role').eq('id', session.user.id).single();
    if (data) setProfile(data);
  }, []);

  const loadItems = useCallback(async () => {
    let all = [];
    let from = 0;
    while (true) {
      const { data, error } = await supabase
        .from('itens_nc')
        .select('*')
        .order('amarrado')
        .order('id') // desempate: sem isso a paginação pode repetir ou pular itens
        .range(from, from + PAGE_SIZE - 1);
      if (error) {
        console.error('Erro ao carregar itens:', error);
        break;
      }
      all = all.concat(data || []);
      if (!data || data.length < PAGE_SIZE) break;
      from += PAGE_SIZE;
    }
    setItems(all);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (mounted) await loadProfile(session);
      await loadItems();
      if (mounted) setLoading(false);
    }
    init();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadProfile(session);
    });

    const channel = supabase
      .channel('itens_nc_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'itens_nc' }, () => {
        loadItems();
      })
      .subscribe();

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, [loadProfile, loadItems]);

  useEffect(() => {
    if (tab === 'resumo' && profile?.role !== 'qualidade') setTab('itens');
  }, [profile, tab]);

  async function logout() {
    await supabase.auth.signOut();
    setProfile(null);
  }

  async function logActivity(action, detail) {
    if (!profile) return;
    await supabase.from('activity_log').insert({
      user_name: profile.nome,
      role: profile.role,
      action,
      detail
    });
  }

  function toggleSelectAmarrado(amarrado) {
    setSelectedAmarrados((prev) => {
      const next = new Set(prev);
      if (next.has(amarrado)) next.delete(amarrado);
      else next.add(amarrado);
      return next;
    });
  }

  function openReserveForSelected() {
    const groups = groupByAmarrado(items).filter((g) => selectedAmarrados.has(g.amarrado));
    setReserveGroups(groups);
  }

  // Reservar um ou mais amarrados de uma vez — disponível para qualquer visitante, sem login
  async function handleReserveConfirm(groups, nome, cliente) {
    const amarrados = groups.map((g) => g.amarrado);
    const { error } = await supabase.rpc('reservar_amarrados', {
      p_amarrados: amarrados,
      p_nome: nome,
      p_cliente: cliente
    });
    if (error) {
      showToast('Não foi possível reservar: ' + error.message, 'error');
      return;
    }
    setReserveGroups(null);
    setSelectedAmarrados(new Set());
    showToast(`${groups.length} amarrado(s) reservado(s) para ${cliente}. Aguardando aprovação do PCAC.`);
    loadItems();
  }

  // Aprovar ou recusar um pedido inteiro (todos os amarrados daquele pedido juntos)
  async function handlePedidoDecision(action, pedido) {
    const { error } = await supabase.rpc('decidir_pedido', {
      p_pedido: pedido.clientePedido,
      p_aprovar: action === 'approve'
    });

    if (error) {
      showToast('Ação não permitida: ' + error.message, 'error');
      return;
    }
    await logActivity(action === 'approve' ? 'Aprovou pedido' : 'Recusou pedido', pedido.clientePedido);
    showToast(action === 'approve' ? 'Pedido aprovado — itens vendidos.' : 'Pedido recusado — itens liberados.');
    loadItems();
  }

  async function handleGroupAction(action, group) {
    if (action === 'return') {
      const { error } = await supabase
        .from('itens_nc')
        .update({ status: 'disponivel', reservado_por: null, cliente_pedido: null, data_reserva: null, data_vendido: null })
        .eq('amarrado', group.amarrado)
        .eq('status', 'vendido');
      if (error) {
        showToast('Não foi possível retornar: ' + error.message, 'error');
        return;
      }
      await logActivity('Retornou amarrado ao estoque', group.amarrado);
      showToast('Amarrado retornado ao estoque.');
    }
    setConfirmState(null);
    loadItems();
  }

  async function handleDeleteItem(item) {
    const { error } = await supabase.from('itens_nc').delete().eq('id', item.id);
    if (error) {
      showToast('Não foi possível excluir: ' + error.message, 'error');
      return;
    }
    await logActivity('Excluiu item', item.codigo);
    showToast('Item excluído.');
    setConfirmState(null);
    loadItems();
  }

  async function handleSaveForm(id, payload) {
    if (id) {
      const { error } = await supabase.from('itens_nc').update(payload).eq('id', id);
      if (error) {
        showToast('Não foi possível salvar: ' + error.message, 'error');
        return;
      }
      await logActivity('Editou item', payload.codigo);
      showToast('Item atualizado.');
    } else {
      const amarradoJaExistia = items.some((it) => it.amarrado === payload.amarrado);
      // abre a aba já na hora do clique (síncrono), antes do await, pra não ser bloqueada pelo navegador
      const etiquetaWindow = (!amarradoJaExistia && payload.amarrado) ? window.open('about:blank', '_blank') : null;

      const { error } = await supabase.from('itens_nc').insert(payload);
      if (error) {
        showToast('Não foi possível cadastrar: ' + error.message, 'error');
        if (etiquetaWindow) etiquetaWindow.close();
        return;
      }
      await logActivity('Cadastrou item', payload.codigo);
      showToast('Item cadastrado.');
      if (etiquetaWindow) {
        etiquetaWindow.location.href = `/etiquetas?de=${payload.amarrado}&ate=${payload.amarrado}`;
      }
    }
    setFormOpen(false);
    setFormItem(null);
    loadItems();
  }

  const filtered = items.filter((it) => {
    if (!profile && it.status !== 'disponivel') return false;
    if (filters.categoria && it.categoria !== filters.categoria) return false;
    if (filters.liga && it.liga !== filters.liga) return false;
    if (filters.acabamento && it.acabamento !== filters.acabamento) return false;
    if (filters.status && it.status !== filters.status) return false;
    if (filters.q) {
      const hay = [it.codigo, it.descricao, it.amarrado, it.codigo_nc, it.descricao_nc].join(' ').toLowerCase();
      if (!hay.includes(filters.q.toLowerCase())) return false;
    }
    return true;
  });

  const summaryItems = profile ? items : items.filter((it) => it.status === 'disponivel');
  const groups = groupByAmarrado(filtered);
  const pedidosPendentes = groupByPedido(items);
  const selectedGroups = groups.filter((g) => selectedAmarrados.has(g.amarrado));
  const selectedPeso = selectedGroups.reduce((acc, g) => acc + (Number(g.itens[0]?.peso) || 0), 0);

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center" style={{ color: 'var(--text-dim)' }}>
        Carregando...
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', color: 'var(--text)' }}>
      <div
        className="px-6 py-4 flex items-center justify-between flex-wrap gap-3 border-b-[3px]"
        style={{ background: 'var(--bg-mid)', borderColor: 'var(--elinox)', boxShadow: 'var(--shadow)' }}
      >
        <div>
          <p className="font-display font-black text-[19px] leading-tight tracking-tight">
            CONTROLE DE MATERIAIS <span style={{ color: 'var(--elinox)' }}>NÃO CONFORMES</span>
          </p>
          <p className="font-display text-[11px] uppercase tracking-widest mt-0.5" style={{ color: 'var(--text-dim)' }}>
            Levantamento · Tubos, barras e SCH
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {profile ? (
            <div
              className="flex items-center gap-2.5 rounded-full pl-1.5 pr-3.5 py-1.5 border"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border-soft)' }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center font-display font-bold text-[11px]"
                style={{ background: 'var(--elinox)', color: '#ffffff' }}
              >
                {profile.role === 'qualidade' ? 'QL' : 'PC'}
              </div>
              <div className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-dim)' }}>
                {profile.role}
              </div>
              <button onClick={logout} className="text-[11px] underline ml-1" style={{ color: 'var(--text-dim)' }}>Sair</button>
            </div>
          ) : (
            <a
              href="/login"
              className="text-[12.5px] font-semibold rounded-full px-4 py-2 border"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border-soft)' }}
            >
              Entrar (Qualidade / PCAC)
            </a>
          )}
        </div>
      </div>

      <div
        className="px-6 flex items-center gap-6 border-b"
        style={{ background: 'var(--bg-mid)', borderColor: 'var(--border-soft)' }}
      >
        {[
          { id: 'itens', label: 'Itens' },
          ...(profile?.role === 'qualidade' ? [{ id: 'resumo', label: 'Resumo' }] : [])
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="font-display font-semibold text-[13px] uppercase tracking-wide py-3 border-b-2"
            style={{
              color: tab === t.id ? 'var(--elinox)' : 'var(--text-dim)',
              borderColor: tab === t.id ? 'var(--elinox)' : 'transparent'
            }}
          >
            {t.label}
          </button>
        ))}
        <button
          onClick={() => setRelatorioOpen(true)}
          className="ml-auto my-2 px-3.5 py-1.5 rounded-md text-[12.5px] font-semibold border"
          style={{ borderColor: 'var(--border-soft)', background: 'var(--bg-card)', color: 'var(--text)' }}
        >
          Relatórios (PDF / Excel)
        </button>
      </div>

      <div className="max-w-[1240px] mx-auto px-6 py-6 pb-24">
        {tab === 'resumo' && profile?.role === 'qualidade' ? (
          <ResumoView items={summaryItems} />
        ) : (
          <>
            <SummaryCards items={summaryItems} />

            {(profile?.role === 'pcac' || profile?.role === 'qualidade') && (
              <PendingApprovals pedidos={pedidosPendentes} profile={profile} onDecide={handlePedidoDecision} />
            )}

            <Filters
              items={items}
              filters={filters}
              setFilters={setFilters}
              profile={profile}
              proximoAmarrado={proximoAmarradoSugerido(items)}
              onNewItem={() => { setFormItem(null); setFormOpen(true); }}
            />

            <p className="text-xs mb-2" style={{ color: 'var(--text-dim)' }}>
              {filtered.length} item(ns) em {groups.length} amarrado(s) · {items.length} no total
            </p>

            {groups.length === 0 && (
              <div
                className="text-center py-16 rounded-lg border"
                style={{ color: 'var(--text-dim)', background: 'var(--bg-card)', borderColor: 'var(--border-soft)' }}
              >
                Nenhum item encontrado com os filtros atuais.
              </div>
            )}

            {groups.map((g) => (
              <AmarradoGroup
                key={g.amarrado}
                group={g}
                profile={profile}
                selected={selectedAmarrados.has(g.amarrado)}
                onToggleSelect={toggleSelectAmarrado}
                onAskGroup={(action, group) => setConfirmState({ action, payload: group })}
                onEditItem={(it) => { setFormItem(it); setFormOpen(true); }}
                onDeleteItem={(it) => setConfirmState({ action: 'delete', payload: it })}
              />
            ))}
          </>
        )}
      </div>

      {selectedAmarrados.size > 0 && (
        <div
          className="fixed bottom-0 left-0 right-0 px-6 py-3.5 flex items-center justify-between flex-wrap gap-3 z-50"
          style={{ background: 'var(--bg-mid)', boxShadow: 'var(--shadow-lg)', borderTop: '1px solid var(--border-soft)' }}
        >
          <p className="text-[13px]">
            <span className="font-semibold">{selectedAmarrados.size}</span> amarrado(s) selecionado(s) ·{' '}
            <span className="font-semibold">{fmtNum(selectedPeso, 1)} kg</span> no total
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedAmarrados(new Set())}
              className="px-4 py-2 rounded-md border text-[13px] font-semibold"
              style={{ borderColor: 'var(--border-soft)', color: 'var(--text)' }}
            >
              Limpar seleção
            </button>
            <button
              onClick={openReserveForSelected}
              className="px-4 py-2 rounded-md text-[13px] font-semibold text-white"
              style={{ background: 'var(--elinox)' }}
            >
              Reservar selecionados
            </button>
          </div>
        </div>
      )}

      <ReserveModal groups={reserveGroups} onClose={() => setReserveGroups(null)} onConfirm={handleReserveConfirm} />
      <RelatorioModal open={relatorioOpen} items={items} profile={profile} onClose={() => setRelatorioOpen(false)} onError={(m) => showToast(m, 'error')} />
      <ConfirmModal
        action={confirmState?.action}
        payload={confirmState?.payload}
        onClose={() => setConfirmState(null)}
        onConfirm={(action, payload) => (action === 'delete' ? handleDeleteItem(payload) : handleGroupAction(action, payload))}
      />
      <ItemFormModal
        open={formOpen}
        item={formItem}
        proximoAmarrado={proximoAmarradoSugerido(items)}
        onClose={() => { setFormOpen(false); setFormItem(null); }}
        onSave={handleSaveForm}
      />

      {toast && (
        <div
          className="fixed bottom-24 left-1/2 -translate-x-1/2 px-5 py-3 rounded-lg text-white text-sm font-medium z-[200]"
          style={{
            background: 'var(--bg-mid)',
            color: 'var(--text)',
            boxShadow: 'var(--shadow-lg)',
            borderLeft: `4px solid ${toast.type === 'error' ? 'var(--red)' : 'var(--green)'}`
          }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
