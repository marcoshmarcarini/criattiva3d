import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Fraunces, Quicksand } from 'next/font/google';
import './loja.css';

// Fraunces (serifa delicada, cara de presente artesanal) nos títulos +
// Quicksand (arredondada e amigável, combina com a logo) no corpo.
const fraunces = Fraunces({ subsets: ['latin'], variable: '--fonte-titulo' });
const quicksand = Quicksand({ subsets: ['latin'], variable: '--fonte-corpo' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: 'Criattiva3D — Loja de Natal',
  description:
    'Organizadores impressos em 3D feitos sob encomenda em Cachoeiro de Itapemirim/ES. Kits de Natal para presentear: cozinha organizada, café e temperos no lugar.',
  openGraph: {
    title: 'Criattiva3D — Loja de Natal',
    description:
      'Kits e organizadores impressos em 3D, feitos sob encomenda. Pedidos até 20/12 para entrega antes do Natal.',
    images: ['/loja/utensilios-ambientacao.jpg'],
    type: 'website',
    locale: 'pt_BR',
  },
};

export default function LojaLayout({ children }: { children: ReactNode }) {
  return <div className={`loja ${fraunces.variable} ${quicksand.variable}`}>{children}</div>;
}
