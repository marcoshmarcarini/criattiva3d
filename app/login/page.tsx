'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth, firebaseAtivo } from '@/lib/firebase';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [criando, setCriando] = useState(false);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!firebaseAtivo) {
    return (
      <div className="secao login-box">
        <h2>Modo local</h2>
        <p>
          O Firebase ainda não está conectado, então não precisa de login: os
          dados ficam salvos neste navegador. Para ativar o login e
          sincronizar entre aparelhos, siga o passo a passo do README.
        </p>
      </div>
    );
  }

  async function entrar(evento: FormEvent) {
    evento.preventDefault();
    if (!auth) return;
    setErro('');
    setEnviando(true);
    try {
      if (criando) {
        await createUserWithEmailAndPassword(auth, email, senha);
      } else {
        await signInWithEmailAndPassword(auth, email, senha);
      }
      router.replace('/');
    } catch {
      setErro(
        criando
          ? 'Não consegui criar a conta. Confira o e-mail e use uma senha com pelo menos 6 caracteres.'
          : 'E-mail ou senha incorretos.',
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="secao login-box">
      <h2>{criando ? 'Criar sua conta' : 'Entrar no painel'}</h2>
      <form onSubmit={entrar}>
        <div className="campo" style={{ marginBottom: 14 }}>
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <input
            id="senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
        </div>
        {erro && <p className="erro">{erro}</p>}
        <div className="acoes">
          <button type="submit" className="botao" disabled={enviando}>
            {enviando ? 'Aguarde…' : criando ? 'Criar conta' : 'Entrar'}
          </button>
          <button
            type="button"
            className="botao fantasma"
            onClick={() => setCriando((v) => !v)}
          >
            {criando ? 'Já tenho conta' : 'Criar conta'}
          </button>
        </div>
      </form>
    </div>
  );
}
