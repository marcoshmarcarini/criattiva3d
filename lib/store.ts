import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  type CollectionReference,
} from 'firebase/firestore';
import { auth, db, firebaseAtivo } from './firebase';

export type Canal =
  | 'Mercado Livre'
  | 'Shopee'
  | 'Instagram'
  | 'Direto / WhatsApp'
  | 'Outro';

export const CANAIS: Canal[] = [
  'Mercado Livre',
  'Shopee',
  'Instagram',
  'Direto / WhatsApp',
  'Outro',
];

export interface Produto {
  id: string;
  nome: string;
  material: string;
  /** custo de produção estimado por unidade (R$) */
  custo: number;
  /** preço de venda atual (R$) */
  preco: number;
}

export interface Venda {
  id: string;
  /** data da venda em ISO (yyyy-mm-dd) */
  data: string;
  produto: string;
  canal: Canal;
  quantidade: number;
  precoUnitario: number;
  /** taxas da plataforma + frete pago pelo vendedor, total do pedido (R$) */
  taxa: number;
  custoUnitario: number;
  observacao?: string;
}

export const receita = (v: Venda) => v.precoUnitario * v.quantidade;
export const lucro = (v: Venda) =>
  receita(v) - v.taxa - v.custoUnitario * v.quantidade;

const PRODUTOS_INICIAIS: Produto[] = [
  { id: 'divisoria', nome: 'Divisória modular de gaveta (kit 6)', material: 'PLA', custo: 21.08, preco: 49.9 },
  { id: 'pia', nome: 'Organizador de pia', material: 'PETG', custo: 15.5, preco: 34.9 },
  { id: 'utensilios', nome: 'Organizador de utensílios', material: 'PETG', custo: 26.0, preco: 79.9 },
  { id: 'tampas', nome: 'Organizador de tampas modular', material: 'PETG', custo: 31.54, preco: 89.9 },
  { id: 'papel-toalha', nome: 'Suporte de papel-toalha', material: 'PLA', custo: 21.21, preco: 59.9 },
];

/* ---------- modo local (sem Firebase): localStorage ---------- */

const CHAVE_PRODUTOS = 'criattiva3d:produtos';
const CHAVE_VENDAS = 'criattiva3d:vendas';

function lerLocal<T>(chave: string, padrao: T): T {
  try {
    const bruto = window.localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : padrao;
  } catch {
    return padrao;
  }
}

function gravarLocal(chave: string, valor: unknown) {
  window.localStorage.setItem(chave, JSON.stringify(valor));
}

/* ---------- modo Firebase: Firestore em users/{uid}/... ---------- */

function colecao(nome: 'produtos' | 'vendas'): CollectionReference {
  const uid = auth?.currentUser?.uid;
  if (!db || !uid) throw new Error('Usuário não autenticado.');
  return collection(db, 'users', uid, nome);
}

function documento(nome: 'produtos' | 'vendas', id: string) {
  const uid = auth?.currentUser?.uid;
  if (!db || !uid) throw new Error('Usuário não autenticado.');
  return doc(db, 'users', uid, nome, id);
}

/* ---------- API usada pelas telas ---------- */

export async function listarProdutos(): Promise<Produto[]> {
  if (!firebaseAtivo) {
    const salvos = lerLocal<Produto[] | null>(CHAVE_PRODUTOS, null);
    if (salvos) return salvos;
    gravarLocal(CHAVE_PRODUTOS, PRODUTOS_INICIAIS);
    return PRODUTOS_INICIAIS;
  }
  const snap = await getDocs(colecao('produtos'));
  if (snap.empty) {
    await Promise.all(
      PRODUTOS_INICIAIS.map((p) => setDoc(documento('produtos', p.id), p)),
    );
    return PRODUTOS_INICIAIS;
  }
  return snap.docs.map((d) => ({ ...(d.data() as Produto), id: d.id }));
}

export async function salvarProduto(produto: Produto): Promise<void> {
  if (!firebaseAtivo) {
    const atuais = lerLocal<Produto[]>(CHAVE_PRODUTOS, PRODUTOS_INICIAIS);
    const i = atuais.findIndex((p) => p.id === produto.id);
    if (i >= 0) atuais[i] = produto;
    else atuais.push(produto);
    gravarLocal(CHAVE_PRODUTOS, atuais);
    return;
  }
  await setDoc(documento('produtos', produto.id), produto);
}

export async function excluirProduto(id: string): Promise<void> {
  if (!firebaseAtivo) {
    const atuais = lerLocal<Produto[]>(CHAVE_PRODUTOS, PRODUTOS_INICIAIS);
    gravarLocal(CHAVE_PRODUTOS, atuais.filter((p) => p.id !== id));
    return;
  }
  await deleteDoc(documento('produtos', id));
}

export async function listarVendas(): Promise<Venda[]> {
  if (!firebaseAtivo) {
    return lerLocal<Venda[]>(CHAVE_VENDAS, []).sort((a, b) =>
      b.data.localeCompare(a.data),
    );
  }
  const snap = await getDocs(colecao('vendas'));
  return snap.docs
    .map((d) => ({ ...(d.data() as Venda), id: d.id }))
    .sort((a, b) => b.data.localeCompare(a.data));
}

export async function adicionarVenda(venda: Omit<Venda, 'id'>): Promise<void> {
  if (!firebaseAtivo) {
    const atuais = lerLocal<Venda[]>(CHAVE_VENDAS, []);
    atuais.push({ ...venda, id: crypto.randomUUID() });
    gravarLocal(CHAVE_VENDAS, atuais);
    return;
  }
  await addDoc(colecao('vendas'), venda);
}

export async function excluirVenda(id: string): Promise<void> {
  if (!firebaseAtivo) {
    const atuais = lerLocal<Venda[]>(CHAVE_VENDAS, []);
    gravarLocal(CHAVE_VENDAS, atuais.filter((v) => v.id !== id));
    return;
  }
  await deleteDoc(documento('vendas', id));
}

export const formatarReal = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatarData = (iso: string) => {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
};
