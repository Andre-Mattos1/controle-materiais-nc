import { fmtDate, fmtNum } from './utils';
import { agruparPedidos, calcularTotais, ordenarPorAmarrado, materialDe, materialLabel } from './relatorios';

const AZUL = [25, 169, 218];
const CINZA = [243, 245, 247];

function dataBR(iso) {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function periodoTexto(de, ate) {
  if (!de && !ate) return 'Todo o período';
  if (de && ate) return `${dataBR(de)} a ${dataBR(ate)}`;
  return de ? `A partir de ${dataBR(de)}` : `Até ${dataBR(ate)}`;
}

function nomeArquivo(tipo, de, ate, ext) {
  const hoje = new Date().toISOString().slice(0, 10);
  if (tipo === 'vendidos') {
    const per = de || ate ? `_${de || 'inicio'}_a_${ate || 'hoje'}` : '';
    return `pedidos-gerados${per}.${ext}`;
  }
  return `estoque-a-revender_${hoje}.${ext}`;
}

function baixar(blob, nome) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Peso do amarrado aparece só na 1ª linha de cada amarrado (o dado é do pacote inteiro),
// assim a coluna pode ser somada sem contar em dobro.
function linhasItens(itens) {
  const vistos = new Set();
  return ordenarPorAmarrado(itens).map((it) => {
    const primeiro = !vistos.has(it.amarrado);
    vistos.add(it.amarrado);
    return {
      material: materialLabel(materialDe(it)),
      amarrado: it.amarrado,
      codigo: it.codigo,
      descricao: it.descricao,
      liga: it.liga || '',
      acabamento: it.acabamento || '',
      metros: it.qtde_m === null || it.qtde_m === undefined || it.qtde_m === '' ? null : Number(it.qtde_m),
      peso: primeiro ? Number(it.peso) || 0 : null
    };
  });
}

// ---------------------------------------------------------------- PDF
// Alinha à direita as colunas numéricas também no cabeçalho e no rodapé da tabela
function alinhaDireita(...cols) {
  return (data) => {
    if (cols.includes(data.column.index)) data.cell.styles.halign = 'right';
  };
}

export async function gerarPDF({ tipo, itens, de, ate, usuario }) {
  const { jsPDF } = await import('jspdf');
  const { autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const largura = doc.internal.pageSize.getWidth();
  const titulo = tipo === 'vendidos' ? 'Pedidos gerados (vendidos)' : 'Estoque a revender (disponível)';
  const totais = calcularTotais(itens);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('ELINOX · Materiais não conformes', 14, 14);
  doc.setFontSize(12);
  doc.text(titulo, 14, 21);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const sub = [];
  if (tipo === 'vendidos') sub.push(`Emissão (aprovação): ${periodoTexto(de, ate)}`);
  sub.push(`Gerado em ${fmtDate(new Date().toISOString())}${usuario ? ` por ${usuario}` : ''}`);
  doc.text(sub.join('   ·   '), 14, 27);

  const estiloBase = {
    styles: { fontSize: 8, cellPadding: 1.6 },
    headStyles: { fillColor: AZUL, textColor: 255 },
    alternateRowStyles: { fillColor: CINZA },
    margin: { left: 14, right: 14 }
  };

  let y = 32;

  if (tipo === 'vendidos') {
    const pedidos = agruparPedidos(itens);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`Resumo dos pedidos (${pedidos.length})`, 14, y);
    autoTable(doc, {
      ...estiloBase,
      startY: y + 2,
      head: [['Emissão', 'Cliente / Pedido', 'Reservado por', 'Amarrados', 'Metros', 'Peso (kg)']],
      body: pedidos.map((p) => [
        fmtDate(p.dataVendido),
        p.clientePedido,
        p.reservadoPor,
        p.qtdAmarrados,
        fmtNum(p.metros, 2),
        fmtNum(p.peso, 1)
      ]),
      foot: [['', 'Total', '', totais.geral.amarrados, fmtNum(totais.geral.metros, 2), fmtNum(totais.geral.peso, 1)]],
      footStyles: { fillColor: [40, 40, 40], textColor: 255 },
      didParseCell: alinhaDireita(3, 4, 5)
    });

    pedidos.forEach((p) => {
      doc.addPage();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(p.clientePedido, 14, 16);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(
        `Emissão: ${fmtDate(p.dataVendido)}   ·   Reservado por: ${p.reservadoPor || '-'}   ·   ${p.qtdAmarrados} amarrado(s)   ·   ${fmtNum(p.metros, 2)} m   ·   ${fmtNum(p.peso, 1)} kg`,
        14,
        22
      );
      tabelaItens(doc, autoTable, estiloBase, linhasItens(p.itens), 26);
    });
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`Itens (${itens.length}) em ${totais.geral.amarrados} amarrado(s)`, 14, y);
    tabelaItens(doc, autoTable, estiloBase, linhasItens(itens), y + 2);
  }

  // ---- Totais por material (última página)
  doc.addPage();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Totais por material', 14, 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    tipo === 'vendidos' ? `Pedidos gerados · ${periodoTexto(de, ate)}` : 'Estoque disponível para revenda',
    14,
    22
  );

  const rodapeGeral = (primeiraColunas) => [
    [...primeiraColunas, totais.geral.amarrados, totais.geral.itens, fmtNum(totais.geral.metros, 2), fmtNum(totais.geral.peso, 1)]
  ];

  autoTable(doc, {
    ...estiloBase,
    startY: 26,
    head: [['Material', 'Amarrados', 'Itens', 'Metros', 'Peso (kg)']],
    body: totais.categorias.map((c) => [c.categoriaLabel, c.amarrados, c.itens, fmtNum(c.metros, 2), fmtNum(c.peso, 1)]),
    foot: rodapeGeral(['TOTAL']),
    footStyles: { fillColor: [40, 40, 40], textColor: 255 },
    didParseCell: alinhaDireita(1, 2, 3, 4)
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Detalhe por material e liga', 14, doc.lastAutoTable.finalY + 10);
  autoTable(doc, {
    ...estiloBase,
    startY: doc.lastAutoTable.finalY + 12,
    head: [['Material', 'Liga', 'Amarrados', 'Itens', 'Metros', 'Peso (kg)']],
    body: totais.ligas.map((c) => [c.categoriaLabel, c.liga, c.amarrados, c.itens, fmtNum(c.metros, 2), fmtNum(c.peso, 1)]),
    foot: rodapeGeral(['TOTAL', '']),
    footStyles: { fillColor: [40, 40, 40], textColor: 255 },
    didParseCell: alinhaDireita(2, 3, 4, 5)
  });

  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.text(
    doc.splitTextToSize(
      'Obs.: "-" em metros = material cadastrado sem metragem (ex.: barras). O peso é do amarrado e, quando ele mistura materiais, é dividido proporcionalmente à metragem. "Amarrados" por material pode somar mais que o total geral.',
      largura - 28
    ),
    14,
    doc.lastAutoTable.finalY + 8
  );

  // Rodapé com paginação
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120);
    doc.text(`Página ${i} de ${total}`, largura - 14, doc.internal.pageSize.getHeight() - 6, { align: 'right' });
    doc.setTextColor(0);
  }

  baixar(doc.output('blob'), nomeArquivo(tipo, de, ate, 'pdf'));
}

function tabelaItens(doc, autoTable, estiloBase, linhas, startY) {
  autoTable(doc, {
    ...estiloBase,
    startY,
    head: [['Amarrado', 'Código', 'Descrição', 'Liga', 'Acabamento', 'Qtde (m)', 'Peso amarrado (kg)']],
    body: linhas.map((l) => [
      l.amarrado,
      l.codigo,
      l.descricao,
      l.liga,
      l.acabamento,
      fmtNum(l.metros, 2),
      l.peso === null ? '' : fmtNum(l.peso, 1)
    ]),
    columnStyles: { 2: { cellWidth: 100 } },
    didParseCell: alinhaDireita(5, 6),
    showHead: 'everyPage'
  });
}

// ---------------------------------------------------------------- Excel
export async function gerarExcel({ tipo, itens, de, ate, usuario }) {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = usuario || 'Controle de Materiais NC';
  wb.created = new Date();

  const totais = calcularTotais(itens);

  function estilizaCabecalho(ws) {
    const row = ws.getRow(1);
    row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF19A9DA' } };
    ws.views = [{ state: 'frozen', ySplit: 1 }];
  }

  if (tipo === 'vendidos') {
    const pedidos = agruparPedidos(itens);

    const wsP = wb.addWorksheet('Pedidos');
    wsP.columns = [
      { header: 'Emissão', key: 'data', width: 18 },
      { header: 'Cliente / Pedido', key: 'pedido', width: 38 },
      { header: 'Reservado por', key: 'por', width: 22 },
      { header: 'Amarrados', key: 'amarrados', width: 12 },
      { header: 'Metros', key: 'metros', width: 12, style: { numFmt: '#,##0.00' } },
      { header: 'Peso (kg)', key: 'peso', width: 12, style: { numFmt: '#,##0.0' } }
    ];
    pedidos.forEach((p) =>
      wsP.addRow({
        data: p.dataVendido ? new Date(p.dataVendido) : null,
        pedido: p.clientePedido,
        por: p.reservadoPor,
        amarrados: p.qtdAmarrados,
        metros: p.metros,
        peso: p.peso
      })
    );
    wsP.getColumn('data').numFmt = 'dd/mm/yyyy hh:mm';
    if (pedidos.length) {
      const n = pedidos.length + 1;
      const t = wsP.addRow({
        pedido: 'TOTAL',
        amarrados: { formula: `SUM(D2:D${n})`, result: totais.geral.amarrados },
        metros: { formula: `SUM(E2:E${n})`, result: totais.geral.metros },
        peso: { formula: `SUM(F2:F${n})`, result: totais.geral.peso }
      });
      t.font = { bold: true };
    }
    estilizaCabecalho(wsP);

    const wsI = wb.addWorksheet('Itens');
    wsI.columns = colunasItens(true);
    pedidos.forEach((p) =>
      linhasItens(p.itens).forEach((l) =>
        wsI.addRow({
          data: p.dataVendido ? new Date(p.dataVendido) : null,
          pedido: p.clientePedido,
          ...l
        })
      )
    );
    wsI.getColumn('data').numFmt = 'dd/mm/yyyy hh:mm';
    wsI.autoFilter = { from: 'A1', to: { row: 1, column: wsI.columns.length } };
    estilizaCabecalho(wsI);
  } else {
    const wsI = wb.addWorksheet('Itens');
    wsI.columns = colunasItens(false);
    linhasItens(itens).forEach((l) => wsI.addRow(l));
    wsI.autoFilter = { from: 'A1', to: { row: 1, column: wsI.columns.length } };
    estilizaCabecalho(wsI);
  }

  // ---- Totais por material
  const wsT = wb.addWorksheet('Totais por material');
  wsT.columns = [
    { header: 'Material', key: 'material', width: 22 },
    { header: 'Liga', key: 'liga', width: 12 },
    { header: 'Amarrados', key: 'amarrados', width: 12 },
    { header: 'Itens', key: 'itens', width: 10 },
    { header: 'Metros', key: 'metros', width: 14, style: { numFmt: '#,##0.00' } },
    { header: 'Peso (kg)', key: 'peso', width: 14, style: { numFmt: '#,##0.0' } }
  ];
  estilizaCabecalho(wsT);
  totais.categorias.forEach((c) =>
    wsT.addRow({ material: c.categoriaLabel, liga: 'Todas', amarrados: c.amarrados, itens: c.itens, metros: c.metros, peso: c.peso })
  );
  const fimCat = totais.categorias.length + 1;
  const linhaTotal = wsT.addRow({
    material: 'TOTAL',
    amarrados: totais.geral.amarrados,
    itens: { formula: `SUM(D2:D${fimCat})`, result: totais.geral.itens },
    metros: { formula: `SUM(E2:E${fimCat})`, result: totais.geral.metros },
    peso: { formula: `SUM(F2:F${fimCat})`, result: totais.geral.peso }
  });
  linhaTotal.font = { bold: true };

  wsT.addRow({});
  const cab = wsT.addRow(['Detalhe por material e liga']);
  cab.font = { bold: true };
  totais.ligas.forEach((c) =>
    wsT.addRow({ material: c.categoriaLabel, liga: c.liga, amarrados: c.amarrados, itens: c.itens, metros: c.metros, peso: c.peso })
  );
  wsT.addRow({});
  wsT.addRow([
    'Obs.: vazio em Metros = material cadastrado sem metragem (ex.: barras). O peso é do amarrado; quando ele mistura materiais, é dividido proporcionalmente à metragem. A coluna Amarrados por material pode somar mais que o total geral.'
  ]).font = { italic: true };

  const buffer = await wb.xlsx.writeBuffer();
  baixar(
    new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    nomeArquivo(tipo, de, ate, 'xlsx')
  );
}

function colunasItens(comPedido) {
  const base = [
    { header: 'Material', key: 'material', width: 12 },
    { header: 'Amarrado', key: 'amarrado', width: 11 },
    { header: 'Código', key: 'codigo', width: 10 },
    { header: 'Descrição', key: 'descricao', width: 60 },
    { header: 'Liga', key: 'liga', width: 8 },
    { header: 'Acabamento', key: 'acabamento', width: 14 },
    { header: 'Qtde (m)', key: 'metros', width: 11, style: { numFmt: '#,##0.00' } },
    { header: 'Peso do amarrado (kg)', key: 'peso', width: 22, style: { numFmt: '#,##0.0' } }
  ];
  if (!comPedido) return base;
  return [{ header: 'Emissão', key: 'data', width: 18 }, { header: 'Cliente / Pedido', key: 'pedido', width: 34 }, ...base];
}
