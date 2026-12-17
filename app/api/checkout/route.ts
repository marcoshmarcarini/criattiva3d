import { NextResponse } from 'next/server';
import { itemLojaPorId } from '@/lib/loja';
import { salvarPedido, atualizarPedido, type ItemPedido } from '@/lib/pedidos';
import { buscarProdutoAdminPorId } from '@/lib/produtos-loja';

export const runtime = 'nodejs';

/**
 * Cria o pedido e, se MERCADO_PAGO_ACCESS_TOKEN estiver configurado,
 * a preferência do Checkout Pro do Mercado Pago.
 * Preços são SEMPRE recalculados no servidor a partir de lib/loja.ts —
 * o que o navegador manda é só id + quantidade.
 */
export async function POST(req: Request) {
  let corpo: {
    itens?: { id: string; quantidade: number; cor?: string }[];
    cliente?: { nome?: string; telefone?: string; observacao?: string };
  };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: 'Pedido inválido.' }, { status: 400 });
  }

  const nome = (corpo.cliente?.nome ?? '').trim();
  const telefone = (corpo.cliente?.telefone ?? '').trim();
  if (!nome || !telefone) {
    return NextResponse.json(
      { erro: 'Informe seu nome e telefone para concluir o pedido.' },
      { status: 400 },
    );
  }

  const itens: ItemPedido[] = [];
  for (const pedidoItem of corpo.itens ?? []) {
    const item = itemLojaPorId(pedidoItem.id) ?? (await buscarProdutoAdminPorId(pedidoItem.id));
    const quantidade = Math.floor(Number(pedidoItem.quantidade));
    if (!item || !Number.isFinite(quantidade) || quantidade < 1 || quantidade > 20) {
      return NextResponse.json({ erro: 'Item do carrinho inválido.' }, { status: 400 });
    }
    const cor = pedidoItem.cor && item.cores.includes(pedidoItem.cor)
      ? pedidoItem.cor
      : item.cores[0];
    itens.push({ id: item.id, nome: item.nome, preco: item.preco, quantidade, cor });
  }
  if (itens.length === 0) {
    return NextResponse.json({ erro: 'Carrinho vazio.' }, { status: 400 });
  }

  const total = itens.reduce((soma, i) => soma + i.preco * i.quantidade, 0);
  const pedidoId = `loja-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const token = process.env.MERCADO_PAGO_ACCESS_TOKEN;

  await salvarPedido({
    id: pedidoId,
    itens,
    total,
    cliente: {
      nome,
      telefone,
      observacao: (corpo.cliente?.observacao ?? '').trim() || undefined,
    },
    status: token ? 'aguardando_pagamento' : 'sem_pagamento_online',
    criadoEm: new Date().toISOString(),
  });

  if (!token) {
    // Pagamento online ainda não ativado: a loja avisa e oferece WhatsApp.
    return NextResponse.json({ pedidoId, pagamentoOnline: false, total });
  }

  const origem = new URL(req.url).origin;
  const respostaMp = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      items: itens.map((i) => ({
        id: i.id,
        title: `Criattiva3D — ${i.nome}${i.cor ? ` (${i.cor})` : ''}`,
        quantity: i.quantidade,
        unit_price: i.preco,
        currency_id: 'BRL',
      })),
      payer: { name: nome },
      external_reference: pedidoId,
      back_urls: {
        success: `${origem}/loja/sucesso?pedido=${pedidoId}`,
        pending: `${origem}/loja/pendente?pedido=${pedidoId}`,
        failure: `${origem}/loja/falha?pedido=${pedidoId}`,
      },
      auto_return: 'approved',
      notification_url: `${origem}/api/mercadopago/webhook`,
      statement_descriptor: 'CRIATTIVA3D',
    }),
  });

  if (!respostaMp.ok) {
    console.error('[loja] Mercado Pago recusou a preferência:', await respostaMp.text());
    return NextResponse.json(
      { erro: 'Não foi possível iniciar o pagamento agora. Tente novamente ou peça pelo WhatsApp.' },
      { status: 502 },
    );
  }

  const preferencia = (await respostaMp.json()) as { id: string; init_point: string };
  await atualizarPedido(pedidoId, {
    mercadoPago: { preferenceId: preferencia.id },
  });

  return NextResponse.json({
    pedidoId,
    pagamentoOnline: true,
    total,
    urlPagamento: preferencia.init_point,
  });
}
