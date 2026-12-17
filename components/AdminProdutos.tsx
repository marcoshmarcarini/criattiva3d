'use client';

import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import { db, firebaseAtivo } from '@/lib/firebase';
import { TODAS_CORES, formatarPreco } from '@/lib/loja';
import type { ProdutoAdmin } from '@/lib/produtos-loja';

const VAZIO = {
  nome: '',
  descricao: '',
  preco: '',
  imagem: '',
  categoria: 'Natal',
  ativo: true,
  cores: [] as string[],
};

/**
 * Cadastro de produtos extras da loja (coleção produtos_loja).
 * Imagem por URL: cole o link da foto da peça. Escrita só logado.
 */
export default function AdminProdutos() {
  const [produtos, setProdutos] = useState<ProdutoAdmin[]>([]);
  const [form, setForm] = useState(VAZIO);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState('');

  async function carregar() {
    if (!db) return;
    try {
      const snap = await getDocs(collection(db, 'produtos_loja'));
      setProdutos(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProdutoAdmin, 'id'>) })),
      );
    } catch {
      setMensagem(
        'Não foi possível ler produtos_loja. Confira a regra do Firestore no README.',
      );
    }
  }

  useEffect(() => {
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!firebaseAtivo) {
    return <p className="vazio">Firebase não configurado neste ambiente.</p>;
  }

  function alternarCor(cor: string) {
    setForm((f) => ({
      ...f,
      cores: f.cores.includes(cor) ? f.cores.filter((c) => c !== cor) : [...f.cores, cor],
    }));
  }

  async function salvar() {
    if (!db) return;
    const preco = Number(form.preco.replace(',', '.'));
    if (!form.nome.trim() || !Number.isFinite(preco) || preco <= 0) {
      setMensagem('Informe nome e preço válido.');
      return;
    }
    const dados = {
      nome: form.nome.trim(),
      descricao: form.descricao.trim(),
      preco,
      imagem: form.imagem.trim(),
      categoria: form.categoria.trim() || 'Novidades',
      ativo: form.ativo,
      cores: form.cores,
    };
    try {
      if (editandoId) {
        await setDoc(doc(db, 'produtos_loja', editandoId), dados, { merge: true });
      } else {
        await addDoc(collection(db, 'produtos_loja'), dados);
      }
      setForm(VAZIO);
      setEditandoId(null);
      setMensagem('Produto salvo. Ele já aparece na loja se estiver ativo.');
      carregar();
    } catch {
      setMensagem('Falha ao salvar. Confira a regra de produtos_loja no Firestore (README).');
    }
  }

  function editar(p: ProdutoAdmin) {
    setEditandoId(p.id);
    setForm({
      nome: p.nome,
      descricao: p.descricao ?? '',
      preco: String(p.preco).replace('.', ','),
      imagem: p.imagem ?? '',
      categoria: p.categoria ?? 'Natal',
      ativo: p.ativo,
      cores: p.cores ?? [],
    });
  }

  async function excluir(p: ProdutoAdmin) {
    if (!db || !window.confirm(`Excluir "${p.nome}" da loja?`)) return;
    await deleteDoc(doc(db, 'produtos_loja', p.id));
    carregar();
  }

  return (
    <>
      <h2>Produtos extras da loja</h2>
      <p>
        Cadastre aqui itens novos (ex.: natalinos licenciados). Ativo = aparece na{' '}
        <strong>/loja</strong> na hora. Imagem: cole a URL da foto da sua peça impressa.
      </p>
      {mensagem && <p>{mensagem}</p>}

      <div style={{ display: 'grid', gap: 10, maxWidth: 560 }}>
        <label>
          Nome
          <input
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
            style={{ display: 'block', width: '100%', padding: 10 }}
          />
        </label>
        <label>
          Descrição
          <textarea
            value={form.descricao}
            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            rows={3}
            style={{ display: 'block', width: '100%', padding: 10 }}
          />
        </label>
        <label>
          Preço (R$)
          <input
            value={form.preco}
            onChange={(e) => setForm({ ...form, preco: e.target.value })}
            inputMode="decimal"
            placeholder="24,90"
            style={{ display: 'block', width: '100%', padding: 10 }}
          />
        </label>
        <label>
          URL da imagem
          <input
            value={form.imagem}
            onChange={(e) => setForm({ ...form, imagem: e.target.value })}
            placeholder="https://…"
            style={{ display: 'block', width: '100%', padding: 10 }}
          />
        </label>
        <label>
          Categoria
          <input
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
            style={{ display: 'block', width: '100%', padding: 10 }}
          />
        </label>
        <fieldset>
          <legend>Cores disponíveis (filamentos que você tem)</legend>
          {TODAS_CORES.map((c) => (
            <label key={c.nome} style={{ marginRight: 14 }}>
              <input
                type="checkbox"
                checked={form.cores.includes(c.nome)}
                onChange={() => alternarCor(c.nome)}
              />{' '}
              {c.nome}
            </label>
          ))}
          <p>
            <small>Nenhuma marcada = loja mostra “Cores a combinar”.</small>
          </p>
        </fieldset>
        <label>
          <input
            type="checkbox"
            checked={form.ativo}
            onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
          />{' '}
          Ativo na loja
        </label>
        <div>
          <button type="button" className="botao" onClick={salvar}>
            {editandoId ? 'Salvar alterações' : 'Adicionar produto'}
          </button>{' '}
          {editandoId && (
            <button
              type="button"
              className="botao fantasma"
              onClick={() => {
                setEditandoId(null);
                setForm(VAZIO);
              }}
            >
              Cancelar edição
            </button>
          )}
        </div>
      </div>

      {produtos.length > 0 && (
        <ul>
          {produtos.map((p) => (
            <li key={p.id} style={{ marginBottom: 8 }}>
              <strong>{p.nome}</strong> — {formatarPreco(p.preco)} · {p.categoria} ·{' '}
              {p.ativo ? 'ativo' : 'inativo'}{' '}
              <button type="button" onClick={() => editar(p)}>
                Editar
              </button>{' '}
              <button type="button" onClick={() => excluir(p)}>
                Excluir
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
