import Link from 'next/link';

export default function LojaStatus({
  icone,
  titulo,
  texto,
}: {
  icone: string;
  titulo: string;
  texto: string;
}) {
  return (
    <div className="loja-status">
      <div className="icone" aria-hidden>
        {icone}
      </div>
      <h1>{titulo}</h1>
      <p>{texto}</p>
      <Link href="/loja" className="botao-voltar">
        Voltar para a loja
      </Link>
    </div>
  );
}
