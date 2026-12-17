'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth, firebaseAtivo } from '@/lib/firebase';

const LINKS = [
  { href: '/admin', rotulo: 'Admin' },
  { href: '/', rotulo: 'Painel' },
  { href: '/vendas', rotulo: 'Vendas' },
  { href: '/produtos', rotulo: 'Produtos' },
  { href: '/calculadora', rotulo: 'Calculadora' },
];

export default function Nav() {
  const caminho = usePathname();
  const router = useRouter();
  const [usuario, setUsuario] = useState<User | null>(null);

  useEffect(() => {
    if (!firebaseAtivo || !auth) return;
    return onAuthStateChanged(auth, setUsuario);
  }, []);

  // A loja pública não mostra a navegação do painel.
  if (caminho === '/loja' || caminho.startsWith('/loja/')) return null;

  async function sair() {
    if (auth) await signOut(auth);
    router.push('/login');
  }

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link href="/" className="marca">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.jpg" alt="Logo da Criattiva3D" />
          <span>
            Criattiva3D
            <small>Ideias que ganham forma</small>
          </span>
        </Link>
        <nav className="nav-links">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={caminho === link.href ? 'ativo' : ''}
            >
              {link.rotulo}
            </Link>
          ))}
          {firebaseAtivo && usuario && (
            <button type="button" className="botao fantasma" onClick={sair}>
              Sair
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
