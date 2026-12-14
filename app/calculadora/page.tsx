'use client';

import { useEffect, useMemo, useState } from 'react';
import { formatarReal, listarProdutos, type Produto } from '@/lib/store';

interface Premissas {
  plaKg: number;
  petgKg: number;
  energiaKwh: number;
  potenciaW: number;
  horaMaquina: number;
  maoDeObraHora: number;
  minutosManuseio: number;
  embalagem: number;
  reservaFalhas: number; // %
  comissaoClassico: number; // %
  comissaoPremium: number; // %
  freteAcima79: number; // R$ pago pelo vendedor
  margemAlvo: number; // %
}

const PREMISSAS_PADRAO: Premissas = {
  plaKg: 90,
  petgKg: 78.54,
  energiaKwh: 0.95,
  potenciaW: 150,
  horaMaquina: 2,
  maoDeObraHora: 15,
  minutosManuseio: 18,
  embalagem: 3,
  reservaFalhas: 7,
  comissaoClassico: 11.5,
  comissaoPremium: 16.5,
  freteAcima79: 13.85,
  margemAlvo: 55,
};

/** gramas e horas estimadas dos produtos do kit (editáveis na tela) */
const ESTIMATIVAS: Record<string, { gramas: number; horas: number }> = {
  pia: { gramas: 60, horas: 2 },
  utensilios: { gramas: 106, horas: 4 },
  tampas: { gramas: 109, horas: 5 },
  capsulas: { gramas: 130, horas: 7.3 },
  temperos: { gramas: 132, horas: 7.3 },
  sacolas: { gramas: 130, horas: 7.3 },
  celular: { gramas: 67, horas: 4 },
};

/** custo por unidade abaixo de R$ 79 (pacote 0,3–0,5 kg, reputação verde) */
function custoUnidade(preco: number): number {
  if (preco < 19) return 5.95;
  if (preco < 49) return 6.95;
  return 8.25;
}

interface Resultado {
  custoProducao: number;
  comissao: number;
  custoEnvio: number;
  liquido: number;
  lucro: number;
  margem: number; // %
}

function calcular(
  preco: number,
  custoProducao: number,
  comissaoPct: number,
  freteAcima79: number,
): Resultado {
  const comissao = (preco * comissaoPct) / 100;
  const custoEnvio = preco < 79 ? custoUnidade(preco) : freteAcima79;
  const liquido = preco - comissao - custoEnvio;
  const lucro = liquido - custoProducao;
  return {
    custoProducao,
    comissao,
    custoEnvio,
    liquido,
    lucro,
    margem: preco > 0 ? (lucro / preco) * 100 : 0,
  };
}

/**
 * Preço para atingir a margem-alvo (sobre o preço), já considerando
 * comissão e a virada dos R$ 79 (custo por unidade abaixo, frete acima).
 */
function precoParaMargem(
  custoProducao: number,
  comissaoPct: number,
  margemAlvoPct: number,
  freteAcima79: number,
): number {
  const denominador = 1 - comissaoPct / 100 - margemAlvoPct / 100;
  if (denominador <= 0) return 0;
  const candidatos: { preco: number; valido: boolean }[] = [];
  for (const fixo of [5.95, 6.95, 8.25, freteAcima79]) {
    const preco = (custoProducao + fixo) / denominador;
    const fixoReal = preco < 79 ? custoUnidade(preco) : freteAcima79;
    candidatos.push({ preco, valido: Math.abs(fixoReal - fixo) < 0.001 });
  }
  const validos = candidatos.filter((c) => c.valido).map((c) => c.preco);
  if (validos.length) return Math.min(...validos);
  return (custoProducao + freteAcima79) / denominador;
}

const CHAVE_PREMISSAS = 'criattiva3d:premissas-calculadora';

export default function Calculadora() {
  const [premissas, setPremissas] = useState<Premissas>(PREMISSAS_PADRAO);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [produtoId, setProdutoId] = useState('');
  const [material, setMaterial] = useState<'PLA' | 'PETG'>('PLA');
  const [gramas, setGramas] = useState(60);
  const [horas, setHoras] = useState(2);
  const [preco, setPreco] = useState(34.9);
  const [kitQtd, setKitQtd] = useState(1);
  const [tipoAnuncio, setTipoAnuncio] = useState<'classico' | 'premium'>(
    'classico',
  );

  useEffect(() => {
    try {
      const salvas = window.localStorage.getItem(CHAVE_PREMISSAS);
      if (salvas) setPremissas({ ...PREMISSAS_PADRAO, ...JSON.parse(salvas) });
    } catch {
      /* mantém o padrão */
    }
    listarProdutos()
      .then((ps) => {
        setProdutos(ps);
        if (ps.length) selecionarProduto(ps[0]);
      })
      .catch(() => setProdutos([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selecionarProduto(produto: Produto) {
    setProdutoId(produto.id);
    setMaterial(produto.material === 'PETG' ? 'PETG' : 'PLA');
    setPreco(produto.preco);
    const est = ESTIMATIVAS[produto.id];
    if (est) {
      setGramas(est.gramas);
      setHoras(est.horas);
    }
  }

  function editarPremissa(campo: keyof Premissas, valor: string) {
    const novas = { ...premissas, [campo]: Number(valor) || 0 };
    setPremissas(novas);
    window.localStorage.setItem(CHAVE_PREMISSAS, JSON.stringify(novas));
  }

  const custoUnitario = useMemo(() => {
    const filamento =
      (gramas / 1000) * (material === 'PLA' ? premissas.plaKg : premissas.petgKg);
    const energia = horas * (premissas.potenciaW / 1000) * premissas.energiaKwh;
    const maquina = horas * premissas.horaMaquina;
    const maoDeObra = (premissas.minutosManuseio / 60) * premissas.maoDeObraHora;
    const subtotal = filamento + energia + maquina + maoDeObra + premissas.embalagem;
    return {
      filamento,
      energia,
      maquina,
      maoDeObra,
      embalagem: premissas.embalagem,
      reserva: subtotal * (premissas.reservaFalhas / 100),
      total: subtotal * (1 + premissas.reservaFalhas / 100),
    };
  }, [gramas, horas, material, premissas]);

  const comissaoAtual =
    tipoAnuncio === 'classico'
      ? premissas.comissaoClassico
      : premissas.comissaoPremium;

  const unitario = calcular(
    preco,
    custoUnitario.total,
    comissaoAtual,
    premissas.freteAcima79,
  );
  const precoKit = preco * kitQtd;
  const kit = calcular(
    precoKit,
    custoUnitario.total * kitQtd,
    comissaoAtual,
    premissas.freteAcima79,
  );
  const classico = calcular(
    preco,
    custoUnitario.total,
    premissas.comissaoClassico,
    premissas.freteAcima79,
  );
  const premium = calcular(
    preco,
    custoUnitario.total,
    premissas.comissaoPremium,
    premissas.freteAcima79,
  );
  const sugerido = precoParaMargem(
    custoUnitario.total,
    comissaoAtual,
    premissas.margemAlvo,
    premissas.freteAcima79,
  );
  const equilibrio = precoParaMargem(
    custoUnitario.total,
    comissaoAtual,
    0,
    premissas.freteAcima79,
  );

  const campoPremissa = (
    rotulo: string,
    campo: keyof Premissas,
    passo = '0.01',
  ) => (
    <div className="campo">
      <label htmlFor={`premissa-${campo}`}>{rotulo}</label>
      <input
        id={`premissa-${campo}`}
        type="number"
        step={passo}
        min="0"
        value={premissas[campo]}
        onChange={(e) => editarPremissa(campo, e.target.value)}
      />
    </div>
  );

  return (
    <>
      <h1>Calculadora de precificação</h1>
      <p className="subtitulo">
        Custo de produção + taxas do Mercado Livre = lucro real. Comissão da
        sua categoria já preenchida (Clássico 11,5% · Premium 16,5%); confira
        no simulador oficial se a categoria mudar.
      </p>

      <section className="secao">
        <h2>Produto</h2>
        <div className="form-grid">
          <div className="campo">
            <label htmlFor="produto">Produto cadastrado</label>
            <select
              id="produto"
              value={produtoId}
              onChange={(e) => {
                const p = produtos.find((x) => x.id === e.target.value);
                if (p) selecionarProduto(p);
              }}
            >
              {produtos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="material">Material</label>
            <select
              id="material"
              value={material}
              onChange={(e) => setMaterial(e.target.value as 'PLA' | 'PETG')}
            >
              <option>PLA</option>
              <option>PETG</option>
            </select>
          </div>
          <div className="campo">
            <label htmlFor="gramas">Filamento (gramas)</label>
            <input
              id="gramas"
              type="number"
              min="0"
              value={gramas}
              onChange={(e) => setGramas(Number(e.target.value) || 0)}
            />
          </div>
          <div className="campo">
            <label htmlFor="horas">Tempo de impressão (horas)</label>
            <input
              id="horas"
              type="number"
              step="0.1"
              min="0"
              value={horas}
              onChange={(e) => setHoras(Number(e.target.value) || 0)}
            />
          </div>
          <div className="campo">
            <label htmlFor="preco">Preço de venda unitário (R$)</label>
            <input
              id="preco"
              type="number"
              step="0.01"
              min="0"
              value={preco}
              onChange={(e) => setPreco(Number(e.target.value) || 0)}
            />
          </div>
          <div className="campo">
            <label htmlFor="anuncio">Tipo de anúncio</label>
            <select
              id="anuncio"
              value={tipoAnuncio}
              onChange={(e) =>
                setTipoAnuncio(e.target.value as 'classico' | 'premium')
              }
            >
              <option value="classico">
                Clássico ({premissas.comissaoClassico}%)
              </option>
              <option value="premium">
                Premium ({premissas.comissaoPremium}%, parcelamento sem juros)
              </option>
            </select>
          </div>
          <div className="campo">
            <label htmlFor="kit">Kit com quantas unidades?</label>
            <select
              id="kit"
              value={kitQtd}
              onChange={(e) => setKitQtd(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 6].map((n) => (
                <option key={n} value={n}>
                  {n === 1 ? 'Unitário' : `Kit com ${n}`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <div className="cards">
        <div className="card rosa">
          <p className="rotulo">Custo de produção</p>
          <p className="valor">{formatarReal(custoUnitario.total)}</p>
        </div>
        <div className="card lavanda">
          <p className="rotulo">Você recebe (líquido ML)</p>
          <p className="valor">{formatarReal(unitario.liquido)}</p>
        </div>
        <div className="card menta">
          <p className="rotulo">Lucro por unidade</p>
          <p className="valor">{formatarReal(unitario.lucro)}</p>
        </div>
        <div className="card rosa">
          <p className="rotulo">Margem sobre o preço</p>
          <p className="valor">
            {unitario.margem.toFixed(1).replace('.', ',')}%
          </p>
        </div>
      </div>

      <section className="secao">
        <h2>Detalhe da conta (unitário)</h2>
        <div className="tabela-wrap">
          <table>
            <tbody>
              <tr><td>Filamento ({gramas} g de {material})</td><td className="numero">{formatarReal(custoUnitario.filamento)}</td></tr>
              <tr><td>Energia ({horas} h)</td><td className="numero">{formatarReal(custoUnitario.energia)}</td></tr>
              <tr><td>Hora-máquina</td><td className="numero">{formatarReal(custoUnitario.maquina)}</td></tr>
              <tr><td>Mão de obra ({premissas.minutosManuseio} min)</td><td className="numero">{formatarReal(custoUnitario.maoDeObra)}</td></tr>
              <tr><td>Embalagem</td><td className="numero">{formatarReal(custoUnitario.embalagem)}</td></tr>
              <tr><td>Reserva de falhas ({premissas.reservaFalhas}%)</td><td className="numero">{formatarReal(custoUnitario.reserva)}</td></tr>
              <tr><td><strong>Custo de produção</strong></td><td className="numero"><strong>{formatarReal(custoUnitario.total)}</strong></td></tr>
              <tr><td>Comissão Mercado Livre ({comissaoAtual}%)</td><td className="numero">− {formatarReal(unitario.comissao)}</td></tr>
              <tr>
                <td>{preco < 79 ? 'Custo por unidade (abaixo de R$ 79)' : 'Frete grátis pago por você (a partir de R$ 79)'}</td>
                <td className="numero">− {formatarReal(unitario.custoEnvio)}</td>
              </tr>
              <tr><td><strong>Lucro</strong></td><td className={`numero ${unitario.lucro >= 0 ? 'positivo' : 'negativo'}`}>{formatarReal(unitario.lucro)}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="acoes">
          <span>
            Preço de equilíbrio: <strong>{formatarReal(equilibrio)}</strong>
          </span>
          <span>
            Preço para margem de {premissas.margemAlvo}%:{' '}
            <strong>{formatarReal(sugerido)}</strong>
          </span>
          <button
            type="button"
            className="botao secundario"
            onClick={() => setPreco(Math.round(sugerido * 100) / 100)}
          >
            Usar preço sugerido
          </button>
        </div>
      </section>

      <section className="secao">
        <h2>Comparativos</h2>
        <div className="tabela-wrap">
          <table>
            <thead>
              <tr>
                <th>Cenário</th>
                <th className="numero">Preço</th>
                <th className="numero">Lucro</th>
                <th className="numero">Lucro/unidade</th>
                <th className="numero">Margem</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Clássico ({premissas.comissaoClassico}%)</td>
                <td className="numero">{formatarReal(preco)}</td>
                <td className="numero">{formatarReal(classico.lucro)}</td>
                <td className="numero">{formatarReal(classico.lucro)}</td>
                <td className="numero">{classico.margem.toFixed(1).replace('.', ',')}%</td>
              </tr>
              <tr>
                <td>Premium ({premissas.comissaoPremium}%)</td>
                <td className="numero">{formatarReal(preco)}</td>
                <td className="numero">{formatarReal(premium.lucro)}</td>
                <td className="numero">{formatarReal(premium.lucro)}</td>
                <td className="numero">{premium.margem.toFixed(1).replace('.', ',')}%</td>
              </tr>
              {kitQtd > 1 && (
                <tr>
                  <td>Kit com {kitQtd} ({tipoAnuncio === 'classico' ? 'Clássico' : 'Premium'})</td>
                  <td className="numero">{formatarReal(precoKit)}</td>
                  <td className="numero">{formatarReal(kit.lucro)}</td>
                  <td className="numero">{formatarReal(kit.lucro / kitQtd)}</td>
                  <td className="numero">{kit.margem.toFixed(1).replace('.', ',')}%</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="subtitulo" style={{ marginTop: 12 }}>
          Atenção à fronteira dos R$ 79: abaixo dela você paga o custo por
          unidade; a partir dela, o frete grátis obrigatório sai do seu bolso.
          Kit acima de R$ 79 só compensa se o lucro por unidade subir.
        </p>
      </section>

      <section className="secao">
        <h2>Premissas (editáveis, ficam salvas neste navegador)</h2>
        <div className="form-grid">
          {campoPremissa('PLA (R$/kg)', 'plaKg')}
          {campoPremissa('PETG (R$/kg)', 'petgKg')}
          {campoPremissa('Energia (R$/kWh)', 'energiaKwh')}
          {campoPremissa('Potência da impressora (W)', 'potenciaW', '1')}
          {campoPremissa('Hora-máquina (R$/h)', 'horaMaquina')}
          {campoPremissa('Mão de obra (R$/h)', 'maoDeObraHora')}
          {campoPremissa('Manuseio (minutos)', 'minutosManuseio', '1')}
          {campoPremissa('Embalagem (R$)', 'embalagem')}
          {campoPremissa('Reserva de falhas (%)', 'reservaFalhas', '0.1')}
          {campoPremissa('Comissão Clássico (%)', 'comissaoClassico', '0.1')}
          {campoPremissa('Comissão Premium (%)', 'comissaoPremium', '0.1')}
          {campoPremissa('Frete seu a partir de R$ 79 (R$)', 'freteAcima79')}
          {campoPremissa('Margem-alvo (%)', 'margemAlvo', '1')}
        </div>
      </section>
    </>
  );
}
