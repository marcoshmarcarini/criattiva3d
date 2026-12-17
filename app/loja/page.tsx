'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AVISO_NATAL,
  KITS_LOJA,
  NATAL_LOJA,
  PRODUTOS_LOJA,
  hexDaCor,
  WHATSAPP_LOJA,
  formatarPreco,
  type ItemLoja,
} from '@/lib/loja';
import { buscarProdutosAdmin } from '@/lib/produtos-loja';

interface LinhaCarrinho { item: ItemLoja; cor: string; quantidade: number }
type Carrinho = Record<string, LinhaCarrinho>;
const chaveLinha = (id: string, cor: string) => `${id}__${cor}`;

function CardItem({
  item,
  aoAdicionar,
}: {
  item: ItemLoja;
  aoAdicionar: (item: ItemLoja, cor: string) => void;
}) {
  const [cor, setCor] = useState(item.cores[0]);
  return (
    <article className="loja-card">
      {item.selo && <span className="loja-selo">{item.selo}</span>}
      {item.imagensKit ? (
        <div
          className="foto foto-kit"
          style={{ gridTemplateColumns: `repeat(${item.imagensKit.length}, 1fr)` }}
        >
          {item.imagensKit.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={item.nome} loading="lazy" />
          ))}
        </div>
      ) : (
        <div className="foto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.imagem} alt={item.nome} loading="lazy" />
        </div>
      )}
      <div className="corpo">
        <h3>{item.nome}</h3>
        <p className="desc">{item.descricao}</p>
        {item.credito && (
          <p className="loja-credito">
            Modelo de{' '}
            <a href={item.credito.modeloUrl} target="_blank" rel="noreferrer">
              {item.credito.autor}
            </a>{' '}
            · licença {item.credito.licenca}
          </p>
        )}
        <div className="loja-preco">
          {item.precoDe && <span className="de">{formatarPreco(item.precoDe)}</span>}
          {formatarPreco(item.preco)}
          {item.precoDe && (
            <span className="economia"> economize {formatarPreco(item.precoDe - item.preco)}</span>
          )}
        </div>
        {item.cores.length > 1 ? (
          <div className="loja-cores" role="radiogroup" aria-label={`Cor de ${item.nome}`}>
            {item.cores.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={cor === c}
                title={c}
                className={cor === c ? 'bolinha ativa' : 'bolinha'}
                style={{ background: hexDaCor(c) }}
                onClick={() => setCor(c)}
              />
            ))}
            <span className="cor-nome">{cor}</span>
          </div>
        ) : (
          <p className="cor-nome">{item.cores[0]}</p>
        )}
        <div className="loja-qtd">
          <button type="button" className="adicionar" onClick={() => aoAdicionar(item, cor)}>
            Adicionar ao pedido
          </button>
        </div>
      </div>
    </article>
  );
}

export default function LojaPage() {
  const [carrinho, setCarrinho] = useState<Carrinho>({});
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [observacao, setObservacao] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [semPagamento, setSemPagamento] = useState(false);

  const [produtosAdmin, setProdutosAdmin] = useState<ItemLoja[]>([]);
  useEffect(() => {
    buscarProdutosAdmin().then(setProdutosAdmin);
  }, []);
  const linhas = useMemo(
    () => Object.values(carrinho).filter((l) => l.quantidade > 0),
    [carrinho],
  );
  const total = linhas.reduce((soma, l) => soma + l.item.preco * l.quantidade, 0);

  function adicionar(item: ItemLoja, cor: string) {
    const chave = chaveLinha(item.id, cor);
    setCarrinho((atual) => ({
      ...atual,
      [chave]: {
        item,
        cor,
        quantidade: Math.min(20, (atual[chave]?.quantidade ?? 0) + 1),
      },
    }));
    setSemPagamento(false);
  }
  function mudarQuantidade(linha: LinhaCarrinho, quantidade: number) {
    const chave = chaveLinha(linha.item.id, linha.cor);
    setCarrinho((atual) => ({
      ...atual,
      [chave]: { ...linha, quantidade: Math.max(0, Math.min(20, quantidade)) },
    }));
    setSemPagamento(false);
  }

  function linkWhatsApp() {
    const texto = [
      'Olá! Quero fazer um pedido na Criattiva3D:',
      ...linhas.map(
        (l) => `• ${l.quantidade}x ${l.item.nome} (${l.cor}) — ${formatarPreco(l.item.preco * l.quantidade)}`,
      ),
      `Total: ${formatarPreco(total)}`,
      nome && `Nome: ${nome}`,
      observacao && `Observação: ${observacao}`,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(texto)}`;
  }

  async function finalizar() {
    setErro('');
    if (linhas.length === 0) return setErro('Adicione pelo menos um item ao pedido.');
    if (!nome.trim() || !telefone.trim()) {
      return setErro('Informe seu nome e telefone para a gente combinar a entrega.');
    }
    setEnviando(true);
    try {
      const resposta = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itens: linhas.map((l) => ({ id: l.item.id, quantidade: l.quantidade, cor: l.cor })),
          cliente: { nome, telefone, observacao },
        }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? 'Algo deu errado. Tente novamente.');
      if (dados.pagamentoOnline && dados.urlPagamento) {
        window.location.href = dados.urlPagamento;
        return;
      }
      setSemPagamento(true);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <header className="loja-topo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.jpg" alt="Logo da Criattiva3D" />
        <h1>Loja de Natal Criattiva3D</h1>
        <p>
          Produtos úteis de Natal, impressos em 3D sob encomenda em Cachoeiro de
          Itapemirim/ES: presentes que resolvem a ceia, a árvore e a cozinha das festas —
          e continuam úteis depois que o Natal passa.
        </p>
      </header>

      <div className="loja-aviso">🎄 {AVISO_NATAL}</div>

      <section className="loja-secao">
        <h2>Kits para a cozinha das festas</h2>
        <p>Combinações que deixam a cozinha pronta para receber a família, com desconto sobre os itens avulsos.</p>
        <div className="loja-grade">
          {KITS_LOJA.map((item) => (
            <CardItem key={item.id} item={item} aoAdicionar={adicionar} />
          ))}
        </div>
      </section>

      <section className="loja-secao">
        <h2>Natal útil</h2>
        <p>
          Marcador de lugar que vira enfeite, jogo para a família depois da ceia e enfeites
          que duram anos em vez de descartáveis.
        </p>
        <div className="loja-grade">
          {NATAL_LOJA.map((item) => (
            <CardItem key={item.id} item={item} aoAdicionar={adicionar} />
          ))}
        </div>
      </section>

      {produtosAdmin.length > 0 && (
        <section className="loja-secao">
          <h2>Novidades</h2>
          <p>Peças recém-chegadas ao catálogo.</p>
          <div className="loja-grade">
            {produtosAdmin.map((item) => (
              <CardItem key={item.id} item={item} aoAdicionar={adicionar} />
            ))}
          </div>
        </section>
      )}

      <section className="loja-secao">
        <h2>Organizadores</h2>
        <p>Escolha a cor em cada produto — só listamos os filamentos que temos em casa.</p>
        <div className="loja-grade">
          {PRODUTOS_LOJA.map((item) => (
            <CardItem key={item.id} item={item} aoAdicionar={adicionar} />
          ))}
        </div>
      </section>

      <section className="loja-carrinho" id="pedido">
        <h2>Seu pedido</h2>
        {linhas.length === 0 ? (
          <p>Seu pedido está vazio por enquanto. Adicione um kit ou produto acima.</p>
        ) : (
          <>
            {linhas.map((l) => (
              <div className="loja-linha" key={chaveLinha(l.item.id, l.cor)}>
                <span>
                  {l.item.nome} <small>({l.cor})</small>
                  <span className="loja-qtd mini">
                    <button type="button" aria-label="Diminuir" onClick={() => mudarQuantidade(l, l.quantidade - 1)}>−</button>
                    <span className="num">{l.quantidade}</span>
                    <button type="button" aria-label="Aumentar" onClick={() => mudarQuantidade(l, l.quantidade + 1)}>+</button>
                  </span>
                </span>
                <strong>{formatarPreco(l.item.preco * l.quantidade)}</strong>
              </div>
            ))}
            <div className="loja-total">Total: {formatarPreco(total)}</div>
          </>
        )}

        <label className="loja-campo">
          Seu nome
          <input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" />
        </label>
        <label className="loja-campo">
          Telefone (WhatsApp)
          <input
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            autoComplete="tel"
            inputMode="tel"
            placeholder="(28) 99999-9999"
          />
        </label>
        <label className="loja-campo">
          Observação (nome a gravar nos personalizados, para quem é o presente…)
          <textarea
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            rows={3}
          />
        </label>

        {erro && <p className="loja-erro">{erro}</p>}
        {semPagamento && (
          <p className="loja-erro">
            Pedido registrado! O pagamento online está sendo ativado —{' '}
            {WHATSAPP_LOJA
              ? 'envie o pedido pelo WhatsApp abaixo para confirmar.'
              : 'a gente entra em contato pelo telefone informado para confirmar e combinar o pagamento.'}
          </p>
        )}

        <button
          type="button"
          className="loja-finalizar"
          onClick={finalizar}
          disabled={enviando || linhas.length === 0}
        >
          {enviando ? 'Preparando…' : 'Finalizar pedido'}
        </button>
        {WHATSAPP_LOJA && linhas.length > 0 && (
          <a className="loja-whats" href={linkWhatsApp()} target="_blank" rel="noreferrer">
            Enviar pedido pelo WhatsApp
          </a>
        )}
        <p className="loja-nota">
          Pagamento via Pix ou cartão pelo Mercado Pago. Retirada ou entrega local a combinar
          em Cachoeiro de Itapemirim/ES — sem frete calculado por aqui.
        </p>
      </section>
    </>
  );
}
