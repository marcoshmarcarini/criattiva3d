'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, firebaseAtivo } from '@/lib/firebase';

/**
 * Em modo Firebase, exige login para ver o painel.
 * A loja (/loja) é pública: nunca exige login.
 * Em modo local (sem variáveis do Firebase), libera direto.
 */
export default function AuthGate({ children }: { children: ReactNode }) {
  const caminho = usePathname();
  const router = useRouter();
  const rotaPublica = caminho === '/loja' || caminho.startsWith('/loja/');
  const [pronto, setPronto] = useState(!firebaseAtivo || rotaPublica);

  useEffect(() => {
    if (rotaPublica) {
      setPronto(true);
      return;
    }
    if (!firebaseAtivo || !auth) return;
    return onAuthStateChanged(auth, (usuario) => {
      if (!usuario && caminho !== '/login') {
        router.replace('/login');
      } else {
        setPronto(true);
      }
    });
  }, [caminho, router, rotaPublica]);

  if (!pronto) return <p className="vazio">Carregando…</p>;
  return <>{children}</>;
}
