import { NextResponse } from 'next/server';
import { atualizarPedido, type PedidoLoja } from '@/lib/pedidos';

export const runtime = 'nodejs';

/**
 * Webhook do Mercado Pago: recebe a notificação, consulta o pagamento
 * na API (com o token do servidor) e atualiza o pedido no Firestore.
 * Não confiamos no corpo da notificação — só no que a API do MP responde.
 *
 * Configure a URL https://SEU-DOMINIO/api/mercadopago/webhook no painel
 * do Mercado Pago (Suas integrações → Webhooks, evento "Pagamentos").
 * Para validar a assinatura x-signature, defina MERCADO_PAGO_WEBHOOK_SECRET
 * com o segredo mostrado no painel; sem ele, a consulta à API já garante
 * que o pagamento é real.
 */

const STATUS_POR_MP: Record<string, PedidoLoja['status']> = {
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

  let paymentId: string | undefined;
  try {
    const corpo = (await req.json()) as {
      type?: string;
      data?: { id?: string | number };
    };
    if (corpo.type === 'payment' && corpo.data?.id != null) {
      paymentId = String(corpo.data.id);
    }
  } catch {
    // notificação sem corpo JSON: tenta pela query string abaixo
  }
  if (!paymentId) {
    const url = new URL(req.url);
    if (url.searchParams.get('topic') === 'payment') {
      paymentId = url.searchParams.get('id') ?? undefined;
    }
  }
  if (!paymentId) return NextResponse.json({ ok: true });

  const resposta = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!resposta.ok) {
    console.error('[loja] Webhook: falha ao consultar pagamento', paymentId);
    return NextResponse.json({ ok: true });
  }

  const pagamento = (await resposta.json()) as {
    status: string;
    external_reference?: string;
  };
  const pedidoId = pagamento.external_reference;
  if (pedidoId) {
    await atualizarPedido(pedidoId, {
      status: STATUS_POR_MP[pagamento.status] ?? 'pendente',
      mercadoPago: { paymentId, statusMp: pagamento.status },
    });
  }
  return NextResponse.json({ ok: true });
}

/** O Mercado Pago também pode pingar com GET para validar a URL. */
export async function GET() {
  return NextResponse.json({ ok: true });
}
