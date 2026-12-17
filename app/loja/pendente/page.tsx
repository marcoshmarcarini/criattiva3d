import LojaStatus from '@/components/LojaStatus';

export default function PendentePage() {
  return (
    <LojaStatus
      icone="⏳"
      titulo="Pagamento em análise"
      texto="Seu pagamento está sendo processado (Pix e boleto podem levar um tempinho). Assim que confirmar, seu pedido entra na fila de produção e avisamos pelo telefone informado."
    />
  );
}
