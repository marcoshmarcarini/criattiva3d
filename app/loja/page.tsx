'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AVISO_NATAL,
  KITS_LOJA,
  FESTA_LOJA,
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
const CHAVE_STORAGE = 'criattiva3d-carrinho-v1';

/** Departamentos da loja, mapeados a partir de categoria/selo do catálogo. */
const DEPARTAMENTOS = [
  { id: 'todos', rotulo: 'Todos' },
  { id: 'kits', rotulo: 'Kits' },
  { id: 'organizadores', rotulo: 'Organizadores' },
  { id: 'natal-util', rotulo: 'Natal útil' },
  { id: 'mesa', rotulo: 'Mesa de Natal' },
  { id: 'arvore', rotulo: 'Árvore e bolinhas' },
  { id: 'croche', rotulo: 'Estilo crochê' },
  { id: 'sacras', rotulo: 'Sacras e presépios' },
  { id: 'festa', rotulo: 'Festa e doces' },
  { id: 'novidades', rotulo: 'Novidades' },
] as const;
type DepartamentoId = (typeof DEPARTAMENTOS)[number]['id'];

function departamentoDoItem(item: ItemLoja): DepartamentoId {
  if (item.id.startsWith('admin-')) return 'novidades';
  if (item.categoria === 'Kits de Natal') return 'kits';
  if (item.categoria === 'Organizadores') return 'organizadores';
  if (item.categoria === 'Festa e doces') return 'festa';
  switch (item.selo) {
    case 'Mesa de Natal': return 'mesa';
    case 'Árvore': return 'arvore';
    case 'Estilo crochê': return 'croche';
    case 'Sacras': return 'sacras';
    default: return 'natal-util';
  }
}

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

type Ordenacao = 'relevancia' | 'menor-preco' | 'maior-preco' | 'nome';

function CardItem({
  item,
  aoAdicionar,
}: {
  item: ItemLoja;
  aoAdicionar: (item: ItemLoja, cor: string) => void;
}) {
  const [cor, setCor] = useState(item.cores[0]);
  const [adicionado, setAdicionado] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clicarAdicionar() {
    aoAdicionar(item, cor);
    setAdicionado(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdicionado(false), 1600);
  }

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
                aria-label={c}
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
          <button
            type="button"
            className={adicionado ? 'adicionar adicionado' : 'adicionar'}
            aria-label={`Adicionar ${item.nome} ao pedido`}
            onClick={clicarAdicionar}
          >
            {adicionado ? 'Adicionado ✓' : 'Adicionar ao pedido'}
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
  const [gavetaAberta, setGavetaAberta] = useState(false);
  const [toast, setToast] = useState('');
  const [departamento, setDepartamento] = useState<DepartamentoId>('todos');
  const [busca, setBusca] = useState('');
  const [ordenacao, setOrdenacao] = useState<Ordenacao>('relevancia');
  const [produtosAdmin, setProdutosAdmin] = useState<ItemLoja[]>([]);
  const [carrinhoCarregado, setCarrinhoCarregado] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    buscarProdutosAdmin().then(setProdutosAdmin);
  }, []);

  // Restaura o carrinho salvo (só no navegador, depois da hidratação).
  useEffect(() => {
    try {
      const salvo = window.localStorage.getItem(CHAVE_STORAGE);
      if (salvo) {
        const linhasSalvas = JSON.parse(salvo) as LinhaCarrinho[];
        const restaurado: Carrinho = {};
        for (const linha of linhasSalvas) {
          if (linha?.item?.id && linha.quantidade > 0) {
            restaurado[chaveLinha(linha.item.id, linha.cor)] = linha;
          }
        }
        setCarrinho(restaurado);
      }
    } catch {
      // localStorage indisponível ou corrompido: começa vazio.
    }
    setCarrinhoCarregado(true);
  }, []);

  // Persiste a cada mudança (depois da restauração, para não apagar o salvo).
  useEffect(() => {
    if (!carrinhoCarregado) return;
    try {
      const linhas = Object.values(carrinho).filter((l) => l.quantidade > 0);
      window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify(linhas));
    } catch {
      // Sem espaço/permissão: o carrinho segue funcionando na sessão.
    }
  }, [carrinho, carrinhoCarregado]);

  // Fecha a gaveta com Esc e trava a rolagem do fundo enquanto aberta.
  useEffect(() => {
    if (!gavetaAberta) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGavetaAberta(false);
    };
    document.addEventListener('keydown', aoTeclar);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.body.style.overflow = overflowAnterior;
    };
  }, [gavetaAberta]);

  const catalogo = useMemo(
    () => [...KITS_LOJA, ...FESTA_LOJA, ...NATAL_LOJA, ...produtosAdmin, ...PRODUTOS_LOJA],
    [produtosAdmin],
  );

  const departamentosVisiveis = useMemo(
    () =>
      DEPARTAMENTOS.filter(
        (d) => d.id === 'todos' || catalogo.some((item) => departamentoDoItem(item) === d.id),
      ),
    [catalogo],
  );

  const itensVisiveis = useMemo(() => {
    const termo = normalizar(busca.trim());
    const filtrados = catalogo.filter((item) => {
      if (departamento !== 'todos' && departamentoDoItem(item) !== departamento) return false;
      if (!termo) return true;
      return normalizar(`${item.nome} ${item.descricao} ${item.selo ?? ''}`).includes(termo);
    });
    switch (ordenacao) {
      case 'menor-preco': return [...filtrados].sort((a, b) => a.preco - b.preco);
      case 'maior-preco': return [...filtrados].sort((a, b) => b.preco - a.preco);
      case 'nome': return [...filtrados].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      default: return filtrados;
    }
  }, [catalogo, departamento, busca, ordenacao]);

  const linhas = useMemo(
    () => Object.values(carrinho).filter((l) => l.quantidade > 0),
    [carrinho],
  );
  const total = linhas.reduce((soma, l) => soma + l.item.preco * l.quantidade, 0);
  const totalItens = linhas.reduce((soma, l) => soma + l.quantidade, 0);

  function mostrarToast(mensagem: string) {
    setToast(mensagem);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  }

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
    mostrarToast(`${item.nome} (${cor}) entrou no seu pedido ✓`);
  }
  function mudarQuantidade(linha: LinhaCarrinho, quantidade: number) {
    const chave = chaveLinha(linha.item.id, linha.cor);
    setCarrinho((atual) => ({
      ...atual,
      [chave]: { ...linha, quantidade: Math.max(0, Math.min(20, quantidade)) },
    }));
    setSemPagamento(false);
  }
  function remover(linha: LinhaCarrinho) {
    mudarQuantidade(linha, 0);
  }

  function irParaPedido() {
    setGavetaAberta(false);
    document.getElementById('pedido')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  const rotuloDepartamento =
    DEPARTAMENTOS.find((d) => d.id === departamento)?.rotulo ?? 'Produtos';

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

      <div className="loja-barra">
        <div className="loja-barra-linha">
          <label className="loja-busca">
            <span className="loja-sr">Buscar produto</span>
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar: presépio, bolinha, tempero…"
              aria-label="Buscar produto"
            />
          </label>
          <label className="loja-ordenar">
            <span className="loja-sr">Ordenar produtos</span>
            <select
              value={ordenacao}
              onChange={(e) => setOrdenacao(e.target.value as Ordenacao)}
              aria-label="Ordenar produtos"
            >
              <option value="relevancia">Destaques</option>
              <option value="menor-preco">Menor preço</option>
              <option value="maior-preco">Maior preço</option>
              <option value="nome">Nome (A–Z)</option>
            </select>
          </label>
          <button
            type="button"
            className="loja-botao-carrinho"
            onClick={() => setGavetaAberta(true)}
            aria-label={`Abrir carrinho, ${totalItens} ${totalItens === 1 ? 'item' : 'itens'}`}
          >
            <span aria-hidden="true">🛒</span> Carrinho
            {totalItens > 0 && <span className="loja-contador">{totalItens}</span>}
          </button>
        </div>
        <nav className="loja-departamentos" aria-label="Departamentos da loja">
          {departamentosVisiveis.map((d) => (
            <button
              key={d.id}
              type="button"
              className={departamento === d.id ? 'loja-chip ativa' : 'loja-chip'}
              aria-pressed={departamento === d.id}
              onClick={() => setDepartamento(d.id)}
            >
              {d.rotulo}
            </button>
          ))}
        </nav>
      </div>

      <section className="loja-secao" aria-live="polite">
        <h2>{departamento === 'todos' && !busca.trim() ? 'Todos os produtos' : rotuloDepartamento}</h2>
        <p>
          {itensVisiveis.length}{' '}
          {itensVisiveis.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
          {busca.trim() && <> para “{busca.trim()}”</>}. Escolha a cor em cada produto — só
          listamos os filamentos que temos em casa.
        </p>
        {itensVisiveis.length === 0 ? (
          <div className="loja-vazio">
            <p>Nenhum produto encontrado por aqui. 🎄</p>
            <p>Tente outra palavra ou volte para todos os departamentos.</p>
            <button
              type="button"
              className="loja-chip ativa"
              onClick={() => { setBusca(''); setDepartamento('todos'); }}
            >
              Ver todos os produtos
            </button>
          </div>
        ) : (
          <div className="loja-grade">
            {itensVisiveis.map((item) => (
              <CardItem key={item.id} item={item} aoAdicionar={adicionar} />
            ))}
          </div>
        )}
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
                    <button type="button" aria-label={`Diminuir ${l.item.nome}`} onClick={() => mudarQuantidade(l, l.quantidade - 1)}>−</button>
                    <span className="num">{l.quantidade}</span>
                    <button type="button" aria-label={`Aumentar ${l.item.nome}`} onClick={() => mudarQuantidade(l, l.quantidade + 1)}>+</button>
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

      {totalItens > 0 && !gavetaAberta && (
        <button
          type="button"
          className="loja-carrinho-flutuante"
          onClick={() => setGavetaAberta(true)}
          aria-label={`Abrir carrinho com ${totalItens} ${totalItens === 1 ? 'item' : 'itens'}, total ${formatarPreco(total)}`}
        >
          <span aria-hidden="true">🛒</span> {totalItens}{' '}
          {totalItens === 1 ? 'item' : 'itens'} · {formatarPreco(total)}
        </button>
      )}

      {toast && (
        <div className="loja-toast" role="status">
          {toast}
          <button type="button" onClick={() => { setToast(''); setGavetaAberta(true); }}>
            Ver carrinho
          </button>
        </div>
      )}

      {gavetaAberta && (
        <div className="loja-gaveta-fundo" onClick={() => setGavetaAberta(false)}>
          <aside
            className="loja-gaveta"
            role="dialog"
            aria-modal="true"
            aria-label="Seu carrinho"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="loja-gaveta-topo">
              <h2>Seu carrinho</h2>
              <button
                type="button"
                className="loja-gaveta-fechar"
                onClick={() => setGavetaAberta(false)}
                aria-label="Fechar carrinho"
                autoFocus
              >
                ✕
              </button>
            </div>
            {linhas.length === 0 ? (
              <p className="loja-gaveta-vazio">
                Seu carrinho está vazio. Adicione um produto e ele aparece aqui. 🎄
              </p>
            ) : (
              <>
                <ul className="loja-gaveta-itens">
                  {linhas.map((l) => (
                    <li key={chaveLinha(l.item.id, l.cor)} className="loja-gaveta-item">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.item.imagem} alt="" loading="lazy" />
                      <div className="loja-gaveta-info">
                        <strong>{l.item.nome}</strong>
                        <small>Cor: {l.cor}</small>
                        <small>{formatarPreco(l.item.preco)} cada</small>
                        <span className="loja-qtd mini">
                          <button type="button" aria-label={`Diminuir ${l.item.nome}`} onClick={() => mudarQuantidade(l, l.quantidade - 1)}>−</button>
                          <span className="num">{l.quantidade}</span>
                          <button type="button" aria-label={`Aumentar ${l.item.nome}`} onClick={() => mudarQuantidade(l, l.quantidade + 1)}>+</button>
                          <button
                            type="button"
                            className="loja-remover"
                            aria-label={`Remover ${l.item.nome} do carrinho`}
                            onClick={() => remover(l)}
                          >
                            Remover
                          </button>
                        </span>
                      </div>
                      <strong className="loja-gaveta-subtotal">
                        {formatarPreco(l.item.preco * l.quantidade)}
                      </strong>
                    </li>
                  ))}
                </ul>
                <div className="loja-gaveta-total">
                  <span>Total</span>
                  <strong>{formatarPreco(total)}</strong>
                </div>
                <button type="button" className="loja-finalizar" onClick={irParaPedido}>
                  Finalizar pedido
                </button>
                <button
                  type="button"
                  className="loja-continuar"
                  onClick={() => setGavetaAberta(false)}
                >
                  Continuar comprando
                </button>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
