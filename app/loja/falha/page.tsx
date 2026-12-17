import LojaStatus from '@/components/LojaStatus';

export default function FalhaPage() {
  return (
    <LojaStatus
      icone="💛"
      titulo="O pagamento não foi concluído"
      texto="Nada foi cobrado. Você pode voltar para a loja e tentar de novo, ou falar com a gente para combinar outra forma de pagamento."
    />
  );
}
