# Criattiva3D — Painel de Vendas

Painel em Next.js nas cores da Criattiva3D (paleta extraída da logo oficial:
bege `#F3EFEB`, rosa `#F6A6BB`, verde-menta `#A2DAC2`, lavanda `#D2CED6`)
para acompanhar as vendas da loja e lançar cada pedido.

**Telas**

- **Painel** — receita e lucro do mês, pedidos, ticket médio, gráfico dos
  últimos 6 meses, receita por canal e últimas vendas.
- **Vendas** — lançar venda (produto, canal, quantidade, preço, taxas/frete,
  custo) e histórico com filtro por mês e canal, já com o lucro calculado.
- **Produtos** — os 7 produtos do catálogo já cadastrados com custo e preço
  estimados; tudo editável.

## Rodar no seu computador

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Sem configurar nada, o painel roda em **modo
local**: os dados ficam salvos no navegador (localStorage). Bom para testar,
mas cada aparelho tem os seus dados.

## Subir na Vercel

1. Crie um repositório no GitHub e suba esta pasta (ou use o botão
   "Add New > Project" da Vercel e importe o repositório).
2. A Vercel detecta o Next.js sozinha — não precisa mudar nenhuma
   configuração de build.
3. Clique em **Deploy**. Pronto: o painel fica online no endereço
   `seu-projeto.vercel.app`.

Sem as variáveis do Firebase, o site publicado continua em modo local
(dados por navegador). Para sincronizar de verdade, conecte o Firebase:

## Conectar o seu Firebase

1. No [Console do Firebase](https://console.firebase.google.com), crie um
   projeto (ex.: `criattiva3d`).
2. **Firestore Database** → Criar banco de dados (modo produção).
3. **Authentication** → Começar → ative **E-mail/senha**.
4. **Configurações do projeto** (engrenagem) → **Seus apps** → ícone `</>`
   (Web) → registre o app e copie os valores de `firebaseConfig`.
5. Na Vercel, em **Settings > Environment Variables**, cadastre:

   | Variável | Valor do firebaseConfig |
   |---|---|
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | `apiKey` |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `projectId` |
   | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
   | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
   | `NEXT_PUBLIC_FIREBASE_APP_ID` | `appId` |

   Para rodar local com Firebase, copie `.env.local.example` para
   `.env.local` e preencha os mesmos valores.
6. No Firestore, aba **Regras**, cole e publique:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{uid}/{document=**} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```

   Isso garante que só você (logado) lê e escreve os seus dados.
7. Faça um novo deploy na Vercel (Deployments → ⋯ → Redeploy) para as
   variáveis entrarem. Ao abrir o site, ele pede login; crie sua conta na
   tela de login e os 7 produtos são cadastrados automaticamente.

Os dados ficam em `users/{seu-uid}/vendas` e `users/{seu-uid}/produtos`
no Firestore.

## Estrutura

```
app/            telas (painel, vendas, produtos, login)
components/     navegação e trava de login
lib/firebase.ts conexão com o Firebase (opcional)
lib/store.ts    dados: produtos, vendas, cálculo de receita/lucro
public/logo.jpg logo oficial da Criattiva3D
```

## Loja pública (`/loja`) e Admin (`/admin`)

A loja é uma rota pública no mesmo projeto: catálogo com os 7 produtos
próprios + 3 kits de Natal, carrinho com quantidade, nome/telefone do
cliente e observação (cor desejada). O painel continua exigindo login e
não aparece na loja; `/admin` é a entrada do painel, com atalhos para
Painel, Vendas, Produtos, Calculadora e a lista de pedidos da loja.

**Preços, kits e WhatsApp ficam num arquivo só: `lib/loja.ts`.**
É lá que você ajusta valores e preenche `WHATSAPP_LOJA`
(ex.: `'5528999999999'`; vazio esconde o botão de WhatsApp).

### Ligar o pagamento (Mercado Pago Checkout Pro via API de Orders)

1. Acesse [mercadopago.com.br/developers](https://www.mercadopago.com.br/developers)
   logado na sua conta e clique em **Suas integrações → Criar aplicação**:
   solução **Checkout Pro** e, em Tipo de API, **API de Orders**
   (a API de Preferences está sendo descontinuada).
2. Dentro da aplicação, em **Credenciais de produção**, copie o
   **Access Token** (começa com `APP_USR-`). Para testar antes, use o
   token de **Credenciais de teste** e os cartões de teste do MP.
3. Na Vercel, em **Settings → Environment Variables**, cadastre
   `MERCADO_PAGO_ACCESS_TOKEN` com esse valor (sem `NEXT_PUBLIC_` —
   é segredo e só o servidor usa). Faça um redeploy.
4. **Webhook:** na aplicação do MP, em **Webhooks**, configure a URL
   `https://SEU-DOMINIO/api/mercadopago/webhook` com o evento
   **Order (Mercado Pago)**. É ele que marca o pedido como
   pago/pendente/recusado. Na API de Orders a notificação é configurada
   só no painel (não há `notification_url` por order). O segredo de
   assinatura mostrado ali pode ir em `MERCADO_PAGO_WEBHOOK_SECRET`
   (opcional).
5. Defina também `NEXT_PUBLIC_SITE_URL` com a URL pública
   (ex.: `https://criattiva3d.vercel.app`) para o Open Graph.

Sem o token, a loja funciona mesmo assim: registra o pedido, avisa que o
pagamento online está sendo ativado e oferece o envio pelo WhatsApp.

### Regra do Firestore para os pedidos da loja

Os pedidos são salvos na coleção `pedidos_loja`. A regra atual do painel
(só `users/{uid}`) **não** permite essa escrita — adicione o bloco abaixo
às regras existentes, sem apagar o bloco `users/{uid}`:

```
match /pedidos_loja/{pedidoId} {
  // cliente cria o pedido pelo checkout; ninguém lê sem login
  allow create: if request.resource.data.status in
      ['aguardando_pagamento', 'sem_pagamento_online']
    && request.resource.data.total is number
    && request.resource.data.total > 0;
  // você (logado) lê e gerencia; o webhook atualiza o status
  allow read: if request.auth != null;
  allow update: if request.auth != null
    || request.resource.data.diff(resource.data).affectedKeys()
         .hasOnly(['status', 'mercadoPago']);
  allow delete: if request.auth != null;
}
```

Observação honesta: o `update` sem login existe para o webhook do
Mercado Pago conseguir marcar o pedido como pago (ele roda no servidor,
sem usuário logado) e está limitado aos campos `status`/`mercadoPago`.
O código não confia na notificação: consulta o pagamento na API do MP
com o seu token antes de mudar qualquer status. Se um dia quiser fechar
isso de vez, o caminho é Firebase Admin SDK com conta de serviço no
servidor — aí a regra vira só `allow read, write: if request.auth != null`.

### Aviso de compra no WhatsApp (CallMeBot)

Quando entra um pedido novo e quando o pagamento é confirmado, a loja
manda um WhatsApp para o Marcos e para a Mabelly via
[CallMeBot](https://www.callmebot.com/blog/free-api-whatsapp-messages/)
(grátis, uso pessoal). Cada celular ativa uma vez:

1. Salve o número do bot **+34 623 78 95 80** nos contatos do celular
   (o número pode mudar um dia — confira na página do CallMeBot acima).
2. Envie para esse contato, pelo WhatsApp, exatamente esta mensagem:
   `I allow callmebot to send me messages`
3. O bot responde "API Activated for your phone number. Your APIKEY
   is ..." — essa é a sua apikey. Se não responder em 2 minutos, tente
   de novo depois de 24h (orientação do próprio CallMeBot).
4. Na Vercel, em **Settings → Environment Variables** (ambiente
   **Production**), cadastre as quatro variáveis abaixo e faça
   **Redeploy**:

   | Variável | Valor |
   |---|---|
   | `CALLMEBOT_MARCOS_PHONE` | `+5528999220322` |
   | `CALLMEBOT_MARCOS_APIKEY` | apikey que o bot mandou para o Marcos |
   | `CALLMEBOT_MABELLY_PHONE` | `+5528999248804` |
   | `CALLMEBOT_MABELLY_APIKEY` | apikey que o bot mandou para a Mabelly |

Sem as variáveis (ou se o CallMeBot falhar), a loja funciona igual —
só não manda o aviso e registra no log. A apikey é segredo: nunca
cole no código, no GitHub nem no chat; só na Vercel.

### Deploy

Mesmo fluxo de sempre: subir o projeto (GitHub ou zip) e a Vercel faz o
deploy. Depois de cadastrar as variáveis novas, faça **Redeploy** para
elas entrarem. A loja fica em `https://SEU-DOMINIO/loja` — é esse link
que circula no WhatsApp.

### Produtos extras pelo admin (`produtos_loja`)

No `/admin` dá para cadastrar produtos novos (nome, preço, descrição,
URL da imagem, categoria, ativo/inativo e cores disponíveis entre os
filamentos que você tem). Produto ativo aparece na `/loja` na hora, na
seção "Novidades", e entra no checkout com o preço do Firestore
(recalculado no servidor). Imagem é por URL — cole o link da foto da
peça impressa; upload direto não foi incluído para não exigir Firebase
Storage. Regra do Firestore (adicione às existentes):

```
match /produtos_loja/{produtoId} {
  allow read: if true;
  allow write: if request.auth != null;
}
```

### Itens de Natal licenciados e cores

A seção "Natal útil" traz itens com licença comercial verificada
(CC BY / CC BY-SA), com crédito do autor + link do modelo no card —
condição da licença, não remova. As imagens são placeholders da marca;
troque o campo `imagem` em `lib/loja.ts` pela foto da sua peça impressa.
Cada produto tem seletor de cor limitado aos filamentos em casa
(PLA branco/vermelho/violeta/cinza/verde/bege matte; PETG
rosa/dourado/preto nos itens de área úmida); a cor vai para o carrinho,
o pedido e o Mercado Pago. Mesmo produto em cores diferentes vira
linhas separadas no carrinho.
