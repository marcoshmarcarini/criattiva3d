/**
 * Aviso de compra no WhatsApp via CallMeBot (grátis, uso pessoal).
 * Cada celular faz o opt-in uma vez e recebe uma apikey própria — veja
 * o passo a passo no README. As apikeys vivem SÓ nas variáveis de
 * ambiente da Vercel, nunca no código.
 *
 * Se as variáveis não estiverem configuradas, ou o CallMeBot falhar,
 * registramos no log e seguimos: aviso nunca quebra checkout/webhook.
 */
import type { PedidoLoja } from '@/lib/pedidos';

interface Destinatario {
  nome: string;
  phone: string;
  apikey: string;
}

function destinatarios(): Destinatario[] {
  const lista: Destinatario[] = [];
  const pares: [string, string | undefined, string | undefined][] = [
    ['Marcos', process.env.CALLMEBOT_MARCOS_PHONE, process.env.CALLMEBOT_MARCOS_APIKEY],
    ['Mabelly', process.env.CALLMEBOT_MABELLY_PHONE, process.env.CALLMEBOT_MABELLY_APIKEY],
  ];
  for (const [nome, phone, apikey] of pares) {
    if (phone && apikey) lista.push({ nome, phone: phone.replace(/[^\d+]/g, ''), apikey });
  }
  return lista;
}

const brl = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function linhasItens(pedido: PedidoLoja): string {
  return pedido.itens
    .map(
      (i) =>
        `• ${i.quantidade}x ${i.nome}${i.cor ? ` (${i.cor})` : ''} — ${brl(i.preco * i.quantidade)}`,
    )
    .join('\n');
}

export function mensagemNovoPedido(pedido: PedidoLoja, origem: string): string {
  const titulo =
    pedido.status === 'sem_pagamento_online'
      ? '🛍️ *Novo pedido na Criattiva3D* (sem pagamento online)'
      : '🛍️ *Novo pedido na Criattiva3D* — aguardando pagamento';
  return [
    titulo,
    '',
    `Cliente: ${pedido.cliente.nome}`,
    `Telefone: ${pedido.cliente.telefone}`,
    linhasItens(pedido),
    `*Total: ${brl(pedido.total)}*`,
    pedido.cliente.observacao ? `Obs.: ${pedido.cliente.observacao}` : '',
    '',
    `Admin: ${origem}/admin/vendas`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function mensagemPedidoPago(pedido: PedidoLoja, origem: string): string {
  return [
    '✅ *Pagamento confirmado na Criattiva3D!*',
    '',
    `Cliente: ${pedido.cliente.nome}`,
    `Telefone: ${pedido.cliente.telefone}`,
    linhasItens(pedido),
    `*Total: ${brl(pedido.total)}*`,
    pedido.cliente.observacao ? `Obs.: ${pedido.cliente.observacao}` : '',
    '',
    `Admin: ${origem}/admin/vendas`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** Mensagem de pago quando não dá para ler o pedido no Firestore
 *  (regras só permitem leitura logado): usa os dados da order do MP. */
export function mensagemPagoGenerica(
  pedidoId: string,
  total: number | undefined,
  origem: string,
): string {
  return [
    '✅ *Pagamento confirmado na Criattiva3D!*',
    '',
    total != null ? `*Total: ${brl(total)}*` : '',
    `Pedido: ${pedidoId}`,
    '',
    `Detalhes no admin: ${origem}/admin/vendas`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** Envia para todos os celulares configurados. Nunca lança erro. */
export async function notificarWhatsApp(texto: string): Promise<void> {
  const destinos = destinatarios();
  if (destinos.length === 0) {
    console.log('[loja] Aviso WhatsApp não configurado (CallMeBot); pulando.');
    return;
  }
  for (const d of destinos) {
    try {
      const url =
        'https://api.callmebot.com/whatsapp.php' +
        `?phone=${encodeURIComponent(d.phone)}` +
        `&text=${encodeURIComponent(texto)}` +
        `&apikey=${encodeURIComponent(d.apikey)}`;
      const resposta = await fetch(url, { signal: AbortSignal.timeout(8000) });
      // Nunca logar a URL (contém a apikey).
      console.log(`[loja] Aviso WhatsApp para ${d.nome}: HTTP ${resposta.status}`);
    } catch (erro) {
      console.error(`[loja] Falha no aviso WhatsApp para ${d.nome}:`, erro);
    }
  }
}
