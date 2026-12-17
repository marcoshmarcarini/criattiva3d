/**
 * ============================================================
 *  CONFIGURAÇÃO DA LOJA — é AQUI que você mexe nos preços,
 *  produtos, kits e no WhatsApp. Não precisa tocar em mais
 *  nenhum arquivo para ajustar a vitrine.
 * ============================================================
 */

/** WhatsApp para receber pedidos (só números, com DDI+DDD).
 *  Ex.: '5528999999999'. Vazio = botão de WhatsApp some da loja. */
export const WHATSAPP_LOJA = '';

/** Aviso de prazo mostrado na loja. */
export const AVISO_NATAL =
  'Pedidos até 20/12 para entrega antes do Natal. Produção sob encomenda, ' +
  'feita uma a uma — retirada ou entrega local a combinar em Cachoeiro de Itapemirim/ES.';

export interface ItemLoja {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  /** preço "de" riscado (kits em promoção); omita se não houver */
  precoDe?: number;
  imagem: string;
  /** imagens dos itens do kit, para montar a grade no card */
  imagensKit?: string[];
  selo?: string;
  /** cores de filamento disponíveis para este item (nomes de CORES_*) */
  cores: string[];
  categoria: 'Kits de Natal' | 'Natal' | 'Organizadores' | string;
  /** crédito obrigatório de licença (CC BY/BY-SA): autor + link do modelo */
  credito?: { autor: string; modeloUrl: string; licenca: string };
  /** pede personalização na observação do pedido (ex.: nome a gravar) */
  personalizavel?: string;
}

/** Cores que o Marcos realmente tem em casa. `hex` é só para a bolinha da loja. */
export const CORES_PLA = [
  { nome: 'Branco', hex: '#ffffff' },
  { nome: 'Vermelho', hex: '#c0392b' },
  { nome: 'Violeta', hex: '#8e6cc8' },
  { nome: 'Cinza', hex: '#9a9a9a' },
  { nome: 'Verde', hex: '#3d9970' },
  { nome: 'Bege matte', hex: '#d9c7a7' },
];
export const CORES_PETG = [
  { nome: 'Rosa', hex: '#f6a6bb' },
  { nome: 'Dourado', hex: '#c9a227' },
  { nome: 'Preto', hex: '#2b2b2b' },
];
export const TODAS_CORES = [...CORES_PLA, ...CORES_PETG];
export const hexDaCor = (nome: string) =>
  TODAS_CORES.find((c) => c.nome === nome)?.hex ?? '#d2ced6';

const PLA = CORES_PLA.map((c) => c.nome);
const PETG = CORES_PETG.map((c) => c.nome);

/** Produtos próprios da Criattiva3D (preços atuais dos anúncios). */
export const PRODUTOS_LOJA: ItemLoja[] = [
  {
    id: 'pia',
    nome: 'Organizador de pia',
    descricao: 'Porta-esponja e detergente com fundo drenante. PETG, feito para a área molhada da pia.',
    preco: 34.9,
    imagem: '/loja/pia.jpg',
    cores: PETG,
    categoria: 'Organizadores',
  },
  {
    id: 'utensilios',
    nome: 'Porta-utensílios de cozinha',
    descricao: 'Base antitombo com divisória interna para colheres, espátulas e conchas. PETG.',
    preco: 79.9,
    imagem: '/loja/utensilios.jpg',
    cores: PETG,
    categoria: 'Organizadores',
  },
  {
    id: 'tampas',
    nome: 'Organizador de tampas de panela',
    descricao: '4 slots para tampas de 14 a 26 cm em pé, sem aquela pilha que cai. PETG.',
    preco: 89.9,
    imagem: '/loja/tampas.jpg',
    cores: PETG,
    categoria: 'Organizadores',
  },
  {
    id: 'capsulas',
    nome: 'Organizador de cápsulas Dolce Gusto',
    descricao: 'Escalonado para 16 cápsulas, tudo visível e fácil de pegar na hora do café.',
    preco: 78.9,
    imagem: '/loja/capsulas.jpg',
    cores: PLA,
    categoria: 'Organizadores',
  },
  {
    id: 'temperos',
    nome: 'Suporte de temperos escalonado',
    descricao: '3 degraus para 12 potinhos (Ø 45–55 mm), nenhum tempero escondido atrás do outro.',
    preco: 78.9,
    imagem: '/loja/temperos.jpg',
    cores: PLA,
    categoria: 'Organizadores',
  },
  {
    id: 'sacolas',
    nome: 'Dispenser de sacolas plásticas',
    descricao: 'De parede, para guardar e puxar sacolinhas sem aquela gaveta bagunçada.',
    preco: 78.9,
    imagem: '/loja/sacolas.jpg',
    cores: PLA,
    categoria: 'Organizadores',
  },
  {
    id: 'celular',
    nome: 'Suporte de celular para cozinha',
    descricao: 'Ângulo de 65° para seguir a receita sem sujar a tela nem apoiar o celular na parede.',
    preco: 59.9,
    imagem: '/loja/celular.jpg',
    cores: PLA,
    categoria: 'Organizadores',
  },
];

/** Kits de Natal — preço fechado com desconto sobre a soma dos itens. */
export const KITS_LOJA: ItemLoja[] = [
  {
    id: 'kit-cafe-temperos',
    nome: 'Kit Café & Temperos',
    descricao: 'Organizador de cápsulas Dolce Gusto (16) + suporte de temperos para 12 potinhos.',
    preco: 139.9,
    precoDe: 157.8,
    imagem: '/loja/capsulas.jpg',
    imagensKit: ['/loja/capsulas.jpg', '/loja/temperos.jpg'],
    selo: 'Kit de Natal',
    cores: ['Cores a combinar'],
    categoria: 'Kits de Natal',
  },
  {
    id: 'kit-cozinha-organizada',
    nome: 'Kit Cozinha Organizada',
    descricao: 'Porta-utensílios + organizador de tampas + dispenser de sacolas.',
    preco: 219.9,
    precoDe: 248.7,
    imagem: '/loja/utensilios.jpg',
    imagensKit: ['/loja/utensilios.jpg', '/loja/tampas.jpg', '/loja/sacolas.jpg'],
    selo: 'Kit de Natal',
    cores: ['Cores a combinar'],
    categoria: 'Kits de Natal',
  },
  {
    id: 'kit-pia-pratica',
    nome: 'Kit Pia Prática',
    descricao: 'Organizador de pia drenante + suporte de celular para seguir receitas.',
    preco: 84.9,
    precoDe: 94.8,
    imagem: '/loja/pia.jpg',
    imagensKit: ['/loja/pia.jpg', '/loja/celular.jpg'],
    selo: 'Kit de Natal',
    cores: ['Cores a combinar'],
    categoria: 'Kits de Natal',
  },
];


/**
 * Itens de Natal com licença comercial verificada (CC BY / CC BY-SA).
 * Crédito do autor + link do modelo aparecem no card — é condição da licença.
 * Imagens são placeholders da marca: troque `imagem` pela foto da peça
 * impressa quando tiver (ou cadastre a foto pelo admin num produto novo).
 */
export const NATAL_LOJA: ItemLoja[] = [
  {
    id: 'natal-place-card',
    nome: 'Marcador de lugar personalizado com nome',
    descricao:
      'Marca o lugar de cada convidado na ceia e depois vira enfeite de árvore — ' +
      'a lembrança que não vai para o lixo no dia 26. Escreva o nome a gravar na observação do pedido.',
    preco: 24.9,
    imagem: '/loja/natal-place-card.svg',
    selo: 'Personalizado',
    cores: PLA,
    categoria: 'Natal',
    personalizavel: 'nome a gravar',
    credito: {
      autor: 'Artlab3dNapoli',
      modeloUrl:
        'https://makerworld.com/en/models/3664101-full-permission-christmas-place-card-ornament',
      licenca: 'CC BY 4.0',
    },
  },
  {
    id: 'natal-place-card-kit4',
    nome: 'Kit 4 marcadores de lugar personalizados',
    descricao:
      'Quatro marcadores com os nomes da família para a mesa da ceia — e enfeite de árvore ' +
      'para os próximos Natais. Escreva os 4 nomes na observação do pedido.',
    preco: 79.9,
    precoDe: 99.6,
    imagem: '/loja/natal-place-card.svg',
    selo: 'Personalizado',
    cores: PLA,
    categoria: 'Natal',
    personalizavel: 'os 4 nomes a gravar',
    credito: {
      autor: 'Artlab3dNapoli',
      modeloUrl:
        'https://makerworld.com/en/models/3664101-full-permission-christmas-place-card-ornament',
      licenca: 'CC BY 4.0',
    },
  },
  {
    id: 'natal-enfeite-arvore',
    nome: 'Enfeite de árvore plaquinha',
    descricao:
      'Enfeite leve e resistente para a árvore — não quebra se cair, ao contrário da bolinha ' +
      'de vidro, e dura de um Natal para o outro.',
    preco: 19.9,
    imagem: '/loja/natal-enfeite-arvore.svg',
    cores: [...PLA, 'Dourado'],
    categoria: 'Natal',
    credito: {
      autor: 'hlrcreations',
      modeloUrl: 'https://makerworld.com/en/models/57334-tree-christmas-ornament',
      licenca: 'CC BY-SA',
    },
  },
  {
    id: 'natal-enfeite-arvore-kit4',
    nome: 'Kit 4 enfeites de árvore plaquinha',
    descricao:
      'Quatro enfeites para montar a árvore sem medo de quebra — ótimo para casa com criança ' +
      'e gato curioso. Pode misturar as cores: conte na observação.',
    preco: 59.9,
    precoDe: 79.6,
    imagem: '/loja/natal-enfeite-arvore.svg',
    cores: [...PLA, 'Dourado'],
    categoria: 'Natal',
    credito: {
      autor: 'hlrcreations',
      modeloUrl: 'https://makerworld.com/en/models/57334-tree-christmas-ornament',
      licenca: 'CC BY-SA',
    },
  },
  {
    id: 'natal-bolinha-diamond',
    nome: 'Bolinha Diamond 50 mm',
    descricao:
      'Bolinha em espiral facetada, leve e com relevo que pega a luz da árvore. Parede fina ' +
      'e delicada: tratamos com cuidado na entrega. Nas cores dos nossos filamentos.',
    preco: 24.9,
    imagem: '/loja/natal-bolinha-diamond.svg',
    cores: [...PLA, 'Dourado', 'Rosa'],
    categoria: 'Natal',
    credito: {
      autor: 'Ornament Craft',
      modeloUrl:
        'https://makerworld.com/en/models/3471146-diamond-christmas-ornament-50mm-silk-vase-mode',
      licenca: 'CC BY 4.0',
    },
  },
  {
    id: 'natal-jogo-da-velha',
    nome: 'Jogo da velha boneco de neve',
    descricao:
      'Tabuleiro com peças de estrela e árvore para jogar com a família depois da ceia — ' +
      'presente que sai da caixa e vai para a mesa, não para a gaveta.',
    preco: 54.9,
    imagem: '/loja/natal-jogo-da-velha.svg',
    cores: ['Cores a combinar'],
    categoria: 'Natal',
    credito: {
      autor: 'vanek_3d',
      modeloUrl:
        'https://makerworld.com/en/models/3723620-christmas-snowman-tic-tac-toe-game-free-to-sell',
      licenca: 'CC BY 4.0',
    },
  },
  {
    id: 'natal-merry-christmas',
    nome: 'Enfeite de árvore Merry Christmas',
    descricao: 'Plaquinha com letras em relevo, leve e resistente — enfeite que dura de um Natal para o outro.',
    preco: 19.9,
    imagem: '/loja/natal-merry-christmas.svg',
    cores: [...PLA, 'Dourado'],
    categoria: 'Natal',
    credito: { autor: 'hlrcreations', modeloUrl: 'https://makerworld.com/en/models/75707-merry-christmas-tree-ornament', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-merry-christmas-kit4',
    nome: 'Kit 4 enfeites Merry Christmas',
    descricao: 'Quatro plaquinhas para a árvore; pode misturar cores e com o enfeite arvorezinha — conte na observação.',
    preco: 59.9,
    precoDe: 79.6,
    imagem: '/loja/natal-merry-christmas.svg',
    cores: [...PLA, 'Dourado'],
    categoria: 'Natal',
    credito: { autor: 'hlrcreations', modeloUrl: 'https://makerworld.com/en/models/75707-merry-christmas-tree-ornament', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-bolinha-diamond-kit4',
    nome: 'Kit 4 bolinhas Diamond 50 mm',
    descricao: 'Quatro bolinhas facetadas em espiral para a árvore. Parede fina e delicada, embaladas com cuidado.',
    preco: 79.9,
    precoDe: 99.6,
    imagem: '/loja/natal-bolinha-diamond.svg',
    cores: [...PLA, 'Dourado', 'Rosa'],
    categoria: 'Natal',
    credito: { autor: 'Ornament Craft', modeloUrl: 'https://makerworld.com/en/models/3471146-diamond-christmas-ornament-50mm-silk-vase-mode', licenca: 'CC BY 4.0' },
  },
  {
    id: 'natal-bengala-doce',
    nome: 'Bengala doce decorativa',
    descricao: 'Peça de destaque vermelho e branco para a árvore ou a porta — grande, para aparecer na foto da família.',
    preco: 39.9,
    imagem: '/loja/natal-bengala-doce.svg',
    cores: ['Vermelho e branco'],
    categoria: 'Natal',
    credito: { autor: 'autor do modelo no MakerWorld', modeloUrl: 'https://makerworld.com/en/models/3381864-candy-cane-tree-ornament', licenca: 'CC BY-ND' },
  },
  {
    id: 'natal-boneco-neve-articulado',
    nome: 'Boneco de neve articulado',
    descricao: 'Enfeite que também é fidget: mexe nas articulações e pendura na árvore. Branco com chapéu colorido.',
    preco: 34.9,
    imagem: '/loja/natal-boneco-neve.svg',
    cores: ['Branco'],
    categoria: 'Natal',
    credito: { autor: '3D Printy', modeloUrl: 'https://www.printables.com/model/332880-articulated-snowman-fidget-ornament', licenca: 'CC BY 4.0' },
  },
  {
    id: 'natal-rena',
    nome: 'Rena decorativa',
    descricao: 'Rena de prateleira para o aparador ou a mesa da ceia, em bege matte com detalhes coloridos.',
    preco: 34.9,
    imagem: '/loja/natal-rena.svg',
    cores: ['Bege matte', 'Branco', 'Cinza'],
    categoria: 'Natal',
    credito: { autor: 'Kalvi', modeloUrl: 'https://makerworld.com/en/models/2103499-reindeer-figurine', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-guirlanda',
    nome: 'Guirlanda de Natal',
    descricao: 'Guirlanda colorida para a porta, leve e reutilizável todo ano — sem desmanchar como a de galhos.',
    preco: 29.9,
    imagem: '/loja/natal-guirlanda.svg',
    cores: ['Verde e vermelho', 'Verde'],
    categoria: 'Natal',
    credito: { autor: 'Stone Age Sculptor', modeloUrl: 'https://www.printables.com/model/1483707-christmas-wreath', licenca: 'CC0' },
  },
  {
    id: 'natal-gancho-guirlanda',
    nome: 'Gancho de guirlanda para porta',
    descricao: 'Pendura a guirlanda na porta sem furar nem colar. Conte a espessura da sua porta na observação para conferirmos o encaixe.',
    preco: 29.9,
    imagem: '/loja/natal-gancho-guirlanda.svg',
    cores: ['Preto', 'Dourado', 'Verde', 'Vermelho'],
    categoria: 'Natal',
    credito: { autor: 'Roger Thomas', modeloUrl: 'https://www.printables.com/model/50193-front-door-wreath-hanger-christmas-wreath', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-porta-copos',
    nome: 'Porta-copos natalino com base-árvore',
    descricao: 'Conjunto de 4 porta-copos guardados numa base em formato de árvore: protege a mesa da ceia e decora ao mesmo tempo.',
    preco: 49.9,
    imagem: '/loja/natal-porta-copos.svg',
    cores: ['Verde', 'Vermelho', 'Bege matte'],
    categoria: 'Natal',
    credito: { autor: 'Fr3D', modeloUrl: 'https://makerworld.com/en/models/3554424-christmas-cup-holder', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-caixa-cartao-presente',
    nome: 'Caixa reutilizável para cartão-presente',
    descricao: 'Caixinha que abre girando o laço, para cartão-presente ou dinheiro dobrado. Substitui o envelope descartável e vira parte do presente.',
    preco: 44.9,
    imagem: '/loja/natal-caixa-cartao.svg',
    cores: ['Vermelho', 'Verde', 'Branco'],
    categoria: 'Natal',
    credito: { autor: 'PawełR', modeloUrl: 'https://www.printables.com/model/1942936-north-pole-parcel-twist-to-open-christmas-gift-car', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-suporte-joy',
    nome: 'Suporte JOY para enfeite especial',
    descricao: 'Exibe aquele enfeite de estimação — foto, primeiro Natal do bebê — no aparador, fora da árvore. O enfeite pendurado não acompanha.',
    preco: 49.9,
    imagem: '/loja/natal-suporte-joy.svg',
    cores: ['Vermelho', 'Branco'],
    categoria: 'Natal',
    credito: { autor: 'MintyHero', modeloUrl: 'https://www.printables.com/model/1096174-joy-of-christmas-keepsake-ornament-stand-holder', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-bolinha-porta-foto',
    nome: 'Bolinha porta-foto reutilizável',
    descricao: 'Bolinha que guarda uma foto redonda (Ø 63,5 mm) com tampa que gira: troca a foto todo ano e a árvore vira álbum da família.',
    preco: 34.9,
    imagem: '/loja/natal-bolinha-foto.svg',
    cores: ['Vermelho', 'Branco', 'Verde', 'Bege matte'],
    categoria: 'Natal',
    credito: { autor: 'GK CREATIONS', modeloUrl: 'https://makerworld.com/en/models/3694913-christmas-bauble-photo-ornament-twist-lock-back', licenca: 'CC BY' },
  },
  {
    id: 'natal-quebra-cabeca-arvore',
    nome: 'Quebra-cabeça árvore de Natal',
    descricao: 'Jogo de mesa em formato de árvore com 24 desafios e 8 peças, para a família jogar depois da ceia.',
    preco: 49.9,
    imagem: '/loja/natal-quebra-cabeca.svg',
    cores: ['Verde'],
    categoria: 'Natal',
    credito: { autor: 'heroltech', modeloUrl: 'https://www.thingiverse.com/thing:7439687', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-caixinha-presente',
    nome: 'Caixinha de presente reutilizável',
    descricao: 'Caixa travável de 65 mm para joia, doces embalados ou dinheiro — a embalagem vira parte do presente e não vai para o lixo.',
    preco: 39.9,
    imagem: '/loja/natal-caixinha-presente.svg',
    cores: ['Verde', 'Vermelho'],
    categoria: 'Natal',
    credito: { autor: 's7emar', modeloUrl: 'https://www.printables.com/model/689070-christmas-gift-box', licenca: 'CC BY 4.0' },
  },
  {
    id: 'natal-argolas-guardanapo',
    nome: 'Argolas de guardanapo natalinas — kit 6',
    descricao: 'Seis argolas (rena, Papai Noel, árvore, floco, boneco de neve e estrela) para deixar a mesa da ceia pronta para a foto.',
    preco: 54.9,
    imagem: '/loja/natal-argolas-guardanapo.svg',
    cores: ['Vermelho', 'Branco', 'Bege matte'],
    categoria: 'Natal',
    credito: { autor: 'PawełR', modeloUrl: 'https://www.printables.com/model/1942984-noel-table-collection-6-christmas-napkin-rings', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-marcador-coracao-kit6',
    nome: 'Marcadores de lugar coração — kit 6',
    descricao: 'Suportes em coração para o cartão com o nome de cada convidado no jantar de Natal. Kit com 6 peças.',
    preco: 39.9,
    imagem: '/loja/natal-marcador-coracao.svg',
    cores: ['Vermelho', 'Branco', 'Verde', 'Dourado', 'Rosa'],
    categoria: 'Natal',
    credito: { autor: 'JH1995', modeloUrl: 'https://makerworld.com/en/models/2123618-tablecard-holder-heart', licenca: 'CC BY' },
  },
  {
    id: 'natal-porta-vela',
    nome: 'Porta-vela natalino (para vela LED)',
    descricao: 'Centro de mesa natalino para vela LED — o clima da vela sem chama perto da toalha. Use somente com vela LED: o material não é para chama real.',
    preco: 54.9,
    imagem: '/loja/natal-porta-vela.svg',
    cores: ['Branco', 'Vermelho', 'Verde', 'Dourado'],
    categoria: 'Natal',
    credito: { autor: 'ZumDag', modeloUrl: 'https://makerworld.com/en/models/74610-christmas-candle-holder', licenca: 'CC BY' },
  },
  {
    id: 'natal-cortadores-biscoito',
    nome: 'Cortadores de biscoito natalinos — kit',
    descricao: 'Kit de cortadores para preparar os biscoitos de Natal em família. Contato breve com a massa, lavar à mão em água morna; para maior cuidado, use filme plástico entre o cortador e a massa.',
    preco: 34.9,
    imagem: '/loja/natal-cortadores-biscoito.svg',
    cores: ['Vermelho', 'Verde', 'Branco'],
    categoria: 'Natal',
    credito: { autor: 'Wessel van Aswegen', modeloUrl: 'https://www.printables.com/model/100820-christmas-cookie-cutters', licenca: 'CC BY 4.0' },
  },
];

export const TODOS_ITENS_LOJA: ItemLoja[] = [...KITS_LOJA, ...NATAL_LOJA, ...PRODUTOS_LOJA];

export function itemLojaPorId(id: string): ItemLoja | undefined {
  return TODOS_ITENS_LOJA.find((item) => item.id === id);
}

export const formatarPreco = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
