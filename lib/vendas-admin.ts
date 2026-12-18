import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db, firebaseAtivo } from '@/lib/firebase';
import type { PedidoLoja } from '@/lib/pedidos';
import { listarVendas, receita, type Venda } from '@/lib/store';

export const ROTULOS_STATUS: Record<string, string> = {
  aguardando_pagamento: 'Aguardando pagamento',
  pago: 'Pago ✅',
  pendente: 'Pendente',
  recusado: 'Recusado',
  sem_pagamento_online: 'Sem pagamento online',
  manual: 'Lançada manualmente',
};

export interface ItemLinha {
  nome: string;
  cor?: string;
  quantidade: number;
  precoUnitario: number;
}

export interface LinhaVenda {
  id: string;
  /** ISO completo, para ordenar e filtrar por período */
  dataIso: string;
  cliente: string;
  telefone: string;
  observacao?: string;
  itens: ItemLinha[];
  total: number;
  status: string;
  origem: string;
  /** entra no "total recebido" (pago na loja ou lançamento manual) */
  recebido: boolean;
  /** ID do pedido/venda e, quando houver, da order do Mercado Pago */
  ids: string;
}

function pedidoParaLinha(pedido: PedidoLoja): LinhaVenda {
  return {
    id: pedido.id,
    dataIso: pedido.criadoEm,
    cliente: pedido.cliente?.nome ?? '—',
    telefone: pedido.cliente?.telefone ?? '—',
    observacao: pedido.cliente?.observacao,
    itens: (pedido.itens ?? []).map((item) => ({
      nome: item.nome,
      cor: item.cor,
      quantidade: item.quantidade,
      precoUnitario: item.preco,
    })),
    total: pedido.total ?? 0,
    status: pedido.status,
    origem: 'Loja (Mercado Pago)',
    recebido: pedido.status === 'pago',
    ids: pedido.mercadoPago?.orderId
      ? `${pedido.id} · MP ${pedido.mercadoPago.orderId}`
      : pedido.id,
  };
}

function vendaManualParaLinha(venda: Venda): LinhaVenda {
  return {
    id: venda.id,
    // lançamento manual guarda só a data (yyyy-mm-dd), sem hora
    dataIso: `${venda.data}T12:00:00`,
    cliente: '—',
    telefone: '—',
    observacao: venda.observacao,
    itens: [
      {
        nome: venda.produto,
        quantidade: venda.quantidade,
        precoUnitario: venda.precoUnitario,
      },
    ],
    total: receita(venda),
    status: 'manual',
    origem: `Manual · ${venda.canal}`,
    recebido: true,
    ids: venda.id,
  };
}

/**
 * Todas as vendas numa lista só: pedidos da loja (pedidos_loja) +
 * lançamentos manuais do painel (users/{uid}/vendas), da mais recente.
 */
export async function carregarLinhasVendas(): Promise<LinhaVenda[]> {
  const [pedidos, vendasManuais] = await Promise.all([
    firebaseAtivo && db
      ? getDocs(query(collection(db, 'pedidos_loja'), orderBy('criadoEm', 'desc'))).then(
          (snap) => snap.docs.map((d) => d.data() as PedidoLoja),
        )
      : Promise.resolve([] as PedidoLoja[]),
    listarVendas().catch(() => [] as Venda[]),
  ]);
  return [
    ...pedidos.map(pedidoParaLinha),
    ...vendasManuais.map(vendaManualParaLinha),
  ].sort((a, b) => b.dataIso.localeCompare(a.dataIso));
}
