'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  formatarData,
  formatarReal,
  listarVendas,
  lucro,
  receita,
  type Venda,
} from '@/lib/store';
import { firebaseAtivo } from '@/lib/firebase';

function chaveMes(data: Date) {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
}

export default function Painel() {
  const [vendas, setVendas] = useState<Venda[] | null>(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    listarVendas()
      .then(setVendas)
      .catch(() => setErro('Não consegui carregar as vendas.'));
  }, []);

  const resumo = useMemo(() => {
    if (!vendas) return null;
    const agora = new Date();
    const mesAtual = chaveMes(agora);
    const doMes = vendas.filter((v) => v.data.startsWith(mesAtual));

    const porCanal = new Map<string, number>();
    for (const v of vendas) {
      porCanal.set(v.canal, (porCanal.get(v.canal) ?? 0) + receita(v));
    }

    const meses: { chave: string; rotulo: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(agora.getFullYear(), agora.getMonth() - i, 1);
      const chave = chaveMes(d);
      meses.push({
        chave,
        rotulo: d.toLocaleDateString('pt-BR', { month: 'short' }),
        total: vendas
          .filter((v) => v.data.startsWith(chave))
          .reduce((s, v) => s + receita(v), 0),
      });
    }

    return {
      receitaMes: doMes.reduce((s, v) => s + receita(v), 0),
      lucroMes: doMes.reduce((s, v) => s + lucro(v), 0),
      pedidosMes: doMes.length,
      ticketMedio: doMes.length
        ? doMes.reduce((s, v) => s + receita(v), 0) / doMes.length
        : 0,
      receitaTotal: vendas.reduce((s, v) => s + receita(v), 0),
      lucroTotal: vendas.reduce((s, v) => s + lucro(v), 0),
      porCanal: [...porCanal.entries()].sort((a, b) => b[1] - a[1]),
      meses,
      ultimas: vendas.slice(0, 8),
    };
  }, [vendas]);

  if (erro) return <p className="erro">{erro}</p>;
  if (!resumo) return <p className="vazio">Carregando…</p>;

  const maiorMes = Math.max(...resumo.meses.map((m) => m.total), 1);

  return (
    <>
      <h1>Painel de vendas</h1>
      <p className="subtitulo">
        {new Date().toLocaleDateString('pt-BR', {
          month: 'long',
          year: 'numeric',
        })}
      </p>

      {!firebaseAtivo && (
        <div className="aviso">
          Modo local: os dados ficam salvos neste navegador. Para sincronizar
          entre celular e computador, conecte seu Firebase (instruções no
          README do projeto).
        </div>
      )}

      <div className="cards">
        <div className="card rosa">
          <p className="rotulo">Receita do mês</p>
          <p className="valor">{formatarReal(resumo.receitaMes)}</p>
        </div>
        <div className="card menta">
          <p className="rotulo">Lucro do mês</p>
          <p className="valor">{formatarReal(resumo.lucroMes)}</p>
        </div>
        <div className="card lavanda">
          <p className="rotulo">Pedidos no mês</p>
          <p className="valor">{resumo.pedidosMes}</p>
        </div>
        <div className="card rosa">
          <p className="rotulo">Ticket médio</p>
          <p className="valor">{formatarReal(resumo.ticketMedio)}</p>
        </div>
      </div>

      <section className="secao">
        <h2>Receita dos últimos 6 meses</h2>
        <div className="barras">
          {resumo.meses.map((mes) => (
            <div className="barra-col" key={mes.chave}>
              <span className="barra-valor">
                {mes.total > 0 ? formatarReal(mes.total) : ''}
              </span>
              <div
                className="barra"
                style={{ height: `${(mes.total / maiorMes) * 100}%` }}
              />
              <span className="barra-mes">{mes.rotulo}</span>
            </div>
          ))}
        </div>
      </section>

      {resumo.porCanal.length > 0 && (
        <section className="secao">
          <h2>Receita por canal (total)</h2>
          <div className="tabela-wrap">
            <table>
              <tbody>
                {resumo.porCanal.map(([canal, total]) => (
                  <tr key={canal}>
                    <td>
                      <span className="etiqueta">{canal}</span>
                    </td>
                    <td className="numero">{formatarReal(total)}</td>
                  </tr>
                ))}
                <tr>
                  <td>
                    <strong>Total geral</strong>
                  </td>
                  <td className="numero">
                    <strong>{formatarReal(resumo.receitaTotal)}</strong>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Lucro total</strong>
                  </td>
                  <td className="numero positivo">
                    {formatarReal(resumo.lucroTotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="secao">
        <h2>Últimas vendas</h2>
        {resumo.ultimas.length === 0 ? (
          <p className="vazio">
            Nenhuma venda lançada ainda.{' '}
            <Link href="/vendas">Lançar a primeira venda</Link>
          </p>
        ) : (
          <div className="tabela-wrap">
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Produto</th>
                  <th>Canal</th>
                  <th className="numero">Receita</th>
                  <th className="numero">Lucro</th>
                </tr>
              </thead>
              <tbody>
                {resumo.ultimas.map((v) => (
                  <tr key={v.id}>
                    <td>{formatarData(v.data)}</td>
                    <td>{v.produto}</td>
                    <td>
                      <span className="etiqueta">{v.canal}</span>
                    </td>
                    <td className="numero">{formatarReal(receita(v))}</td>
                    <td
                      className={`numero ${lucro(v) >= 0 ? 'positivo' : 'negativo'}`}
                    >
                      {formatarReal(lucro(v))}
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
