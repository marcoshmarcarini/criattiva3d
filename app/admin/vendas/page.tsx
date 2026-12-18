'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { formatarPreco } from '@/lib/loja';
import {
  ROTULOS_STATUS,
  carregarLinhasVendas,
  type LinhaVenda,
} from '@/lib/vendas-admin';

const semAcento = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function formatarDataHora(iso: string, comHora: boolean) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return comHora
    ? data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : data.toLocaleDateString('pt-BR');
}

const numeroCsv = (valor: number) => valor.toFixed(2).replace('.', ',');

function celulaCsv(texto: string) {
  return `"${texto.replace(/"/g, '""')}"`;
}

/**
 * Tabela de vendas realizadas: pedidos da loja (pedidos_loja) +
 * lançamentos manuais do painel (users/{uid}/vendas), numa lista só.
 * Protegida pelo mesmo login (AuthGate) das outras telas do painel.
 */
export default function AdminVendasPage() {
  const [linhas, setLinhas] = useState<LinhaVenda[] | null>(null);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const [filtroOrigem, setFiltroOrigem] = useState('');
  const [dataDe, setDataDe] = useState('');
  const [dataAte, setDataAte] = useState('');

  useEffect(() => {
    carregarLinhasVendas()
      .then(setLinhas)
      .catch(() =>
        setErro(
          'Não foi possível ler as vendas. Confira a regra de pedidos_loja no Firestore (veja o README).',
        ),
      );
  }, []);

  const origens = useMemo(
    () => [...new Set((linhas ?? []).map((l) => l.origem))].sort(),
    [linhas],
  );

  const filtradas = useMemo(() => {
    const termo = semAcento(busca.trim());
    return (linhas ?? []).filter((linha) => {
      if (filtroStatus && linha.status !== filtroStatus) return false;
      if (filtroOrigem && linha.origem !== filtroOrigem) return false;
      const dia = linha.dataIso.slice(0, 10);
      if (dataDe && dia < dataDe) return false;
      if (dataAte && dia > dataAte) return false;
      if (!termo) return true;
      const texto = semAcento(
        [
          linha.cliente,
          linha.telefone,
          linha.ids,
          linha.observacao ?? '',
          ...linha.itens.map((i) => `${i.nome} ${i.cor ?? ''}`),
        ].join(' '),
      );
      return texto.includes(termo);
    });
  }, [linhas, busca, filtroStatus, filtroOrigem, dataDe, dataAte]);

  const totalVendido = filtradas
    .filter((l) => l.status !== 'recusado')
    .reduce((soma, l) => soma + l.total, 0);
  const totalRecebido = filtradas
    .filter((l) => l.recebido)
    .reduce((soma, l) => soma + l.total, 0);

  function exportarCsv() {
    const cabecalho = [
      'Data',
      'Cliente',
      'Telefone',
      'Itens',
      'Total (R$)',
      'Status',
      'Origem',
      'Observação',
      'ID do pedido',
    ];
    const registros = filtradas.map((linha) =>
      [
        formatarDataHora(linha.dataIso, linha.status !== 'manual'),
        linha.cliente,
        linha.telefone,
        linha.itens
          .map(
            (i) =>
              `${i.quantidade}x ${i.nome}${i.cor ? ` (${i.cor})` : ''} — R$ ${numeroCsv(i.precoUnitario)} un.`,
          )
          .join('; '),
        numeroCsv(linha.total),
        ROTULOS_STATUS[linha.status] ?? linha.status,
        linha.origem,
        linha.observacao ?? '',
        linha.ids,
      ]
        .map(celulaCsv)
        .join(';'),
    );
    // BOM para o Excel abrir com acentos; separador ; e decimal com vírgula
    const conteudo = '\uFEFF' + [cabecalho.map(celulaCsv).join(';'), ...registros].join('\r\n');
    const url = URL.createObjectURL(
      new Blob([conteudo], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `vendas-criattiva3d-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <h1>Vendas realizadas</h1>
      <p className="subtitulo">
        Pedidos da loja e lançamentos manuais numa tabela só.{' '}
        <Link href="/admin">Voltar ao admin</Link>
      </p>

      <div className="cards">
        <div className="card rosa">
          <p className="rotulo">Total vendido (filtro)</p>
          <p className="valor">{formatarPreco(totalVendido)}</p>
        </div>
        <div className="card menta">
          <p className="rotulo">Total recebido (filtro)</p>
          <p className="valor">{formatarPreco(totalRecebido)}</p>
        </div>
        <div className="card lavanda">
          <p className="rotulo">Vendas no filtro</p>
          <p className="valor">{filtradas.length}</p>
        </div>
      </div>
      <p className="subtitulo">
        “Vendido” soma tudo do filtro, menos recusados. “Recebido” soma pedidos
        pagos na loja e lançamentos manuais.
      </p>

      <section className="secao">
        <div className="form-grid" style={{ marginBottom: 16 }}>
          <div className="campo">
            <label htmlFor="busca-vendas">Buscar cliente, produto, telefone ou ID</label>
            <input
              id="busca-vendas"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Ex.: Maria, tampas, 99999"
            />
          </div>
          <div className="campo">
            <label htmlFor="filtro-status">Status</label>
            <select
              id="filtro-status"
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
            >
              <option value="">Todos os status</option>
              {Object.entries(ROTULOS_STATUS).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="filtro-origem">Origem</label>
            <select
              id="filtro-origem"
              value={filtroOrigem}
              onChange={(e) => setFiltroOrigem(e.target.value)}
            >
              <option value="">Todas as origens</option>
              {origens.map((origem) => (
                <option key={origem} value={origem}>
                  {origem}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="data-de">De</label>
            <input
              id="data-de"
              type="date"
              value={dataDe}
              onChange={(e) => setDataDe(e.target.value)}
            />
          </div>
          <div className="campo">
            <label htmlFor="data-ate">Até</label>
            <input
              id="data-ate"
              type="date"
              value={dataAte}
              onChange={(e) => setDataAte(e.target.value)}
            />
          </div>
        </div>

        <div className="acoes" style={{ marginTop: 0, marginBottom: 16 }}>
          <button
            type="button"
            className="botao secundario"
            onClick={exportarCsv}
            disabled={filtradas.length === 0}
          >
            Exportar CSV do filtro
          </button>
        </div>

        {erro && <p className="erro">{erro}</p>}
        {!erro && linhas === null && <p className="vazio">Carregando vendas…</p>}
        {linhas !== null && filtradas.length === 0 && (
          <p className="vazio">Nenhuma venda neste filtro.</p>
        )}

        {filtradas.length > 0 && (
          <div className="tabela-wrap">
            <table className="tabela-vendas">
              <thead>
                <tr>
                  <th>Data/hora</th>
                  <th>Cliente</th>
                  <th>Telefone</th>
                  <th>Itens</th>
                  <th className="numero">Total</th>
                  <th>Status</th>
                  <th>Origem</th>
                  <th>ID do pedido</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.map((linha) => (
                  <tr key={`${linha.origem}-${linha.id}`}>
                    <td>
                      {formatarDataHora(linha.dataIso, linha.status !== 'manual')}
                    </td>
                    <td>
                      {linha.cliente}
                      {linha.observacao && (
                        <>
                          <br />
                          <small>Obs.: {linha.observacao}</small>
                        </>
                      )}
                    </td>
                    <td>{linha.telefone}</td>
                    <td className="itens-venda">
                      {linha.itens.map((item, indice) => (
                        <div key={indice}>
                          {item.quantidade}x {item.nome}
                          {item.cor ? ` (${item.cor})` : ''} —{' '}
                          {formatarPreco(item.precoUnitario)} un.
                        </div>
                      ))}
                    </td>
                    <td className="numero">
                      <strong>{formatarPreco(linha.total)}</strong>
                    </td>
                    <td>
                      <span className="etiqueta">
                        {ROTULOS_STATUS[linha.status] ?? linha.status}
                      </span>
                    </td>
                    <td>{linha.origem}</td>
                    <td>
                      <small>{linha.ids}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
