import { NextResponse } from 'next/server';
import { atualizarPedido, type PedidoLoja } from '@/lib/pedidos';

export const runtime = 'nodejs';

/**
 * Webhook do Mercado Pago (Checkout Pro via API de Orders): recebe a
 * notificação do evento "Order (Mercado Pago)" — corpo com
 * type: "order", action: "order.processed" etc. e data.id = id da order
 * (também vem na query: ?data.id=ORD...&type=order) —, consulta a order
 * em GET /v1/orders/{id} com o token do servidor e atualiza o pedido no
 * Firestore. Não confiamos no corpo da notificação.
 *
 * Configure a URL https://SEU-DOMINIO/api/mercadopago/webhook no painel
 * do Mercado Pago (aplicação Checkout Pro + API de Orders → Webhooks,
 * evento "Order (Mercado Pago)"). Na API de Orders não há
 * notification_url por order: a configuração é no painel.
 * Notificações antigas do tópico "payment" (Preferences) continuam
 * aceitas por compatibilidade.
 */

function statusDaOrder(status: string, statusDetail?: string): PedidoLoja['status'] {
  if (status === 'processed') {
    return statusDetail === 'refunded' || statusDetail === 'partially_refunded'
      ? 'recusado'
      : 'pago';
  }
  if (['failed', 'canceled', 'cancelled', 'expired', 'refunded'].includes(status)) {
    return 'recusado';
  }
  // created, processing, action_required e qualquer outro: aguardando.
  return 'pendente';
}

const STATUS_POR_PAGAMENTO: Record<string, PedidoLoja['status']> = {
  approved: 'pago',
  pending: 'pendente',
  in_process: 'pendente',
  authorized: 'pendente',
  rejected: 'recusado',
  cancelled: 'recusado',
  refunded: 'recusado',
  charged_back: 'recusado',
};

export async function POST(req: Request) {
  const token = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!token) return NextResponse.json({ ok: true });

  const url = new URL(req.url);
  let tipo = url.searchParams.get('type') ?? url.searchParams.get('topic') ?? undefined;
  let recursoId =
    url.searchParams.get('data.id') ?? url.searchParams.get('id') ?? undefined;
  try {
    const corpo = (await req.json()) as {
      type?: string;
      action?: string;
      data?: { id?: string | number };
    };
    if (corpo.type) tipo = corpo.type;
    if (corpo.data?.id != null) recursoId = String(corpo.data.id);
    if (!tipo && corpo.action?.startsWith('order.')) tipo = 'order';
  } catch {
    // notificação sem corpo JSON: usa a query string
  }
  if (!recursoId) return NextResponse.json({ ok: true });

  if (tipo === 'order' || tipo === 'orders' || recursoId.startsWith('ORD')) {
    const resposta = await fetch(
      `https://api.mercadopago.com/v1/orders/${encodeURIComponent(recursoId)}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!resposta.ok) {
      console.error('[loja] Webhook: falha ao consultar order', recursoId);
      return NextResponse.json({ ok: true });
    }
    const order = (await resposta.json()) as {
      id: string;
      status: string;
      status_detail?: string;
      external_reference?: string;
    };
    if (order.external_reference) {
      await atualizarPedido(order.external_reference, {
        status: statusDaOrder(order.status, order.status_detail),
        mercadoPago: {
          orderId: order.id,
          statusMp: order.status,
          statusDetailMp: order.status_detail,
        },
      });
    }
    return NextResponse.json({ ok: true });
  }

  if (tipo === 'payment' || tipo === 'payments') {
    const resposta = await fetch(`https://api.mercadopago.com/v1/payments/${recursoId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!resposta.ok) {
      console.error('[loja] Webhook: falha ao consultar pagamento', recursoId);
      return NextResponse.json({ ok: true });
    }
    const pagamento = (await resposta.json()) as {
      status: string;
      external_reference?: string;
    };
    if (pagamento.external_reference) {
      await atualizarPedido(pagamento.external_reference, {
        status: STATUS_POR_PAGAMENTO[pagamento.status] ?? 'pendente',
        mercadoPago: { paymentId: recursoId, statusMp: pagamento.status },
      });
    }
  }
  return NextResponse.json({ ok: true });
}

/** O Mercado Pago também pode pingar com GET para validar a URL. */
export async function GET() {
  return NextResponse.json({ ok: true });
}
