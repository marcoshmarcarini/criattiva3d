'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CANAIS,
  adicionarVenda,
  excluirVenda,
  formatarData,
  formatarReal,
  listarProdutos,
  listarVendas,
  lucro,
  receita,
  type Canal,
  type Produto,
  type Venda,
} from '@/lib/store';

const hoje = () => new Date().toISOString().slice(0, 10);

export default function Vendas() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const [data, setData] = useState(hoje());
  const [produtoNome, setProdutoNome] = useState('');
  const [canal, setCanal] = useState<Canal>('Mercado Livre');
  const [quantidade, setQuantidade] = useState(1);
  const [precoUnitario, setPrecoUnitario] = useState('');
  const [taxa, setTaxa] = useState('');
  const [custoUnitario, setCustoUnitario] = useState('');
  const [observacao, setObservacao] = useState('');

  const [filtroMes, setFiltroMes] = useState('');
  const [filtroCanal, setFiltroCanal] = useState('');

  async function recarregar() {
    const [ps, vs] = await Promise.all([listarProdutos(), listarVendas()]);
    setProdutos(ps);
    setVendas(vs);
    if (ps.length && !produtoNome) selecionarProduto(ps[0], ps);
  }

  useEffect(() => {
    recarregar()
      .catch(() => setErro('Não consegui carregar os dados.'))
      .finally(() => setCarregando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selecionarProduto(produto: Produto, lista = produtos) {
    const achado = lista.find((p) => p.nome === produto.nome) ?? produto;
    setProdutoNome(achado.nome);
    setPrecoUnitario(String(achado.preco));
    setCustoUnitario(String(achado.custo));
  }

  async function lancar(evento: FormEvent) {
    evento.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      await adicionarVenda({
        data,
        produto: produtoNome.trim(),
        canal,
        quantidade: Math.max(1, quantidade),
        precoUnitario: Number(precoUnitario) || 0,
        taxa: Number(taxa) || 0,
        custoUnitario: Number(custoUnitario) || 0,
        observacao: observacao.trim() || undefined,
      });
      setTaxa('');
      setObservacao('');
      setQuantidade(1);
      await recarregar();
    } catch {
      setErro('Não consegui salvar a venda. Tente de novo.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(venda: Venda) {
    if (!window.confirm(`Excluir a venda de ${venda.produto}?`)) return;
    await excluirVenda(venda.id);
    await recarregar();
  }

  const meses = useMemo(
    () => [...new Set(vendas.map((v) => v.data.slice(0, 7)))].sort().reverse(),
    [vendas],
  );

  const filtradas = vendas.filter(
    (v) =>
      (!filtroMes || v.data.startsWith(filtroMes)) &&
      (!filtroCanal || v.canal === filtroCanal),
  );

  const totais = {
    receita: filtradas.reduce((s, v) => s + receita(v), 0),
    lucro: filtradas.reduce((s, v) => s + lucro(v), 0),
  };

  if (carregando) return <p className="vazio">Carregando…</p>;

  return (
    <>
      <h1>Vendas</h1>
      <p className="subtitulo">Lance cada pedido e acompanhe o lucro real.</p>
      {erro && <p className="erro">{erro}</p>}

      <section className="secao">
        <h2>Lançar venda</h2>
        <form onSubmit={lancar}>
          <div className="form-grid">
            <div className="campo">
              <label htmlFor="data">Data</label>
              <input
                id="data"
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="produto">Produto</label>
              <select
                id="produto"
                value={produtoNome}
                onChange={(e) => {
                  const p = produtos.find((x) => x.nome === e.target.value);
                  if (p) selecionarProduto(p);
                  else setProdutoNome(e.target.value);
                }}
              >
                {produtos.map((p) => (
                  <option key={p.id} value={p.nome}>
                    {p.nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="canal">Canal</label>
              <select
                id="canal"
                value={canal}
                onChange={(e) => setCanal(e.target.value as Canal)}
              >
                {CANAIS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="quantidade">Quantidade</label>
              <input
                id="quantidade"
                type="number"
                min={1}
                value={quantidade}
                onChange={(e) => setQuantidade(Number(e.target.value))}
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="preco">Preço unitário (R$)</label>
              <input
                id="preco"
                type="number"
                step="0.01"
                min="0"
                value={precoUnitario}
                onChange={(e) => setPrecoUnitario(e.target.value)}
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="taxa">Taxas + frete do pedido (R$)</label>
              <input
                id="taxa"
                type="number"
                step="0.01"
                min="0"
                value={taxa}
                onChange={(e) => setTaxa(e.target.value)}
                placeholder="0,00"
              />
            </div>
            <div className="campo">
              <label htmlFor="custo">Custo unitário (R$)</label>
              <input
                id="custo"
                type="number"
                step="0.01"
                min="0"
                value={custoUnitario}
                onChange={(e) => setCustoUnitario(e.target.value)}
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="obs">Observação (opcional)</label>
              <input
                id="obs"
                type="text"
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder="Ex.: pedido #123, cor verde-menta"
              />
            </div>
          </div>
          <div className="acoes">
            <button type="submit" className="botao" disabled={salvando}>
              {salvando ? 'Salvando…' : 'Lançar venda'}
            </button>
          </div>
        </form>
      </section>

      <section className="secao">
        <h2>Histórico</h2>
        <div className="form-grid" style={{ marginBottom: 16 }}>
          <div className="campo">
            <label htmlFor="filtro-mes">Mês</label>
            <select
              id="filtro-mes"
              value={filtroMes}
              onChange={(e) => setFiltroMes(e.target.value)}
            >
              <option value="">Todos os meses</option>
              {meses.map((mes) => (
                <option key={mes} value={mes}>
                  {new Date(`${mes}-02`).toLocaleDateString('pt-BR', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="filtro-canal">Canal</label>
            <select
              id="filtro-canal"
              value={filtroCanal}
              onChange={(e) => setFiltroCanal(e.target.value)}
            >
              <option value="">Todos os canais</option>
              {CANAIS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtradas.length === 0 ? (
          <p className="vazio">Nenhuma venda neste filtro.</p>
        ) : (
          <div className="tabela-wrap">
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Produto</th>
                  <th>Canal</th>
                  <th className="numero">Qtd.</th>
                  <th className="numero">Receita</th>
                  <th className="numero">Taxas</th>
                  <th className="numero">Lucro</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtradas.map((v) => (
                  <tr key={v.id}>
                    <td>{formatarData(v.data)}</td>
                    <td>
                      {v.produto}
                      {v.observacao && (
                        <>
                          <br />
                          <small>{v.observacao}</small>
                        </>
                      )}
                    </td>
                    <td>
                      <span className="etiqueta">{v.canal}</span>
                    </td>
                    <td className="numero">{v.quantidade}</td>
                    <td className="numero">{formatarReal(receita(v))}</td>
                    <td className="numero">{formatarReal(v.taxa)}</td>
                    <td
                      className={`numero ${lucro(v) >= 0 ? 'positivo' : 'negativo'}`}
                    >
                      {formatarReal(lucro(v))}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="botao fantasma"
                        onClick={() => excluir(v)}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={4}>
                    <strong>Total do filtro</strong>
                  </td>
                  <td className="numero">
                    <strong>{formatarReal(totais.receita)}</strong>
                  </td>
                  <td></td>
                  <td
                    className={`numero ${totais.lucro >= 0 ? 'positivo' : 'negativo'}`}
                  >
                    {formatarReal(totais.lucro)}
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
