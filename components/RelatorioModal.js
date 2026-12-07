'use client';

import { useState, useMemo } from 'react';
import { fmtNum, fmtDate } from '../lib/utils';
import {
  filtrarVendidos,
  filtrarEstoque,
  calcularTotais,
  agruparPedidos,
  diagnosticoVendidos
} from '../lib/relatorios';

export default function RelatorioModal({ open, items, profile, onClose, onError }) {
  const isQualidade = profile?.role === 'qualidade';
  const [tipo, setTipo] = useState('estoque'); // 'estoque' | 'vendidos'
  const [de, setDe] = useState('');
  const [ate, setAte] = useState('');
  const [incluirSemData, setIncluirSemData] = useState(false);
  const [desmarcados, setDesmarcados] = useState(() => new Set());
  const [gerando, setGerando] = useState('');

  const tipoEfetivo = isQualidade ? tipo : 'estoque';
  const ehPedidos = tipoEfetivo === 'vendidos';

  const diag = useMemo(() => diagnosticoVendidos(items), [items]);

  // Pedidos do período (cada um com um checkbox)
  const pedidos = useMemo(
    () => (ehPedidos ? agruparPedidos(filtrarVendidos(items, de, ate, incluirSemData)) : []),
    [items, ehPedidos, de, ate, incluirSemData]
  );

  const selecionados = useMemo(() => {
    if (!ehPedidos) return filtrarEstoque(items);
    return pedidos.filter((p) => !desmarcados.has(p.id)).flatMap((p) => p.itens);
  }, [items, ehPedidos, pedidos, desmarcados]);

  const totais = useMemo(() => calcularTotais(selecionados), [selecionados]);

  if (!open) return null;

  function alterna(id) {
    const n = new Set(desmarcados);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setDesmarcados(n);
  }
  const marcarTodos = () => setDesmarcados(new Set());
  const desmarcarTodos = () => setDesmarcados(new Set(pedidos.map((p) => p.id)));

  async function gerar(formato) {
    if (selecionados.length === 0) return;
    setGerando(formato);
    try {
      const mod = await import('../lib/exportRelatorio');
      const args = { tipo: tipoEfetivo, itens: selecionados, de, ate, usuario: profile?.nome };
      if (formato === 'pdf') await mod.gerarPDF(args);
      else await mod.gerarExcel(args);
    } catch (e) {
      onError?.('Não foi possível gerar o arquivo: ' + (e?.message || e));
    } finally {
      setGerando('');
    }
  }

  const inputStyle = { background: 'var(--input-bg)', borderColor: 'var(--border-soft)', color: 'var(--text)' };
  const labelCls = 'block text-[11.5px] font-semibold uppercase tracking-wide mb-1.5';
  const tabBtn = (id, label) => (
    <button
      onClick={() => setTipo(id)}
      className="flex-1 px-3 py-2 rounded-md text-[13px] font-semibold border"
      style={{
        borderColor: tipoEfetivo === id ? 'var(--elinox)' : 'var(--border-soft)',
        background: tipoEfetivo === id ? 'var(--elinox-glow)' : 'transparent',
        color: tipoEfetivo === id ? 'var(--elinox-dark)' : 'var(--text)'
      }}
    >
      {label}
    </button>
  );

  // Mensagem quando não há pedidos no filtro
  function mensagemVazia() {
    if (diag.vendidos === 0) {
      return (
        <>
          Nenhum pedido aprovado (vendido) no sistema ainda.
          {diag.reservados > 0 && ` Há ${diag.reservados} item(ns) reservado(s) aguardando aprovação do PCAC; eles entram aqui depois de aprovados.`}
        </>
      );
    }
    return (
      <>
        Há {diag.vendidos} item(ns) vendido(s), mas nenhum dentro do período escolhido.
        {diag.primeira && ` As emissões registradas vão de ${fmtDate(diag.primeira).split(' ')[0]} a ${fmtDate(diag.ultima).split(' ')[0]}.`}
        {diag.semData > 0 && !incluirSemData && ` ${diag.semData} item(ns) vendido(s) estão sem data de emissão; marque a opção abaixo para incluí-los.`}
      </>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center p-5 z-[100]" style={{ background: 'rgba(13,17,23,0.6)' }}>
      <div className="rounded-xl w-full max-w-[540px] p-6 max-h-[90vh] overflow-auto" style={{ background: 'var(--bg-card)', boxShadow: 'var(--shadow-lg)' }}>
        <h3 className="font-display font-bold text-xl mb-1">Relatórios</h3>
        <p className="text-[12.5px] mb-4 leading-snug" style={{ color: 'var(--text-dim)' }}>
          Gera PDF ou Excel com a lista completa e os totais por material no final.
        </p>

        {isQualidade && (
          <div className="flex gap-2 mb-4">
            {tabBtn('estoque', 'Estoque a revender')}
            {tabBtn('vendidos', 'Pedidos gerados')}
          </div>
        )}

        {ehPedidos && (
          <>
            <div className="flex gap-3 mb-2">
              <div className="flex-1">
                <label className={labelCls} style={{ color: 'var(--text-dim)' }}>Emissão de</label>
                <input type="date" value={de} onChange={(e) => setDe(e.target.value)} className="w-full px-3 py-2.5 rounded-md text-sm border outline-none" style={inputStyle} />
              </div>
              <div className="flex-1">
                <label className={labelCls} style={{ color: 'var(--text-dim)' }}>Até</label>
                <input type="date" value={ate} onChange={(e) => setAte(e.target.value)} className="w-full px-3 py-2.5 rounded-md text-sm border outline-none" style={inputStyle} />
              </div>
            </div>
            <p className="text-[11.5px] mb-3" style={{ color: 'var(--text-dim)' }}>
              A emissão é a data em que o PCAC aprovou o pedido. Em branco = todo o período.
            </p>

            {(de || ate) && diag.semData > 0 && (
              <label className="flex items-center gap-2 text-[12.5px] mb-3 cursor-pointer">
                <input type="checkbox" checked={incluirSemData} onChange={(e) => setIncluirSemData(e.target.checked)} />
                Incluir {diag.semData} item(ns) vendido(s) sem data de emissão
              </label>
            )}

            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11.5px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-dim)' }}>
                Pedidos ({pedidos.filter((p) => !desmarcados.has(p.id)).length} de {pedidos.length} selecionados)
              </span>
              {pedidos.length > 0 && (
                <span className="text-[12px]">
                  <button onClick={marcarTodos} className="underline mr-3" style={{ color: 'var(--elinox-dark)' }}>Marcar todos</button>
                  <button onClick={desmarcarTodos} className="underline" style={{ color: 'var(--elinox-dark)' }}>Nenhum</button>
                </span>
              )}
            </div>

            {pedidos.length === 0 ? (
              <div className="rounded-md p-3 mb-4 text-[12.5px] border leading-snug" style={{ background: 'var(--bg-light)', borderColor: 'var(--border-soft)', color: 'var(--text-dim)' }}>
                {mensagemVazia()}
              </div>
            ) : (
              <div className="rounded-md mb-4 border max-h-[220px] overflow-auto" style={{ borderColor: 'var(--border-soft)' }}>
                {pedidos.map((p) => {
                  const marcado = !desmarcados.has(p.id);
                  return (
                    <label
                      key={p.id}
                      className="flex items-center gap-2.5 px-3 py-2 text-[12.5px] cursor-pointer border-b last:border-b-0"
                      style={{ borderColor: 'var(--border-soft)', background: marcado ? 'transparent' : 'var(--bg-light)', opacity: marcado ? 1 : 0.6 }}
                    >
                      <input type="checkbox" checked={marcado} onChange={() => alterna(p.id)} />
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold truncate">{p.clientePedido}</span>
                        <span className="block text-[11.5px]" style={{ color: 'var(--text-dim)' }}>
                          {p.dataVendido ? fmtDate(p.dataVendido) : 'sem data'} · {p.reservadoPor || '-'}
                        </span>
                      </span>
                      <span className="font-mono text-[11.5px] text-right whitespace-nowrap">
                        {p.qtdAmarrados} amarr. · {fmtNum(p.peso, 1)} kg
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </>
        )}

        <div className="rounded-md p-3 mb-4 text-[12.5px] border" style={{ background: 'var(--bg-light)', borderColor: 'var(--border-soft)' }}>
          {selecionados.length === 0 ? (
            <p style={{ color: 'var(--text-dim)' }}>{ehPedidos ? 'Nenhum pedido selecionado.' : 'Nenhum item disponível em estoque.'}</p>
          ) : (
            <>
              <p className="font-semibold mb-1.5">
                {totais.geral.itens} item(ns) · {totais.geral.amarrados} amarrado(s) · {fmtNum(totais.geral.metros, 2)} m · {fmtNum(totais.geral.peso, 1)} kg
              </p>
              {totais.categorias.map((c) => (
                <div key={c.categoria} className="flex justify-between py-0.5">
                  <span>{c.categoriaLabel}</span>
                  <span className="font-mono">{fmtNum(c.metros, 2)} m · {fmtNum(c.peso, 1)} kg</span>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2.5 rounded-md text-[13px] font-semibold border" style={{ borderColor: 'var(--border-soft)', color: 'var(--text)' }}>
            Fechar
          </button>
          <button
            onClick={() => gerar('xlsx')}
            disabled={!!gerando || selecionados.length === 0}
            className="px-4 py-2.5 rounded-md text-[13px] font-semibold text-white disabled:opacity-50"
            style={{ background: 'var(--green)' }}
          >
            {gerando === 'xlsx' ? 'Gerando...' : 'Baixar Excel'}
          </button>
          <button
            onClick={() => gerar('pdf')}
            disabled={!!gerando || selecionados.length === 0}
            className="px-4 py-2.5 rounded-md text-[13px] font-semibold text-white disabled:opacity-50"
            style={{ background: 'var(--elinox)' }}
          >
            {gerando === 'pdf' ? 'Gerando...' : 'Baixar PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
