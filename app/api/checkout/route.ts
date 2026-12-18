import { NextResponse } from 'next/server';
import { itemLojaPorId } from '@/lib/loja';
import { salvarPedido, atualizarPedido, type ItemPedido, type PedidoLoja } from '@/lib/pedidos';
import { mensagemNovoPedido, notificarWhatsApp } from '@/lib/notificar';
import { buscarProdutoAdminPorId } from '@/lib/produtos-loja';

export const runtime = 'nodejs';

/**
 * Cria o pedido e, se MERCADO_PAGO_ACCESS_TOKEN estiver configurado,
 * a order do Checkout Pro via API de Orders do Mercado Pago
 * (POST /v1/orders; a API de Preferences está sendo descontinuada).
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

  const pedido: PedidoLoja = {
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
  };
  await salvarPedido(pedido);
  // Aviso no WhatsApp do Marcos e da Mabelly (CallMeBot). Nunca quebra
  // o checkout: notificarWhatsApp só registra no log se falhar.
  await notificarWhatsApp(mensagemNovoPedido(pedido, new URL(req.url).origin));

  if (!token) {
    // Pagamento online ainda não ativado: a loja avisa e oferece WhatsApp.
    return NextResponse.json({ pedidoId, pagamentoOnline: false, total });
  }

  const origem = new URL(req.url).origin;
  // Checkout Pro via Orders: valores como string decimal com 2 casas;
  // total_amount precisa ser exatamente a soma de unit_price x quantity.
  const valor = (n: number) => n.toFixed(2);
  const respostaMp = await fetch('https://api.mercadopago.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'X-Idempotency-Key': pedidoId,
    },
    body: JSON.stringify({
      type: 'online',
      processing_mode: 'manual',
      total_amount: valor(total),
      external_reference: pedidoId,
      description: 'Pedido Criattiva3D',
      items: itens.map((i) => ({
        external_code: i.id.slice(0, 30),
        title: `Criattiva3D — ${i.nome}${i.cor ? ` (${i.cor})` : ''}`.slice(0, 256),
        quantity: i.quantidade,
        unit_price: valor(i.preco),
      })),
      config: {
        statement_descriptor: 'CRIATTIVA3D',
        online: {
          success_url: `${origem}/loja/sucesso?pedido=${pedidoId}`,
          pending_url: `${origem}/loja/pendente?pedido=${pedidoId}`,
          failure_url: `${origem}/loja/falha?pedido=${pedidoId}`,
          auto_return: 'approved',
        },
      },
    }),
  });

  if (!respostaMp.ok) {
    console.error('[loja] Mercado Pago recusou a order:', await respostaMp.text());
    return NextResponse.json(
      { erro: 'Não foi possível iniciar o pagamento agora. Tente novamente ou peça pelo WhatsApp.' },
      { status: 502 },
    );
  }

  const order = (await respostaMp.json()) as { id: string; checkout_url?: string };
  if (!order.checkout_url) {
    console.error('[loja] Order sem checkout_url:', order.id);
    return NextResponse.json(
      { erro: 'Não foi possível iniciar o pagamento agora. Tente novamente ou peça pelo WhatsApp.' },
      { status: 502 },
    );
  }
  await atualizarPedido(pedidoId, {
    mercadoPago: { orderId: order.id },
  });

  return NextResponse.json({
    pedidoId,
    pagamentoOnline: true,
    total,
    urlPagamento: order.checkout_url,
  });
}
