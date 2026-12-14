'use client';

import { useEffect, useState } from 'react';
import {
  excluirProduto,
  formatarReal,
  listarProdutos,
  salvarProduto,
  type Produto,
} from '@/lib/store';

export default function Produtos() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [novoNome, setNovoNome] = useState('');

  async function recarregar() {
    setProdutos(await listarProdutos());
  }

  useEffect(() => {
    recarregar()
      .catch(() => setErro('Não consegui carregar os produtos.'))
      .finally(() => setCarregando(false));
  }, []);

  function editar(id: string, campo: keyof Produto, valor: string) {
    setProdutos((atuais) =>
      atuais.map((p) =>
        p.id === id
          ? {
              ...p,
              [campo]:
                campo === 'custo' || campo === 'preco'
                  ? Number(valor) || 0
                  : valor,
            }
          : p,
      ),
    );
  }

  async function salvar(produto: Produto) {
    await salvarProduto(produto);
  }

  async function adicionar() {
    const nome = novoNome.trim();
    if (!nome) return;
    await salvarProduto({
      id: crypto.randomUUID(),
      nome,
      material: 'PLA',
      custo: 0,
      preco: 0,
    });
    setNovoNome('');
    await recarregar();
  }

  async function excluir(produto: Produto) {
    if (!window.confirm(`Excluir o produto ${produto.nome}?`)) return;
    await excluirProduto(produto.id);
    await recarregar();
  }

  if (carregando) return <p className="vazio">Carregando…</p>;

  return (
    <>
      <h1>Produtos</h1>
      <p className="subtitulo">
        Custo e preço de cada peça. Edite e clique em Salvar — os valores
        alimentam o lançamento de vendas.
      </p>
      {erro && <p className="erro">{erro}</p>}

      <section className="secao">
        <div className="tabela-wrap">
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Material</th>
                <th className="numero">Custo (R$)</th>
                <th className="numero">Preço (R$)</th>
                <th className="numero">Margem bruta</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((p) => {
                const margem =
                  p.preco > 0 ? ((p.preco - p.custo) / p.preco) * 100 : 0;
                return (
                  <tr key={p.id}>
                    <td style={{ minWidth: 220 }}>
                      <input
                        value={p.nome}
                        onChange={(e) => editar(p.id, 'nome', e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', border: '1px solid var(--lavanda)', borderRadius: 8, font: 'inherit' }}
                      />
                    </td>
                    <td>
                      <select
                        value={p.material}
                        onChange={(e) =>
                          editar(p.id, 'material', e.target.value)
                        }
                        style={{ padding: '8px 10px', border: '1px solid var(--lavanda)', borderRadius: 8, font: 'inherit' }}
                      >
                        <option>PLA</option>
                        <option>PETG</option>
                        <option>Outro</option>
                      </select>
                    </td>
                    <td className="numero">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={p.custo}
                        onChange={(e) => editar(p.id, 'custo', e.target.value)}
                        style={{ width: 100, padding: '8px 10px', border: '1px solid var(--lavanda)', borderRadius: 8, font: 'inherit', textAlign: 'right' }}
                      />
                    </td>
                    <td className="numero">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={p.preco}
                        onChange={(e) => editar(p.id, 'preco', e.target.value)}
                        style={{ width: 100, padding: '8px 10px', border: '1px solid var(--lavanda)', borderRadius: 8, font: 'inherit', textAlign: 'right' }}
                      />
                    </td>
                    <td className="numero">
                      {margem.toFixed(1).replace('.', ',')}%
                      <br />
                      <small>{formatarReal(p.preco - p.custo)}</small>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="botao secundario"
                        style={{ padding: '7px 16px' }}
                        onClick={() => salvar(p)}
                      >
                        Salvar
                      </button>{' '}
                      <button
                        type="button"
                        className="botao fantasma"
                        onClick={() => excluir(p)}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="acoes">
          <input
            value={novoNome}
            onChange={(e) => setNovoNome(e.target.value)}
            placeholder="Nome do novo produto"
            style={{ padding: '10px 12px', border: '1px solid var(--lavanda)', borderRadius: 10, font: 'inherit', minWidth: 240 }}
          />
          <button type="button" className="botao" onClick={adicionar}>
            Adicionar produto
          </button>
        </div>
      </section>
    </>
  );
}
