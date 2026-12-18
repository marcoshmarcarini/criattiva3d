'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { formatarPreco } from '@/lib/loja';
import {
  ROTULOS_STATUS,
  carregarLinhasVendas,
  type LinhaVenda,
} from '@/lib/vendas-admin';

const CORES_STATUS: Record<string, string> = {
  pago: 'var(--menta-forte)',
  manual: 'var(--menta)',
  aguardando_pagamento: 'var(--rosa)',
  pendente: 'var(--lavanda)',
  sem_pagamento_online: 'var(--lavanda-forte)',
  recusado: 'var(--rosa-forte)',
};

const diaIso = (data: Date) =>
  `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(
    data.getDate(),
  ).padStart(2, '0')}`;

/**
 * Gráficos de vendas do dashboard: barras por dia, receita por status e
 * top produtos. CSS/SVG próprio, sem biblioteca. Dados reais de
 * pedidos_loja + lançamentos manuais (ver lib/vendas-admin).
 */
export default function GraficosVendas() {
  const [linhas, setLinhas] = useState<LinhaVenda[] | null>(null);
  const [erro, setErro] = useState('');
  const [periodo, setPeriodo] = useState<14 | 30>(14);

  useEffect(() => {
    carregarLinhasVendas()
      .then(setLinhas)
      .catch(() =>
        setErro('Não foi possível ler as vendas para os gráficos.'),
      );
  }, []);

  const dados = useMemo(() => {
    const hoje = new Date();
    const dias: { dia: string; rotulo: string; valor: number }[] = [];
    for (let i = periodo - 1; i >= 0; i--) {
      const data = new Date(hoje);
      data.setDate(hoje.getDate() - i);
      dias.push({
        dia: diaIso(data),
        rotulo: data.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
        }),
        valor: 0,
      });
    }
    const primeiroDia = dias[0].dia;
    const doPeriodo = (linhas ?? []).filter(
      (l) => l.dataIso.slice(0, 10) >= primeiroDia,
    );
    const validas = doPeriodo.filter((l) => l.status !== 'recusado');

    for (const linha of validas) {
      const alvo = dias.find((d) => d.dia === linha.dataIso.slice(0, 10));
      if (alvo) alvo.valor += linha.total;
    }

    const porStatus = new Map<string, number>();
    for (const linha of doPeriodo) {
      porStatus.set(linha.status, (porStatus.get(linha.status) ?? 0) + linha.total);
    }

    const porProduto = new Map<string, { quantidade: number; receita: number }>();
    for (const linha of validas) {
      for (const item of linha.itens) {
        const atual = porProduto.get(item.nome) ?? { quantidade: 0, receita: 0 };
        atual.quantidade += item.quantidade;
        atual.receita += item.quantidade * item.precoUnitario;
        porProduto.set(item.nome, atual);
      }
    }

    return {
      dias,
      maiorDia: Math.max(...dias.map((d) => d.valor), 0),
      status: [...porStatus.entries()]
        .map(([status, valor]) => ({ status, valor }))
        .sort((a, b) => b.valor - a.valor),
      maiorStatus: Math.max(...porStatus.values(), 0),
      topProdutos: [...porProduto.entries()]
        .map(([nome, v]) => ({ nome, ...v }))
        .sort((a, b) => b.quantidade - a.quantidade || b.receita - a.receita)
        .slice(0, 5),
      totalVendido: validas.reduce((s, l) => s + l.total, 0),
      totalRecebido: doPeriodo
        .filter((l) => l.recebido)
        .reduce((s, l) => s + l.total, 0),
      quantidade: validas.length,
    };
  }, [linhas, periodo]);

  if (erro) return <p className="erro">{erro}</p>;
  if (linhas === null) return <p className="vazio">Carregando gráficos…</p>;

  return (
    <section aria-label="Gráficos de vendas">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <h2 style={{ margin: 0 }}>Vendas — últimos {periodo} dias</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          {([14, 30] as const).map((opcao) => (
            <button
              key={opcao}
              type="button"
              className={`botao ${periodo === opcao ? 'secundario' : 'fantasma'}`}
              onClick={() => setPeriodo(opcao)}
            >
              {opcao} dias
            </button>
          ))}
          <Link href="/admin/vendas" className="botao">
            Tabela de vendas
          </Link>
        </div>
      </div>

      <div className="cards" style={{ marginTop: 16 }}>
        <div className="card rosa">
          <p className="rotulo">Vendido no período</p>
          <p className="valor">{formatarPreco(dados.totalVendido)}</p>
        </div>
        <div className="card menta">
          <p className="rotulo">Recebido no período</p>
          <p className="valor">{formatarPreco(dados.totalRecebido)}</p>
        </div>
        <div className="card lavanda">
          <p className="rotulo">Vendas no período</p>
          <p className="valor">{dados.quantidade}</p>
        </div>
      </div>

      {linhas.length === 0 ? (
        <p className="vazio">
          Nenhuma venda ainda. Quando o primeiro pedido entrar na loja ou você
          lançar uma venda manual, os gráficos aparecem aqui. 🎄
        </p>
      ) : (
        <div className="graficos-grid">
          <div className="secao" style={{ marginBottom: 0 }}>
            <h2>Vendas por dia</h2>
            <div
              className="barras"
              role="img"
              aria-label={`Barras de receita diária dos últimos ${periodo} dias`}
            >
              {dados.dias.map((dia) => (
                <div className="barra-col" key={dia.dia} title={`${dia.rotulo}: ${formatarPreco(dia.valor)}`}>
                  {dia.valor > 0 && (
                    <span className="barra-valor">
                      {Math.round(dia.valor)}
                    </span>
                  )}
                  <div
                    className="barra"
                    style={{
                      height:
                        dados.maiorDia > 0
                          ? `${Math.max((dia.valor / dados.maiorDia) * 100, dia.valor > 0 ? 4 : 1)}%`
                          : '1%',
                    }}
                  />
                  <span className="barra-mes">{dia.rotulo}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="secao" style={{ marginBottom: 0 }}>
            <h2>Receita por status</h2>
            {dados.status.length === 0 ? (
              <p className="vazio">Sem vendas no período.</p>
            ) : (
              dados.status.map(({ status, valor }) => (
                <div key={status} style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 10,
                      fontSize: '0.9rem',
                    }}
                  >
                    <span>{ROTULOS_STATUS[status] ?? status}</span>
                    <strong>{formatarPreco(valor)}</strong>
                  </div>
                  <div className="barra-horizontal-fundo">
                    <div
                      className="barra-horizontal"
                      style={{
                        width:
                          dados.maiorStatus > 0
                            ? `${(valor / dados.maiorStatus) * 100}%`
                            : '0%',
                        background: CORES_STATUS[status] ?? 'var(--lavanda)',
                      }}
                    />
                  </div>
                </div>
              ))
            )}

            <h2 style={{ marginTop: 22 }}>Top produtos</h2>
            {dados.topProdutos.length === 0 ? (
              <p className="vazio">Sem produtos vendidos no período.</p>
            ) : (
              <ol style={{ margin: 0, paddingLeft: 22 }}>
                {dados.topProdutos.map((produto) => (
                  <li key={produto.nome} style={{ marginBottom: 6 }}>
                    {produto.nome} — <strong>{produto.quantidade} un.</strong>{' '}
                    <small>({formatarPreco(produto.receita)})</small>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
