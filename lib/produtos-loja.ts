/**
 * Produtos cadastrados pelo Marcos no /admin (coleção `produtos_loja`).
 * Leitura pública na loja; escrita só logado (regra no README).
 * Imagem por URL (cole o link da foto); upload direto fica para depois.
 */
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { ItemLoja } from '@/lib/loja';

export interface ProdutoAdmin {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  imagem: string;
  categoria: string;
  ativo: boolean;
  cores: string[];
  credito?: { autor: string; modeloUrl: string; licenca: string };
}

export function produtoAdminParaItem(p: ProdutoAdmin): ItemLoja {
  return {
    id: `admin-${p.id}`,
    nome: p.nome,
    descricao: p.descricao,
    preco: p.preco,
    imagem: p.imagem || '/logo.jpg',
    cores: p.cores?.length ? p.cores : ['Cores a combinar'],
    categoria: p.categoria || 'Novidades',
    credito: p.credito,
  };
}

/** Produtos ativos do admin, para a vitrine. Vazio se Firebase/regra não prontos. */
export async function buscarProdutosAdmin(): Promise<ItemLoja[]> {
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, 'produtos_loja'));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ProdutoAdmin, 'id'>) }))
      .filter((p) => p.ativo)
      .map(produtoAdminParaItem);
  } catch {
    return [];
  }
}

/** Um produto do admin pelo id da loja (`admin-...`), para precificar no servidor. */
export async function buscarProdutoAdminPorId(idLoja: string): Promise<ItemLoja | null> {
  if (!db || !idLoja.startsWith('admin-')) return null;
  try {
    const snap = await getDoc(doc(db, 'produtos_loja', idLoja.slice('admin-'.length)));
    if (!snap.exists()) return null;
    const produto = { id: snap.id, ...(snap.data() as Omit<ProdutoAdmin, 'id'>) };
    return produto.ativo ? produtoAdminParaItem(produto) : null;
  } catch {
    return null;
  }
}
