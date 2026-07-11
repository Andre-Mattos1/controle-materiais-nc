'use client';

import { useState } from 'react';

const CONFIG = {
  approve: {
    title: 'Aprovar reserva',
    label: 'Aprovar',
    desc: (it) => `O item "${it.descricao}" (${it.codigo}) passará para Vendido, vinculado a ${it.cliente_pedido || '-'}. A partir daí, ele some da lista pra todo mundo — só a Qualidade consegue ver e retornar esse item.`
  },
  reject: {
    title: 'Recusar reserva',
    label: 'Recusar',
    desc: (it) => `O item "${it.descricao}" (${it.codigo}) voltará para Disponível. A reserva de ${it.cliente_pedido || '-'} será removida. Use em caso de pedido cancelado ou duplicado.`
  },
  return: {
    title: 'Retornar ao estoque',
    label: 'Retornar item',
    desc: (it) => `O item "${it.descricao}" (${it.codigo}) voltará para Disponível e volta a aparecer pra todo mundo.`
  },
  delete: {
    title: 'Excluir item',
    label: 'Excluir',
    desc: (it) => `O item "${it.descricao}" (${it.codigo}) será removido permanentemente. Esta ação não pode ser desfeita.`
  }
};

export default function ConfirmModal({ action, item, onClose, onConfirm }) {
  const [saving, setSaving] = useState(false);
  if (!action || !item) return null;
  const cfg = CONFIG[action];

  async function handleConfirm() {
    setSaving(true);
    await onConfirm(action, item);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 bg-[#10161d]/55 flex items-center justify-center p-5 z-[100]">
      <div className="bg-white rounded-xl w-full max-w-[420px] p-6">
        <h3 className="font-display font-bold text-lg mb-1">{cfg.title}</h3>
        <p className="text-[12.5px] text-[#5c6b76] mb-5 leading-snug">{cfg.desc(item)}</p>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2.5 border border-[#c2ccd2] rounded-md text-[13px] font-semibold bg-white hover:bg-[#eef1f3]">
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={saving}
            className="px-4 py-2.5 rounded-md bg-[#161f29] text-white text-[13px] font-semibold hover:bg-[#2a3d4f] disabled:opacity-50"
          >
            {saving ? 'Salvando...' : cfg.label}
          </button>
        </div>
      </div>
    </div>
  );
}
