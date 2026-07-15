'use client';

import { useState, useEffect } from 'react';

const BLANK = {
  codigo: '', descricao: '', categoria: 'QUADRADO', subtipo: '',
  dim1: '', dim2: '', parede: '', acabamento: 'POLIDO', liga: '',
  amarrado: '', qtde_m: '', peso: '', codigo_nc: '', saldo_nc: '', descricao_nc: ''
};

export default function ItemFormModal({ open, item, proximoAmarrado, onClose, onSave }) {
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
      setForm({ ...BLANK, amarrado: proximoAmarrado || '' });
    }
  }, [item, open, proximoAmarrado]);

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

  const inputCls = 'w-full px-3 py-2.5 rounded-md text-sm outline-none border';
  const inputStyle = { background: 'var(--input-bg)', borderColor: 'var(--border-soft)', color: 'var(--text)' };
  const labelCls = 'block text-[11px] font-semibold uppercase tracking-wide mb-1.5';
  const labelStyle = { color: 'var(--text-dim)' };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-5 z-[100]" style={{ background: 'rgba(13,17,23,0.6)' }}>
      <div className="rounded-xl w-full max-w-[600px] max-h-[88vh] overflow-auto p-6" style={{ background: 'var(--bg-card)', boxShadow: 'var(--shadow-lg)' }}>
        <h3 className="font-display font-bold text-xl mb-1">{item ? 'Editar item' : 'Novo item não conforme'}</h3>
        <p className="text-[12.5px] mb-5" style={{ color: 'var(--text-dim)' }}>Preencha os dados do levantamento.</p>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls} style={labelStyle}>Código do material *</label>
            <input className={inputCls} style={inputStyle} value={form.codigo} onChange={(e) => set('codigo', e.target.value)} />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>Categoria</label>
            <select className={inputCls} style={inputStyle} value={form.categoria} onChange={(e) => set('categoria', e.target.value)}>
              <option value="QUADRADO">Quadrado</option>
              <option value="RETANGULAR">Retangular</option>
              <option value="BARRA">Barra</option>
              <option value="SCH">Tubo SCH</option>
            </select>
          </div>
        </div>

        <div className="mb-3">
          <label className={labelCls} style={labelStyle}>Descrição do item *</label>
          <input className={inputCls} style={inputStyle} value={form.descricao} onChange={(e) => set('descricao', e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls} style={labelStyle}>Dimensional 1 (mm)</label>
            <input type="number" step="any" className={inputCls} style={inputStyle} value={form.dim1} onChange={(e) => set('dim1', e.target.value)} />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>Dimensional 2 (mm)</label>
            <input type="number" step="any" className={inputCls} style={inputStyle} value={form.dim2} onChange={(e) => set('dim2', e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls} style={labelStyle}>Parede / Espessura</label>
            <input className={inputCls} style={inputStyle} value={form.parede} onChange={(e) => set('parede', e.target.value)} placeholder="Ex: 1.5 ou SCH-10" />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>Acabamento</label>
            <select className={inputCls} style={inputStyle} value={form.acabamento} onChange={(e) => set('acabamento', e.target.value)}>
              <option value="POLIDO">Polido</option>
              <option value="ESCOVADO">Escovado</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls} style={labelStyle}>Liga</label>
            <input className={inputCls} style={inputStyle} value={form.liga} onChange={(e) => set('liga', e.target.value)} placeholder="Ex: 304, 316L" />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>Nº do amarrado</label>
            <input className={inputCls} style={inputStyle} value={form.amarrado} onChange={(e) => set('amarrado', e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls} style={labelStyle}>Quantidade "M"</label>
            <input type="number" step="any" className={inputCls} style={inputStyle} value={form.qtde_m} onChange={(e) => set('qtde_m', e.target.value)} />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>Peso (kg)</label>
            <input type="number" step="any" className={inputCls} style={inputStyle} value={form.peso} onChange={(e) => set('peso', e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className={labelCls} style={labelStyle}>Código NC</label>
            <input className={inputCls} style={inputStyle} value={form.codigo_nc} onChange={(e) => set('codigo_nc', e.target.value)} />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>Saldo NC</label>
            <input type="number" step="any" className={inputCls} style={inputStyle} value={form.saldo_nc} onChange={(e) => set('saldo_nc', e.target.value)} />
          </div>
        </div>

        <div className="mb-5">
          <label className={labelCls} style={labelStyle}>Descrição NC</label>
          <input className={inputCls} style={inputStyle} value={form.descricao_nc} onChange={(e) => set('descricao_nc', e.target.value)} />
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-md text-[13px] font-semibold border"
            style={{ borderColor: 'var(--border-soft)', color: 'var(--text)' }}
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !form.codigo.trim() || !form.descricao.trim()}
            className="px-4 py-2.5 rounded-md text-[13px] font-semibold text-white disabled:opacity-50"
            style={{ background: 'var(--elinox)' }}
          >
            {saving ? 'Salvando...' : 'Salvar item'}
          </button>
        </div>
      </div>
    </div>
  );
}
