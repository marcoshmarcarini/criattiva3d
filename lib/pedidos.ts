/**
 * Pedidos da loja no Firestore (coleção `pedidos_loja`).
 * Usado só no servidor (API routes). Se as regras do Firestore ainda não
 * permitirem a escrita, o erro é registrado no log e o fluxo continua —
 * veja a regra necessária no README.
 */
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface ItemPedido {
  id: string;
  nome: string;
  preco: number;
  quantidade: number;
  cor?: string;
}

export interface PedidoLoja {
  id: string;
  itens: ItemPedido[];
  total: number;
  cliente: { nome: string; telefone: string; observacao?: string };
  status: 'aguardando_pagamento' | 'pago' | 'pendente' | 'recusado' | 'sem_pagamento_online';
  criadoEm: string;
  mercadoPago?: { orderId?: string; preferenceId?: string; paymentId?: string; statusMp?: string; statusDetailMp?: string };
}

export async function salvarPedido(pedido: PedidoLoja): Promise<boolean> {
  if (!db) {
    console.warn('[loja] Firebase não configurado; pedido não salvo:', pedido.id);
    return false;
  }
  try {
    await setDoc(doc(db, 'pedidos_loja', pedido.id), pedido);
    return true;
  } catch (erro) {
    console.error('[loja] Falha ao salvar pedido (regras do Firestore?):', erro);
    return false;
  }
}

export async function atualizarPedido(
  id: string,
  dados: Partial<PedidoLoja>,
): Promise<boolean> {
  if (!db) return false;
  try {
    await updateDoc(doc(db, 'pedidos_loja', id), dados as Record<string, unknown>);
    return true;
  } catch (erro) {
    console.error('[loja] Falha ao atualizar pedido:', id, erro);
    return false;
  }
}
