'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { groupByAmarrado, initials } from '../lib/utils';
import SummaryCards from './SummaryCards';
import Filters from './Filters';
import AmarradoGroup from './AmarradoGroup';
import ReserveModal from './ReserveModal';
import ConfirmModal from './ConfirmModal';
import ItemFormModal from './ItemFormModal';

const PAGE_SIZE = 1000;

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null); // { nome, role } ou null (Vendas / visitante)
  const [filters, setFilters] = useState({ q: '', categoria: '', liga: '', acabamento: '', status: '' });

  const [reserveItem, setReserveItem] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // { action, item }
  const [formOpen, setFormOpen] = useState(false);
  const [formItem, setFormItem] = useState(null);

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

  // Busca todas as páginas — a API do Supabase limita a 1000 linhas por consulta
  const loadItems = useCallback(async () => {
    let all = [];
    let from = 0;
    while (true) {
      const { data, error } = await supabase
        .from('itens_nc')
        .select('*')
        .order('amarrado')
        .range(from, from + PAGE_SIZE - 1);
      if (error) break;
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

  async function logout() {
    await supabase.auth.signOut();
    setProfile(null);
  }

  async function logActivity(action, item, detail) {
    if (!profile) return; // ações anônimas (reserva) não gravam log — RLS não permite mesmo
    await supabase.from('activity_log').insert({
      user_name: profile.nome,
      role: profile.role,
      action,
      item_codigo: item?.codigo,
      detail
    });
  }

  // Reservar — disponível para qualquer visitante, sem login
  async function handleReserveConfirm(item, nome, cliente) {
    const { error } = await supabase
      .from('itens_nc')
      .update({
        status: 'reservado',
        reservado_por: nome,
        cliente_pedido: cliente,
        data_reserva: new Date().toISOString()
      })
      .eq('id', item.id);
    if (error) {
      showToast('Não foi possível reservar: ' + error.message, 'error');
      return;
    }
    setReserveItem(null);
    showToast('Item reservado para ' + cliente + '. Aguardando aprovação do PCAC.');
    loadItems();
  }

  async function handleConfirmAction(action, item) {
    let patch = {};
    let logMsg = '';

    if (action === 'approve') {
      patch = { status: 'vendido', data_vendido: new Date().toISOString() };
      logMsg = 'Aprovou reserva (vendido)';
    } else if (action === 'reject') {
      patch = { status: 'disponivel', reservado_por: null, cliente_pedido: null, data_reserva: null };
      logMsg = 'Recusou reserva';
    } else if (action === 'return') {
      patch = { status: 'disponivel', reservado_por: null, cliente_pedido: null, data_reserva: null, data_vendido: null };
      logMsg = 'Retornou ao estoque';
    }

    if (action === 'delete') {
      const { error } = await supabase.from('itens_nc').delete().eq('id', item.id);
      if (error) {
        showToast('Não foi possível excluir: ' + error.message, 'error');
        return;
      }
      await logActivity('Excluiu item', item, '');
      showToast('Item excluído.');
    } else {
      const { error } = await supabase.from('itens_nc').update(patch).eq('id', item.id);
      if (error) {
        showToast('Ação não permitida: ' + error.message, 'error');
        return;
      }
      await logActivity(logMsg, item, item.cliente_pedido || '');
      showToast('Ação realizada com sucesso.');
    }
    setConfirmAction(null);
    loadItems();
  }

  async function handleSaveForm(id, payload) {
    if (id) {
      const { error } = await supabase.from('itens_nc').update(payload).eq('id', id);
      if (error) {
        showToast('Não foi possível salvar: ' + error.message, 'error');
        return;
      }
      await logActivity('Editou item', payload, '');
      showToast('Item atualizado.');
    } else {
      const { error } = await supabase.from('itens_nc').insert(payload);
      if (error) {
        showToast('Não foi possível cadastrar: ' + error.message, 'error');
        return;
      }
      await logActivity('Cadastrou item', payload, '');
      showToast('Item cadastrado.');
    }
    setFormOpen(false);
    setFormItem(null);
    loadItems();
  }

  const filtered = items.filter((it) => {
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

  const groups = groupByAmarrado(filtered);

  if (loading) {
    return <div className="min-h-[400px] flex items-center justify-center text-[#5c6b76]">Carregando...</div>;
  }

  return (
    <div>
      <div className="bg-[#10161d] text-white px-6 py-4 flex items-center justify-between flex-wrap gap-3 border-b-[3px] border-[#e0982b]">
        <div>
          <p className="font-display font-bold text-[17px] leading-tight">Controle de Materiais Não Conformes</p>
          <p className="font-mono text-[10.5px] text-[#8fa5b5] uppercase tracking-wide mt-0.5">
            Levantamento · Tubos, barras e SCH
          </p>
        </div>

        {profile ? (
          <div className="flex items-center gap-2.5 bg-[#1d2a38] border border-[#2a3d4f] rounded-full pl-1.5 pr-3.5 py-1.5">
            <div className="w-7 h-7 rounded-full bg-[#e0982b] text-[#2b1c02] flex items-center justify-center font-display font-bold text-[11px]">
              {initials(profile.nome)}
            </div>
            <div className="leading-tight">
              <div className="text-[12.5px] font-semibold">{profile.nome}</div>
              <div className="text-[10px] text-[#8fa5b5] uppercase tracking-wide">{profile.role}</div>
            </div>
            <button onClick={logout} className="text-[11px] text-[#8fa5b5] underline hover:text-white ml-1">Sair</button>
          </div>
        ) : (
          <a href="/login" className="text-[12.5px] font-semibold bg-[#1d2a38] border border-[#2a3d4f] rounded-full px-4 py-2 hover:bg-[#2a3d4f]">
            Entrar (Qualidade / PCAC)
          </a>
        )}
      </div>

      <div className="max-w-[1240px] mx-auto px-6 py-6">
        <SummaryCards items={items} />
        <Filters
          items={items}
          filters={filters}
          setFilters={setFilters}
          profile={profile}
          onNewItem={() => { setFormItem(null); setFormOpen(true); }}
        />

        <p className="text-xs text-[#5c6b76] mb-2">
          {filtered.length} item(ns) em {groups.length} amarrado(s) · {items.length} no total
        </p>

        {groups.length === 0 && (
          <div className="text-center py-16 text-[#5c6b76] bg-white border border-[#dbe2e7] rounded-lg">
            Nenhum item encontrado com os filtros atuais.
          </div>
        )}

        {groups.map((g) => (
          <AmarradoGroup
            key={g.amarrado}
            group={g}
            profile={profile}
            onReserve={(it) => setReserveItem(it)}
            onAsk={(action, it) => setConfirmAction({ action, item: it })}
            onEdit={(it) => { setFormItem(it); setFormOpen(true); }}
          />
        ))}
      </div>

      <ReserveModal item={reserveItem} onClose={() => setReserveItem(null)} onConfirm={handleReserveConfirm} />
      <ConfirmModal
        action={confirmAction?.action}
        item={confirmAction?.item}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
      />
      <ItemFormModal
        open={formOpen}
        item={formItem}
        onClose={() => { setFormOpen(false); setFormItem(null); }}
        onSave={handleSaveForm}
      />

      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-lg text-white text-sm font-medium shadow-lg z-[200] ${
            toast.type === 'error' ? 'border-l-4 border-[#d0453a] bg-[#161f29]' : 'border-l-4 border-[#1f9d6b] bg-[#161f29]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
