export function fmtNum(n, digits = 0) {
  if (n === null || n === undefined || n === '') return '-';
  const num = Number(n);
  if (Number.isNaN(num)) return '-';
  return num.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function fmtDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function statusLabel(s) {
  if (s === 'disponivel') return 'Disponível';
  if (s === 'reservado') return 'Reservado';
  if (s === 'vendido') return 'Vendido';
  return s;
}

export function categoriaLabel(c) {
  if (c === 'QUADRADO') return 'Quadrado';
  if (c === 'RETANGULAR') return 'Retangular';
  if (c === 'BARRA') return 'Barra';
  if (c === 'SCH') return 'Tubo SCH';
  return c;
}

// Ordena "amarrados" numericamente quando possível, senão por texto
export function amarradoSort(a, b) {
  const na = Number(a);
  const nb = Number(b);
  const aIsNum = !Number.isNaN(na);
  const bIsNum = !Number.isNaN(nb);
  if (aIsNum && bIsNum) return na - nb;
  if (aIsNum) return -1;
  if (bIsNum) return 1;
  return String(a).localeCompare(String(b));
}

export function groupByAmarrado(items) {
  const groups = new Map();
  items.forEach((it) => {
    const key = it.amarrado || '(sem amarrado)';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(it);
  });
  return [...groups.entries()]
    .sort((a, b) => amarradoSort(a[0], b[0]))
    .map(([amarrado, itens]) => ({ amarrado, itens }));
}

export function initials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Sugere o próximo número de amarrado (etiqueta sequencial), baseado no
// maior número de amarrado numérico já cadastrado
export function proximoAmarradoSugerido(items) {
  let max = 0;
  items.forEach((it) => {
    const n = Number(it.amarrado);
    if (!Number.isNaN(n) && n > max) max = n;
  });
  return max > 0 ? String(max + 1) : '';
}

// O peso vem repetido em cada item do mesmo amarrado (é o peso do pacote
// inteiro). Para não contar errado, soma só um valor de peso por amarrado.
export function pesoTotalSemDuplicar(items) {
  const groups = groupByAmarrado(items);
  return groups.reduce((acc, g) => acc + (Number(g.itens[0]?.peso) || 0), 0);
}

// Conta quantos amarrados (pacotes) estão inteiramente disponíveis
export function amarradosDisponiveis(items) {
  const groups = groupByAmarrado(items);
  return groups.filter((g) => g.itens.every((it) => it.status === 'disponivel')).length;
}

// Agrupa itens reservados por cliente/pedido, juntando os amarrados de cada um
export function groupByPedido(items) {
  const reservados = items.filter((it) => it.status === 'reservado');
  const map = new Map();
  reservados.forEach((it) => {
    const key = it.cliente_pedido || '(sem pedido)';
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(it);
  });
  return [...map.entries()].map(([clientePedido, itens]) => {
    const amarrados = groupByAmarrado(itens);
    const peso = amarrados.reduce((acc, g) => acc + (Number(g.itens[0]?.peso) || 0), 0);
    const reservadoPor = itens[0]?.reservado_por;
    const dataReserva = itens[0]?.data_reserva;
    return { clientePedido, amarrados, peso, reservadoPor, dataReserva, itens };
  }).sort((a, b) => new Date(a.dataReserva || 0) - new Date(b.dataReserva || 0));
}

// Resumo agregado por Tipo de Material (categoria) + Liga
export function resumoPorTipoLiga(items) {
  const counts = new Map();
  const pesoPorAmarrado = new Map();
  const amarradoCombos = new Map();

  items.forEach((it) => {
    const key = `${it.categoria}|||${it.liga || 'N/A'}`;
    if (!counts.has(key)) {
      counts.set(key, { categoria: it.categoria, liga: it.liga || 'N/A', itens: 0, metragem: 0, amarrados: new Set() });
    }
    const c = counts.get(key);
    c.itens += 1;
    c.metragem += Number(it.qtde_m) || 0;
    c.amarrados.add(it.amarrado);

    if (!pesoPorAmarrado.has(it.amarrado)) pesoPorAmarrado.set(it.amarrado, Number(it.peso) || 0);
    if (!amarradoCombos.has(it.amarrado)) amarradoCombos.set(it.amarrado, new Set());
    amarradoCombos.get(it.amarrado).add(key);
  });

  const pesoPorKey = new Map();
  amarradoCombos.forEach((combos, amarrado) => {
    const peso = pesoPorAmarrado.get(amarrado) || 0;
    combos.forEach((key) => {
      pesoPorKey.set(key, (pesoPorKey.get(key) || 0) + peso);
    });
  });

  const rows = [...counts.entries()].map(([key, c]) => ({
    categoria: c.categoria,
    liga: c.liga,
    itens: c.itens,
    amarrados: c.amarrados.size,
    metragem: Math.round(c.metragem * 100) / 100,
    peso: Math.round((pesoPorKey.get(key) || 0) * 10) / 10
  })).sort((a, b) => a.categoria.localeCompare(b.categoria) || a.liga.localeCompare(b.liga));

  const totals = rows.reduce((acc, r) => ({
    itens: acc.itens + r.itens,
    amarrados: acc.amarrados + r.amarrados,
    metragem: acc.metragem + r.metragem,
    peso: acc.peso + r.peso
  }), { itens: 0, amarrados: 0, metragem: 0, peso: 0 });

  return { rows, totals };
}
