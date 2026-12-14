import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Nav from '@/components/Nav';
import AuthGate from '@/components/AuthGate';
import './globals.css';

export const metadata: Metadata = {
  title: 'Criattiva3D — Painel de Vendas',
  description: 'Acompanhamento de vendas da Criattiva3D: ideias que ganham forma.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <Nav />
        <main className="container">
          <AuthGate>{children}</AuthGate>
        </main>
        <footer className="rodape">
          Criattiva3D · Ideias que ganham forma
        </footer>
      </body>
    </html>
  );
}
