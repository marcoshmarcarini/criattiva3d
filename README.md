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
