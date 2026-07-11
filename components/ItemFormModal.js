'use client';

import { useState, useEffect } from 'react';

const BLANK = {
  codigo: '', descricao: '', categoria: 'QUADRADO', subtipo: '',
  dim1: '', dim2: '', parede: '', acabamento: 'POLIDO', liga: '',
  amarrado: '', qtde_m: '', peso: '', codigo_nc: '', saldo_nc: '', descricao_nc: ''
};

export default function ItemFormModal({ open, item, onClose, onSave }) {
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (item) {
      setForm({
        codigo: item.codigo || '', descricao: item.descricao || '',
        categoria: item.categoria || 'QUADRADO', subtipo: item.subtipo || '',
        dim1: item.dim1 ?? '', dim2: item.dim2 ?? '', parede: item.parede ?? '',
        acabamento: item.acabamento || 'POLIDO', liga: item.liga || '',
        amarrado: item.amarrado || '', qtde_m: item.qtde_m ?? '', peso: item.peso ?? '',
        codigo_nc: item.codigo_nc || '', saldo_nc: item.saldo_nc ?? '', descricao_nc: item.descricao_nc || ''
      });
    } else {
      setForm(BLANK);
    }
  }, [item, open]);

  if (!open) return null;

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSave() {
    if (!form.codigo.trim() || !form.descricao.trim()) return;
    setSaving(true);
    await onSave(item ? item.id : null, {
      ...form,
      dim1: form.dim1 === '' ? null : Number(form.dim1),
      dim2: form.dim2 === '' ? null : Number(form.dim2),
      qtde_m: form.qtde_m === '' ? null : Number(form.qtde_m),
      peso: form.peso === '' ? null : Number(form.peso),
      saldo_nc: form.saldo_nc === '' ? null : Number(form.saldo_nc),
      parede: form.parede === '' ? null : String(form.parede)
    });
    setSaving(false);
  }

  const inputCls = 'w-full px-3 py-2.5 border border-[#c2ccd2] rounded-md text-sm outline-none focus:border-[#4a6478]';
  const labelCls = 'block text-[11px] font-semibold text-[#5c6b76] uppercase tracking-wide mb-1.5';

  return (
    <div className="fixed inset-0 bg-[#10161d]/55 flex items-center justify-center p-5 z-[100]">
      <div className="bg-white rounded-xl w-full max-w-[600px] max-h-[88vh] overflow-auto p-6">
        <h3 className="font-display font-bold text-lg mb-1">{item ? 'Editar item' : 'Novo item não conforme'}</h3>
        <p className="text-[12.5px] text-[#5c6b76] mb-5">Preencha os dados do levantamento.</p>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls}>Código do material *</label>
            <input className={inputCls} value={form.codigo} onChange={(e) => set('codigo', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Categoria</label>
            <select className={inputCls} value={form.categoria} onChange={(e) => set('categoria', e.target.value)}>
              <option value="QUADRADO">Quadrado</option>
              <option value="RETANGULAR">Retangular</option>
              <option value="BARRA">Barra</option>
              <option value="SCH">Tubo SCH</option>
            </select>
          </div>
        </div>

        <div className="mb-3">
          <label className={labelCls}>Descrição do item *</label>
          <input className={inputCls} value={form.descricao} onChange={(e) => set('descricao', e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls}>Dimensional 1 (mm)</label>
            <input type="number" step="any" className={inputCls} value={form.dim1} onChange={(e) => set('dim1', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Dimensional 2 (mm)</label>
            <input type="number" step="any" className={inputCls} value={form.dim2} onChange={(e) => set('dim2', e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls}>Parede / Espessura</label>
            <input className={inputCls} value={form.parede} onChange={(e) => set('parede', e.target.value)} placeholder="Ex: 1.5 ou SCH-10" />
          </div>
          <div>
            <label className={labelCls}>Acabamento</label>
            <select className={inputCls} value={form.acabamento} onChange={(e) => set('acabamento', e.target.value)}>
              <option value="POLIDO">Polido</option>
              <option value="ESCOVADO">Escovado</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls}>Liga</label>
            <input className={inputCls} value={form.liga} onChange={(e) => set('liga', e.target.value)} placeholder="Ex: 304, 316L" />
          </div>
          <div>
            <label className={labelCls}>Nº do amarrado</label>
            <input className={inputCls} value={form.amarrado} onChange={(e) => set('amarrado', e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls}>Quantidade "M"</label>
            <input type="number" step="any" className={inputCls} value={form.qtde_m} onChange={(e) => set('qtde_m', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Peso (kg)</label>
            <input type="number" step="any" className={inputCls} value={form.peso} onChange={(e) => set('peso', e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls}>Código NC</label>
            <input className={inputCls} value={form.codigo_nc} onChange={(e) => set('codigo_nc', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Saldo NC</label>
            <input type="number" step="any" className={inputCls} value={form.saldo_nc} onChange={(e) => set('saldo_nc', e.target.value)} />
          </div>
        </div>

        <div className="mb-5">
          <label className={labelCls}>Descrição NC</label>
          <input className={inputCls} value={form.descricao_nc} onChange={(e) => set('descricao_nc', e.target.value)} />
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2.5 border border-[#c2ccd2] rounded-md text-[13px] font-semibold bg-white hover:bg-[#eef1f3]">
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !form.codigo.trim() || !form.descricao.trim()}
            className="px-4 py-2.5 rounded-md bg-[#161f29] text-white text-[13px] font-semibold hover:bg-[#2a3d4f] disabled:opacity-50"
          >
            {saving ? 'Salvando...' : 'Salvar item'}
          </button>
        </div>
      </div>
    </div>
  );
}
