'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db, firebaseAtivo } from '@/lib/firebase';
import { formatarPreco } from '@/lib/loja';
import type { PedidoLoja } from '@/lib/pedidos';
import AdminProdutos from '@/components/AdminProdutos';
import GraficosVendas from '@/components/GraficosVendas';

const ROTULOS_STATUS: Record<string, string> = {
  aguardando_pagamento: 'Aguardando pagamento',
  pago: 'Pago ✅',
  pendente: 'Pendente',
  recusado: 'Recusado',
  sem_pagamento_online: 'Sem pagamento online (confirmar manual)',
};

/**
 * Entrada do painel: atalhos para as telas existentes + pedidos da loja.
 * Protegido pelo mesmo login (AuthGate) das outras telas do painel.
 */
export default function AdminPage() {
  const [pedidos, setPedidos] = useState<PedidoLoja[] | null>(null);
  const [erroPedidos, setErroPedidos] = useState('');

  useEffect(() => {
    if (!firebaseAtivo || !db) {
      setErroPedidos('Firebase não configurado neste ambiente.');
      return;
    }
    getDocs(query(collection(db, 'pedidos_loja'), orderBy('criadoEm', 'desc')))
      .then((snap) => setPedidos(snap.docs.map((d) => d.data() as PedidoLoja)))
      .catch(() =>
        setErroPedidos(
          'Não foi possível ler os pedidos. Confira a regra de pedidos_loja no Firestore (veja o README).',
        ),
      );
  }, []);

  return (
    <>
      <h1>Admin Criattiva3D</h1>
      <p>
        <Link href="/">Painel</Link> · <Link href="/admin/vendas">Tabela de vendas</Link> · <Link href="/vendas">Lançar venda</Link> ·{' '}
        <Link href="/produtos">Produtos</Link> · <Link href="/calculadora">Calculadora</Link> ·{' '}
        <Link href="/loja">Ver a loja</Link>
      </p>

      <GraficosVendas />

      <AdminProdutos />

      <h2>Pedidos da loja</h2>
      {erroPedidos && <p className="vazio">{erroPedidos}</p>}
      {!erroPedidos && pedidos === null && <p className="vazio">Carregando pedidos…</p>}
      {pedidos !== null && pedidos.length === 0 && (
        <p className="vazio">Nenhum pedido da loja ainda.</p>
      )}
      {pedidos?.map((pedido) => (
        <article key={pedido.id} style={{ marginBottom: 16 }}>
          <strong>
            {pedido.cliente.nome} — {formatarPreco(pedido.total)}
          </strong>{' '}
          · {ROTULOS_STATUS[pedido.status] ?? pedido.status}
          <br />
          <small>
            {new Date(pedido.criadoEm).toLocaleString('pt-BR')} · {pedido.cliente.telefone}
            {pedido.cliente.observacao && <> · Obs.: {pedido.cliente.observacao}</>}
          </small>
          <ul>
            {pedido.itens.map((item) => (
              <li key={item.id}>
                {item.quantidade}x {item.nome}{item.cor ? ` (${item.cor})` : ''} — {formatarPreco(item.preco * item.quantidade)}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </>
  );
}
