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
    imagem: '/loja/pia-ambientacao.jpg',
    cores: PETG,
    categoria: 'Organizadores',
  },
  {
    id: 'utensilios',
    nome: 'Porta-utensílios de cozinha',
    descricao: 'Base antitombo com divisória interna para colheres, espátulas e conchas. PETG.',
    preco: 79.9,
    imagem: '/loja/utensilios-ambientacao.jpg',
    cores: PETG,
    categoria: 'Organizadores',
  },
  {
    id: 'tampas',
    nome: 'Organizador de tampas de panela',
    descricao: '4 slots para tampas de 14 a 26 cm em pé, sem aquela pilha que cai. PETG.',
    preco: 89.9,
    imagem: '/loja/tampas-ambientacao.jpg',
    cores: PETG,
    categoria: 'Organizadores',
  },
  {
    id: 'capsulas',
    nome: 'Organizador de cápsulas Dolce Gusto',
    descricao: 'Escalonado para 16 cápsulas, tudo visível e fácil de pegar na hora do café.',
    preco: 78.9,
    imagem: '/loja/capsulas-ambientacao.jpg',
    cores: PLA,
    categoria: 'Organizadores',
  },
  {
    id: 'temperos',
    nome: 'Suporte de temperos escalonado',
    descricao: '3 degraus para 12 potinhos (Ø 45–55 mm), nenhum tempero escondido atrás do outro.',
    preco: 78.9,
    imagem: '/loja/temperos-ambientacao.jpg',
    cores: PLA,
    categoria: 'Organizadores',
  },
  {
    id: 'sacolas',
    nome: 'Dispenser de sacolas plásticas',
    descricao: 'De parede, para guardar e puxar sacolinhas sem aquela gaveta bagunçada.',
    preco: 78.9,
    imagem: '/loja/sacolas-ambientacao.jpg',
    cores: PLA,
    categoria: 'Organizadores',
  },
  {
    id: 'celular',
    nome: 'Suporte de celular para cozinha',
    descricao: 'Ângulo de 65° para seguir a receita sem sujar a tela nem apoiar o celular na parede.',
    preco: 59.9,
    imagem: '/loja/celular-ambientacao.jpg',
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
    imagem: '/loja/capsulas-ambientacao.jpg',
    imagensKit: ['/loja/capsulas-ambientacao.jpg', '/loja/temperos-ambientacao.jpg'],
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
    imagem: '/loja/utensilios-ambientacao.jpg',
    imagensKit: ['/loja/utensilios-ambientacao.jpg', '/loja/tampas-ambientacao.jpg', '/loja/sacolas-ambientacao.jpg'],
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
    imagem: '/loja/pia-ambientacao.jpg',
    imagensKit: ['/loja/pia-ambientacao.jpg', '/loja/celular-ambientacao.jpg'],
    selo: 'Kit de Natal',
    cores: ['Cores a combinar'],
    categoria: 'Kits de Natal',
  },
];


/**
 * Itens de Natal com licença comercial verificada (CC BY / CC BY-SA).
 * Crédito do autor + link do modelo aparecem no card — é condição da licença.
 * Imagens de capa dos modelos licenciados, com crédito do autor no card;
 * troque `imagem` pela foto da sua peça impressa quando tiver.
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
    imagem: '/loja/natal-enfeite-arvore.jpg',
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
    imagem: '/loja/natal-enfeite-arvore.jpg',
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
    imagem: '/loja/natal-merry-christmas.jpg',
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
    imagem: '/loja/natal-merry-christmas.jpg',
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
    imagem: '/loja/natal-rena.jpg',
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
    imagem: '/loja/natal-gancho-guirlanda.jpg',
    cores: ['Preto', 'Dourado', 'Verde', 'Vermelho'],
    categoria: 'Natal',
    credito: { autor: 'Roger Thomas', modeloUrl: 'https://www.printables.com/model/50193-front-door-wreath-hanger-christmas-wreath', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-porta-copos',
    nome: 'Porta-copos natalino com base-árvore',
    descricao: 'Conjunto de 4 porta-copos guardados numa base em formato de árvore: protege a mesa da ceia e decora ao mesmo tempo.',
    preco: 49.9,
    imagem: '/loja/natal-porta-copos.jpg',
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
    imagem: '/loja/natal-suporte-joy.jpg',
    cores: ['Vermelho', 'Branco'],
    categoria: 'Natal',
    credito: { autor: 'MintyHero', modeloUrl: 'https://www.printables.com/model/1096174-joy-of-christmas-keepsake-ornament-stand-holder', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-bolinha-porta-foto',
    nome: 'Bolinha porta-foto reutilizável',
    descricao: 'Bolinha que guarda uma foto redonda (Ø 63,5 mm) com tampa que gira: troca a foto todo ano e a árvore vira álbum da família.',
    preco: 34.9,
    imagem: '/loja/natal-bolinha-porta-foto.jpg',
    cores: ['Vermelho', 'Branco', 'Verde', 'Bege matte'],
    categoria: 'Natal',
    credito: { autor: 'GK CREATIONS', modeloUrl: 'https://makerworld.com/en/models/3694913-christmas-bauble-photo-ornament-twist-lock-back', licenca: 'CC BY' },
  },
  {
    id: 'natal-quebra-cabeca-arvore',
    nome: 'Quebra-cabeça árvore de Natal',
    descricao: 'Jogo de mesa em formato de árvore com 24 desafios e 8 peças, para a família jogar depois da ceia.',
    preco: 49.9,
    imagem: '/loja/natal-quebra-cabeca-arvore.jpg',
    cores: ['Verde'],
    categoria: 'Natal',
    credito: { autor: 'heroltech', modeloUrl: 'https://www.thingiverse.com/thing:7439687', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-caixinha-presente',
    nome: 'Caixinha de presente reutilizável',
    descricao: 'Caixa travável de 65 mm para joia, doces embalados ou dinheiro — a embalagem vira parte do presente e não vai para o lixo.',
    preco: 39.9,
    imagem: '/loja/natal-caixinha-presente.jpg',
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
    imagem: '/loja/natal-marcador-coracao-kit6.jpg',
    cores: ['Vermelho', 'Branco', 'Verde', 'Dourado', 'Rosa'],
    categoria: 'Natal',
    credito: { autor: 'JH1995', modeloUrl: 'https://makerworld.com/en/models/2123618-tablecard-holder-heart', licenca: 'CC BY' },
  },
  {
    id: 'natal-porta-vela',
    nome: 'Porta-vela natalino (para vela LED)',
    descricao: 'Centro de mesa natalino para vela LED — o clima da vela sem chama perto da toalha. Use somente com vela LED: o material não é para chama real.',
    preco: 54.9,
    imagem: '/loja/natal-porta-vela.jpg',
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
  {
    id: 'natal-porta-guardanapo',
    nome: 'Porta-guardanapo de Natal',
    descricao: 'Porta-guardanapo natalino para deixar a mesa da ceia arrumada e pronta para a foto — reutilizável todo ano.',
    preco: 39.9,
    imagem: '/loja/natal-porta-guardanapo.jpg',
    selo: 'Mesa de Natal',
    cores: ['Verde', 'Vermelho', 'Branco'],
    categoria: 'Natal',
    credito: { autor: 'Marco Hits', modeloUrl: 'https://makerworld.com/en/models/3308130', licenca: 'CC BY' },
  },
  {
    id: 'natal-petisqueira-arvore',
    nome: 'Petisqueira árvore de Natal',
    descricao: 'Tigelinha em formato de árvore para petiscos secos ou embrulhados na mesa da ceia (para outros alimentos, use um forro).',
    preco: 39.9,
    imagem: '/loja/natal-petisqueira-arvore.jpg',
    selo: 'Mesa de Natal',
    cores: ['Verde', 'Branco', 'Vermelho'],
    categoria: 'Natal',
    credito: { autor: 'George', modeloUrl: 'https://www.printables.com/model/1079893-christmas-tree-shaped-bowl', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-treno-centro-mesa',
    nome: 'Trenó centro de mesa / porta-doces',
    descricao: 'Trenó decorativo para o centro da mesa ou para servir doces embrulhados na noite de Natal.',
    preco: 44.9,
    imagem: '/loja/natal-treno-centro-mesa.jpg',
    selo: 'Mesa de Natal',
    cores: ['Vermelho', 'Branco', 'Dourado'],
    categoria: 'Natal',
    credito: { autor: 'Darya_Gorn', modeloUrl: 'https://makerworld.com/en/models/3486084-christmas-sleigh', licenca: 'CC BY' },
  },
  {
    id: 'natal-atomic-tree',
    nome: 'Árvore centro de mesa retrô Atomic Tree',
    descricao: 'Mini árvore estilo retrô para aparador ou centro de mesa, montada em peças — decoração que não desmancha depois do Natal.',
    preco: 44.9,
    imagem: '/loja/natal-atomic-tree.jpg',
    selo: 'Mesa de Natal',
    cores: ['Verde', 'Bege matte', 'Branco', 'Dourado'],
    categoria: 'Natal',
    credito: { autor: 'soliveira', modeloUrl: 'https://makerworld.com/en/models/3554906-atomic-tree-mid-century-christmas-decoration', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-suporte-vinho',
    nome: 'Suporte de garrafa de vinho',
    descricao: 'Suporte decorativo para a garrafa da ceia ficar em destaque na mesa.',
    preco: 44.9,
    imagem: '/loja/natal-suporte-vinho.jpg',
    selo: 'Mesa de Natal',
    cores: ['Dourado', 'Preto', 'Vermelho'],
    categoria: 'Natal',
    credito: { autor: 'Jimflc', modeloUrl: 'https://www.printables.com/model/52629-wine-holder', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-tags-garrafa-kit6',
    nome: 'Tags de garrafa de Natal — kit 6',
    descricao: 'Etiquetas natalinas para pendurar no gargalo das garrafas da ceia ou do presente. Kit com 6 peças.',
    preco: 24.9,
    imagem: '/loja/natal-tags-garrafa-kit6.svg',
    selo: 'Mesa de Natal',
    cores: ['Preto', 'Vermelho', 'Verde', 'Branco', 'Dourado'],
    categoria: 'Natal',
    credito: { autor: 'CeptoRider', modeloUrl: 'https://www.printables.com/model/262024-wine-bottle-tags', licenca: 'CC0' },
  },
  {
    id: 'natal-ponteira-estrela',
    nome: 'Ponteira estrela facetada para árvore',
    descricao: 'Estrela facetada para o topo da árvore — o acabamento que faltava, sem quebrar como as de vidro.',
    preco: 54.9,
    imagem: '/loja/natal-ponteira-estrela.svg',
    selo: 'Árvore',
    cores: ['Dourado', 'Branco', 'Bege matte'],
    categoria: 'Natal',
    credito: { autor: 'Dominik Takač', modeloUrl: 'https://www.printables.com/model/1929611-christmas-star-tree-topper-faceted-5-point-star', licenca: 'CC BY' },
  },
  {
    id: 'natal-mini-arvore-luminaria-led',
    nome: 'Mini árvore luminária LED',
    descricao: 'Mini árvore que vira luminária com vela LED dentro (LED não acompanha; nunca use vela de verdade).',
    preco: 34.9,
    imagem: '/loja/natal-mini-arvore-luminaria-led.jpg',
    selo: 'Árvore',
    cores: ['Branco', 'Bege matte', 'Verde'],
    categoria: 'Natal',
    credito: { autor: 'soliveira', modeloUrl: 'https://makerworld.com/en/models/3509601-teardrop-christmas-tree-led-tealight-lantern', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-kit-flocos-neve-12',
    nome: 'Kit enfeites floco de neve — 12 desenhos',
    descricao: 'Doze flocos de neve diferentes para espalhar pela árvore: leves, resistentes e reutilizáveis todo ano.',
    preco: 24.9,
    imagem: '/loja/natal-kit-flocos-neve-12.svg',
    selo: 'Árvore',
    cores: ['Branco', 'Violeta', 'Rosa'],
    categoria: 'Natal',
    credito: { autor: 'Vlado', modeloUrl: 'https://www.printables.com/model/655099-snowflake-ornaments', licenca: 'CC BY' },
  },
  {
    id: 'natal-ganchos-bolinhas-kit20',
    nome: 'Ganchos de reposição para bolinhas — kit 20',
    descricao: 'Capinhas/ganchos para recuperar aquelas bolinhas que perderam a tampinha. Kit com 20 peças.',
    preco: 19.9,
    imagem: '/loja/natal-ganchos-bolinhas-kit20.svg',
    selo: 'Árvore',
    cores: ['Cinza', 'Branco', 'Preto'],
    categoria: 'Natal',
    credito: { autor: 'mkosiedowski', modeloUrl: 'https://www.printables.com/model/1957237-christmas-bauble-ornament-hanger-for-crochet-lace', licenca: 'CC BY' },
  },
  {
    id: 'natal-estrela-atomic',
    nome: 'Estrela de mesa Atomic Star',
    descricao: 'Estrela retrô de mesa que combina com a Atomic Tree — sozinha ou no conjunto, decora o aparador o mês inteiro.',
    preco: 39.9,
    imagem: '/loja/natal-estrela-atomic.jpg',
    selo: 'Árvore',
    cores: ['Dourado', 'Bege matte', 'Branco'],
    categoria: 'Natal',
    credito: { autor: 'soliveira', modeloUrl: 'https://makerworld.com/en/models/3555002-atomic-star-mid-century-christmas-decoration', licenca: 'CC BY-SA 4.0' },
  },
  {
    id: 'natal-coelhinho-knitted',
    nome: 'Coelhinho estilo crochê',
    descricao: 'Bonequinho impresso em 3D com textura que imita ponto de crochê — não é crochê de verdade nem pelúcia, é peça decorativa resistente.',
    preco: 39.9,
    imagem: '/loja/natal-coelhinho-knitted.jpg',
    selo: 'Estilo crochê',
    cores: ['Branco', 'Cinza', 'Violeta', 'Rosa'],
    categoria: 'Natal',
    credito: { autor: 'Pomeranč', modeloUrl: 'https://www.printables.com/model/1661108-knitted-bunny', licenca: 'CC BY-ND' },
  },
  {
    id: 'natal-capivara-knitted',
    nome: 'Capivara estilo crochê',
    descricao: 'Capivara montável impressa em 3D com visual de crochê (não é crochê de verdade) — presente com a cara do Brasil.',
    preco: 44.9,
    imagem: '/loja/natal-capivara-knitted.jpg',
    selo: 'Estilo crochê',
    cores: ['Bege matte'],
    categoria: 'Natal',
    credito: { autor: 'Chess&Jesus', modeloUrl: 'https://www.printables.com/model/1295132-knitted-capybara-v1', licenca: 'CC BY' },
  },
  {
    id: 'natal-pinguim-knitted',
    nome: 'Pinguim estilo crochê',
    descricao: 'Pinguim montável impresso em 3D com textura de ponto de tricô/crochê — decorativo e resistente, não é pelúcia.',
    preco: 39.9,
    imagem: '/loja/natal-pinguim-knitted.jpg',
    selo: 'Estilo crochê',
    cores: ['Preto', 'Branco', 'Vermelho'],
    categoria: 'Natal',
    credito: { autor: 'Chess&Jesus', modeloUrl: 'https://www.printables.com/model/1121266-buildable-knitted-penguin', licenca: 'CC BY' },
  },
  {
    id: 'natal-alce-knitted',
    nome: 'Alce estilo crochê',
    descricao: 'Alce montável impresso em 3D com visual de crochê (não é crochê de verdade), perfeito para a decoração de Natal.',
    preco: 39.9,
    imagem: '/loja/natal-alce-knitted.jpg',
    selo: 'Estilo crochê',
    cores: ['Bege matte', 'Branco', 'Cinza'],
    categoria: 'Natal',
    credito: { autor: 'Chess&Jesus', modeloUrl: 'https://makerworld.com/en/models/1289334-buildable-knitted-moose', licenca: 'CC BY' },
  },
  {
    id: 'natal-gnomo-knitted',
    nome: 'Gnomo de Natal estilo crochê',
    descricao: 'Gnomo natalino montável impresso em 3D com textura que imita crochê — charme de handmade, resistência de impressão 3D.',
    preco: 39.9,
    imagem: '/loja/natal-gnomo-knitted.jpg',
    selo: 'Estilo crochê',
    cores: ['Vermelho', 'Branco', 'Bege matte'],
    categoria: 'Natal',
    credito: { autor: 'Chess&Jesus', modeloUrl: 'https://www.printables.com/model/1480124-knitted-gnome', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-ursinho-gummy-knitted',
    nome: 'Ursinho gummy estilo crochê',
    descricao: 'Ursinho impresso em 3D com visual de crochê (não é crochê de verdade nem macio) — lembrancinha diferente para o Natal.',
    preco: 34.9,
    imagem: '/loja/natal-ursinho-gummy-knitted.jpg',
    selo: 'Estilo crochê',
    cores: ['Rosa', 'Violeta', 'Verde', 'Vermelho'],
    categoria: 'Natal',
    credito: { autor: 'Ben the hacker', modeloUrl: 'https://www.printables.com/model/1475677-knitted-gummy-bear', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-kit-presepio-mini',
    nome: 'Kit Presépio Mini — Maria, José e Menino Jesus',
    descricao: 'Presépio miniatura em estilo chibi com as três peças, para montar o cantinho de Natal em casa com respeito e carinho.',
    preco: 89.9,
    imagem: '/loja/natal-kit-presepio-mini.jpg',
    selo: 'Sacras',
    cores: ['Violeta', 'Branco', 'Bege matte'],
    categoria: 'Natal',
    credito: { autor: 'Rankhispano', modeloUrl: 'https://makerworld.com/en/models/2048248-virgin-mary-nativity-miniature-scene', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-anjo-altar',
    nome: 'Anjo de altar',
    descricao: 'Anjo decorativo para o altar ou aparador, peça de devoção para o ano inteiro, não só para o Natal.',
    preco: 44.9,
    imagem: '/loja/natal-anjo-altar.jpg',
    selo: 'Sacras',
    cores: ['Branco', 'Bege matte', 'Dourado'],
    categoria: 'Natal',
    credito: { autor: 'Mcproject', modeloUrl: 'https://makerworld.com/en/models/2088091-angel-statue', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-cruz-mesa',
    nome: 'Cruz de mesa com suporte',
    descricao: 'Cruz com suporte para mesa de oração ou altar doméstico.',
    preco: 34.9,
    imagem: '/loja/natal-cruz-mesa.jpg',
    selo: 'Sacras',
    cores: ['Dourado', 'Bege matte', 'Preto'],
    categoria: 'Natal',
    credito: { autor: 'CrimsonDawn', modeloUrl: 'https://www.printables.com/model/269011-cross', licenca: 'CC BY-SA' },
  },
  {
    id: 'natal-cupula-litofania-presepio',
    nome: 'Cúpula litofania presépio (para LED)',
    descricao: 'Cúpula com a cena do presépio em litofania: com uma luz LED dentro (não acompanha; nunca vela de verdade), a imagem aparece acesa.',
    preco: 54.9,
    imagem: '/loja/natal-cupula-litofania-presepio.jpg',
    selo: 'Sacras',
    cores: ['Branco'],
    categoria: 'Natal',
    credito: { autor: 'Layer Forge', modeloUrl: 'https://www.printables.com/model/1879279-nativity-scene-lithophane-lamp-shade', licenca: 'CC BY-ND' },
  },
  {
    id: 'natal-presepio-detalhado-led',
    nome: 'Presépio detalhado com LED — sob encomenda',
    descricao: 'Presépio completo e detalhado, iluminado por LED, feito sob encomenda com prazo maior de produção. Combine o prazo na observação do pedido.',
    preco: 199.9,
    imagem: '/loja/natal-presepio-detalhado-led.jpg',
    selo: 'Sacras',
    cores: ['Branco', 'Bege matte', 'Dourado'],
    categoria: 'Natal',
    credito: { autor: 'Karlo Goršeta', modeloUrl: 'https://www.printables.com/model/1933266-detailed-nativity-scene-led-illuminated-christmas', licenca: 'CC0' },
  },
  {
    id: 'natal-enfeite-presepio',
    nome: 'Enfeite de presépio para árvore',
    descricao: 'Enfeite de presépio para pendurar na árvore e lembrar o sentido do Natal.',
    preco: 19.9,
    imagem: '/loja/natal-enfeite-presepio.jpg',
    selo: 'Sacras',
    cores: ['Branco', 'Violeta', 'Dourado'],
    categoria: 'Natal',
    credito: { autor: '3DontheGO', modeloUrl: 'https://makerworld.com/en/models/1579594-nativity-ornament', licenca: 'CC BY-SA' },
  },
];

export const TODOS_ITENS_LOJA: ItemLoja[] = [...KITS_LOJA, ...NATAL_LOJA, ...PRODUTOS_LOJA];

export function itemLojaPorId(id: string): ItemLoja | undefined {
  return TODOS_ITENS_LOJA.find((item) => item.id === id);
}

export const formatarPreco = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
