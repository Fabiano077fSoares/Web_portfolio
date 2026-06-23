/* ============================================================
   MarketHub - Marketplace Multi-vendor
   Arquivo: app.js
   Framework: Vue.js 3 + Vue Router 4 (CDN)
   Armazenamento: localStorage
   Idioma: Português Brasileiro
   ============================================================ */

'use strict';

/* ============================================================
   SEÇÃO 1: DADOS INICIAIS (MOCK DATA)
   ============================================================ */

// Categorias disponíveis no marketplace
const dadosCategorias = [
  { id: 'eletronicos',  nome: 'Eletrônicos',   icone: '🖥️' },
  { id: 'moda',         nome: 'Moda',           icone: '👗' },
  { id: 'casa',         nome: 'Casa & Jardim',  icone: '🏠' },
  { id: 'esportes',     nome: 'Esportes',       icone: '⚽' },
  { id: 'beleza',       nome: 'Beleza',         icone: '💄' },
  { id: 'livros',       nome: 'Livros',         icone: '📚' },
];

// Vendedores registrados na plataforma
const dadosVendedores = [
  {
    id: 'v1',
    nome: 'TechStore Pro',
    descricao: 'Especialistas em eletrônicos de última geração. Oferecemos os melhores produtos tecnológicos com garantia e suporte técnico especializado.',
    categoria: 'Eletrônicos',
    avatar: '🖥️',
    banner: 'linear-gradient(135deg, #1a1a3e 0%, #2d1b69 50%, #4c1d95 100%)',
    rating: 4.8,
    totalVendas: 234,
    totalProdutos: 4,
    verificado: true,
    membro: '2023-01-15',
    email: 'tech@store.com',
    senha: 'tech123',
  },
  {
    id: 'v2',
    nome: 'Moda Brasil',
    descricao: 'As últimas tendências da moda brasileira e internacional. Roupas, acessórios e muito estilo para o seu dia a dia.',
    categoria: 'Moda',
    avatar: '👗',
    banner: 'linear-gradient(135deg, #3b0764 0%, #6b21a8 50%, #9d174d 100%)',
    rating: 4.6,
    totalVendas: 189,
    totalProdutos: 4,
    verificado: true,
    membro: '2023-03-20',
    email: 'moda@brasil.com',
    senha: 'moda123',
  },
  {
    id: 'v3',
    nome: 'Casa Encantada',
    descricao: 'Transforme sua casa em um lar encantador. Decoração, móveis e tudo que você precisa para um ambiente acolhedor.',
    categoria: 'Casa & Jardim',
    avatar: '🏠',
    banner: 'linear-gradient(135deg, #052e16 0%, #166534 50%, #16a34a 100%)',
    rating: 4.7,
    totalVendas: 312,
    totalProdutos: 4,
    verificado: false,
    membro: '2022-11-08',
    email: 'casa@encantada.com',
    senha: 'casa123',
  },
  {
    id: 'v4',
    nome: 'FitLife Sports',
    descricao: 'Equipamentos e roupas esportivas para quem leva a vida ativa a sério. Do amador ao profissional, temos o que você precisa.',
    categoria: 'Esportes',
    avatar: '⚽',
    banner: 'linear-gradient(135deg, #0c1a4b 0%, #1e3a8a 50%, #1d4ed8 100%)',
    rating: 4.5,
    totalVendas: 156,
    totalProdutos: 4,
    verificado: true,
    membro: '2023-06-10',
    email: 'fit@life.com',
    senha: 'fit123',
  },
  {
    id: 'v5',
    nome: 'Beleza Natural',
    descricao: 'Cosméticos e produtos de beleza 100% naturais e sustentáveis. Cuide-se com o melhor da natureza sem agredir o meio ambiente.',
    categoria: 'Beleza',
    avatar: '💄',
    banner: 'linear-gradient(135deg, #4a044e 0%, #7e22ce 50%, #be185d 100%)',
    rating: 4.9,
    totalVendas: 278,
    totalProdutos: 4,
    verificado: true,
    membro: '2022-09-25',
    email: 'beleza@natural.com',
    senha: 'beleza123',
  },
  {
    id: 'v6',
    nome: 'CiberLivraria',
    descricao: 'Sua livraria digital favorita. Curadoria especial de livros físicos, e-books, cadernos e papelaria fina para leitores apaixonados e profissionais criativos.',
    categoria: 'Livros',
    avatar: '📚',
    banner: 'linear-gradient(135deg, #1c0a00 0%, #7c2d12 50%, #c2410c 100%)',
    rating: 4.8,
    totalVendas: 193,
    totalProdutos: 4,
    verificado: true,
    membro: '2023-08-14',
    email: 'contato@ciberlivraria.com',
    senha: 'livros123',
  },
];

// Produtos disponíveis no marketplace (4 por vendedor = 20 no total)
const dadosProdutos = [
  // --- TechStore Pro (v1) ---
  {
    id: 'p1',
    vendedorId: 'v1',
    nome: 'Notebook Pro Ultra 15"',
    descricao: 'Notebook de alta performance com processador Intel Core i7 de 12ª geração, 16GB RAM DDR5, SSD NVMe de 512GB e tela Full HD IPS de 15 polegadas. Ideal para trabalho e entretenimento.',
    preco: 4299.90,
    precoOriginal: 5199.90,
    categoria: 'Eletrônicos',
    icone: '💻',
    estoque: 12,
    tags: ['notebook', 'i7', 'ssd', 'gamer', 'trabalho'],
    rating: 4.9,
    totalAvaliacoes: 87,
    destaque: true,
    criadoEm: '2024-01-10',
  },
  {
    id: 'p2',
    vendedorId: 'v1',
    nome: 'Smartphone Galaxy X12',
    descricao: 'Smartphone top de linha com câmera de 200MP, bateria de 5000mAh, tela AMOLED 6.7", 256GB de armazenamento e processador Snapdragon 8 Gen 2. Conectividade 5G.',
    preco: 3199.00,
    precoOriginal: null,
    categoria: 'Eletrônicos',
    icone: '📱',
    estoque: 8,
    tags: ['smartphone', '5g', 'câmera', 'android'],
    rating: 4.7,
    totalAvaliacoes: 124,
    destaque: true,
    criadoEm: '2024-02-05',
  },
  {
    id: 'p3',
    vendedorId: 'v1',
    nome: 'Fone de Ouvido Bluetooth ANC',
    descricao: 'Headphone sem fio com cancelamento ativo de ruído, driver de 40mm, 30 horas de bateria, conexão multipoint e qualidade de áudio Hi-Fi. Confortável para uso prolongado.',
    preco: 599.90,
    precoOriginal: 799.90,
    categoria: 'Eletrônicos',
    icone: '🎧',
    estoque: 25,
    tags: ['bluetooth', 'anc', 'hi-fi', 'wireless'],
    rating: 4.8,
    totalAvaliacoes: 203,
    destaque: false,
    criadoEm: '2024-01-28',
  },
  {
    id: 'p4',
    vendedorId: 'v1',
    nome: 'Monitor 4K UltraWide 34"',
    descricao: 'Monitor ultrawide 34 polegadas com resolução 4K, taxa de atualização de 144Hz, tecnologia HDR600, painel IPS e conectividade USB-C. Perfeito para produtividade e gaming.',
    preco: 2850.00,
    precoOriginal: 3500.00,
    categoria: 'Eletrônicos',
    icone: '🖥️',
    estoque: 5,
    tags: ['monitor', '4k', 'ultrawide', '144hz', 'gaming'],
    rating: 4.6,
    totalAvaliacoes: 45,
    destaque: false,
    criadoEm: '2024-03-01',
  },

  // --- Moda Brasil (v2) ---
  {
    id: 'p5',
    vendedorId: 'v2',
    nome: 'Vestido Floral Verão',
    descricao: 'Vestido midi com estampa floral vibrante, tecido leve de viscose, alças finas ajustáveis e cintura marcada. Disponível em vários tamanhos do P ao GG. Perfeito para dias quentes.',
    preco: 189.90,
    precoOriginal: 249.90,
    categoria: 'Moda',
    icone: '👗',
    estoque: 40,
    tags: ['vestido', 'floral', 'verão', 'viscose', 'midi'],
    rating: 4.5,
    totalAvaliacoes: 67,
    destaque: true,
    criadoEm: '2024-02-14',
  },
  {
    id: 'p6',
    vendedorId: 'v2',
    nome: 'Tênis Casual Urban Style',
    descricao: 'Tênis casual moderno com solado de borracha antiderrapante, cabedal em couro sintético premium, palmilha anatômica e design minimalista. Confortável para o dia a dia.',
    preco: 349.00,
    precoOriginal: null,
    categoria: 'Moda',
    icone: '👟',
    estoque: 22,
    tags: ['tênis', 'casual', 'couro', 'conforto'],
    rating: 4.7,
    totalAvaliacoes: 93,
    destaque: false,
    criadoEm: '2024-01-20',
  },
  {
    id: 'p7',
    vendedorId: 'v2',
    nome: 'Bolsa Couro Artesanal',
    descricao: 'Bolsa feminina confeccionada em couro legítimo, costura artesanal, alças duplas, compartimento interno organizado com bolso para celular. Peça exclusiva de produção limitada.',
    preco: 459.90,
    precoOriginal: 589.90,
    categoria: 'Moda',
    icone: '👜',
    estoque: 7,
    tags: ['bolsa', 'couro', 'artesanal', 'feminino', 'exclusivo'],
    rating: 4.9,
    totalAvaliacoes: 38,
    destaque: true,
    criadoEm: '2024-03-10',
  },
  {
    id: 'p8',
    vendedorId: 'v2',
    nome: 'Camiseta Estampada Premium',
    descricao: 'Camiseta 100% algodão penteado, gramatura 200g, estampa digital de alta resolução, corte regular fit, disponível em 8 cores. Lavável em máquina sem desbotamento.',
    preco: 79.90,
    precoOriginal: 99.90,
    categoria: 'Moda',
    icone: '👕',
    estoque: 60,
    tags: ['camiseta', 'algodão', 'estampada', 'casual'],
    rating: 4.3,
    totalAvaliacoes: 152,
    destaque: false,
    criadoEm: '2024-02-01',
  },

  // --- Casa Encantada (v3) ---
  {
    id: 'p9',
    vendedorId: 'v3',
    nome: 'Sofá Retrátil 3 Lugares',
    descricao: 'Sofá retrátil e reclinável com 3 lugares, estrutura em madeira maciça, espuma D33 de alta densidade, revestimento em veludo soft impermeável. Disponível em 5 cores.',
    preco: 2190.00,
    precoOriginal: 2890.00,
    categoria: 'Casa & Jardim',
    icone: '🛋️',
    estoque: 4,
    tags: ['sofá', 'retrátil', 'veludo', 'sala'],
    rating: 4.6,
    totalAvaliacoes: 56,
    destaque: true,
    criadoEm: '2023-12-15',
  },
  {
    id: 'p10',
    vendedorId: 'v3',
    nome: 'Luminária de Piso Moderna',
    descricao: 'Luminária de piso em estilo industrial, haste de metal fosco com acabamento premium, cúpula articulável de 360°, lâmpada LED incluída, bivolt automático.',
    preco: 389.90,
    precoOriginal: null,
    categoria: 'Casa & Jardim',
    icone: '💡',
    estoque: 18,
    tags: ['luminária', 'industrial', 'led', 'piso', 'decoração'],
    rating: 4.8,
    totalAvaliacoes: 41,
    destaque: false,
    criadoEm: '2024-01-05',
  },
  {
    id: 'p11',
    vendedorId: 'v3',
    nome: 'Kit Jardim Vertical',
    descricao: 'Kit completo para jardim vertical com 12 vasinhos suspensos, estrutura de bambu ecológico, substrato especial, pedrinhas decorativas e manual de plantas indicadas.',
    preco: 249.90,
    precoOriginal: 319.90,
    categoria: 'Casa & Jardim',
    icone: '🌿',
    estoque: 30,
    tags: ['jardim', 'vertical', 'plantas', 'bambu', 'decoração'],
    rating: 4.7,
    totalAvaliacoes: 78,
    destaque: false,
    criadoEm: '2024-02-20',
  },
  {
    id: 'p12',
    vendedorId: 'v3',
    nome: 'Conjunto de Panelas Antiaderente',
    descricao: 'Conjunto de 5 panelas com revestimento antiaderente de granito, fundo triplo de aço inox, cabos ergonômicos com proteção térmica, compatíveis com fogão a indução.',
    preco: 599.00,
    precoOriginal: 799.00,
    categoria: 'Casa & Jardim',
    icone: '🍳',
    estoque: 14,
    tags: ['panelas', 'antiaderente', 'granito', 'indução', 'cozinha'],
    rating: 4.5,
    totalAvaliacoes: 112,
    destaque: false,
    criadoEm: '2024-01-18',
  },

  // --- FitLife Sports (v4) ---
  {
    id: 'p13',
    vendedorId: 'v4',
    nome: 'Esteira Elétrica Pro Runner',
    descricao: 'Esteira elétrica com velocidade até 20km/h, inclinação automática de 0-15%, motor 3.0HP, tela LCD 5", 15 programas de treino, suporta até 150kg. Dobrável para fácil armazenamento.',
    preco: 3490.00,
    precoOriginal: 4290.00,
    categoria: 'Esportes',
    icone: '🏃',
    estoque: 6,
    tags: ['esteira', 'fitness', 'corrida', 'treino', 'cardio'],
    rating: 4.7,
    totalAvaliacoes: 62,
    destaque: true,
    criadoEm: '2024-02-28',
  },
  {
    id: 'p14',
    vendedorId: 'v4',
    nome: 'Kit Halteres Ajustáveis 2-20kg',
    descricao: 'Kit com 2 halteres ajustáveis de 2 a 20kg cada, sistema de ajuste rápido por discos intercambiáveis, suporte de apoio incluso, material em aço cromado com borracha antideslizante.',
    preco: 849.90,
    precoOriginal: null,
    categoria: 'Esportes',
    icone: '🏋️',
    estoque: 20,
    tags: ['halteres', 'musculação', 'ajustável', 'academia'],
    rating: 4.8,
    totalAvaliacoes: 95,
    destaque: false,
    criadoEm: '2024-01-30',
  },
  {
    id: 'p15',
    vendedorId: 'v4',
    nome: 'Bicicleta Speed Carbono 21v',
    descricao: 'Bicicleta speed com quadro de fibra de carbono, câmbio Shimano 21 velocidades, freios a disco hidráulico, rodas 700c, selim ergonômico, peso apenas 8,5kg. Para o ciclista exigente.',
    preco: 5890.00,
    precoOriginal: 7200.00,
    categoria: 'Esportes',
    icone: '🚴',
    estoque: 3,
    tags: ['bicicleta', 'speed', 'carbono', 'shimano', 'ciclismo'],
    rating: 4.9,
    totalAvaliacoes: 28,
    destaque: true,
    criadoEm: '2024-03-05',
  },
  {
    id: 'p16',
    vendedorId: 'v4',
    nome: 'Tênis Running Performance',
    descricao: 'Tênis para corrida com tecnologia de amortecimento Boost, cabedal em mesh respirável, solado de borracha Continential, drop de 8mm. Indicado para asfalto e corridas longas.',
    preco: 599.90,
    precoOriginal: 749.90,
    categoria: 'Esportes',
    icone: '👟',
    estoque: 35,
    tags: ['tênis', 'corrida', 'running', 'amortecimento', 'maratona'],
    rating: 4.6,
    totalAvaliacoes: 143,
    destaque: false,
    criadoEm: '2024-02-10',
  },

  // --- Beleza Natural (v5) ---
  {
    id: 'p17',
    vendedorId: 'v5',
    nome: 'Kit Skincare Facial Completo',
    descricao: 'Kit completo de skincare com sérum vitamina C, hidratante FPS 50, esfoliante natural de argila, tônico floral de camomila e máscara detox. Fórmulas veganas e cruelty-free.',
    preco: 299.90,
    precoOriginal: 389.90,
    categoria: 'Beleza',
    icone: '✨',
    estoque: 50,
    tags: ['skincare', 'vitamina-c', 'natural', 'vegano', 'facial'],
    rating: 4.9,
    totalAvaliacoes: 218,
    destaque: true,
    criadoEm: '2024-01-12',
  },
  {
    id: 'p18',
    vendedorId: 'v5',
    nome: 'Perfume Floral Intenso 100ml',
    descricao: 'Perfume feminino com notes de jasmim, rosa e baunilha, fixação longa duração de até 12 horas, frasco elegante de vidro borossilicato, concentração Eau de Parfum 20%.',
    preco: 249.00,
    precoOriginal: null,
    categoria: 'Beleza',
    icone: '🌸',
    estoque: 30,
    tags: ['perfume', 'floral', 'feminino', 'jasmim', 'edp'],
    rating: 4.8,
    totalAvaliacoes: 174,
    destaque: true,
    criadoEm: '2024-02-08',
  },
  {
    id: 'p19',
    vendedorId: 'v5',
    nome: 'Shampoo Hidratação Profunda',
    descricao: 'Shampoo com fórmula enriquecida com óleo de argan marroquino, queratina hidrolisada e proteínas da seda. Sem sulfatos, sem parabenos, vegano. Para cabelos ressecados e danificados.',
    preco: 89.90,
    precoOriginal: 119.90,
    categoria: 'Beleza',
    icone: '💆',
    estoque: 85,
    tags: ['shampoo', 'argan', 'queratina', 'hidratação', 'vegano'],
    rating: 4.7,
    totalAvaliacoes: 341,
    destaque: false,
    criadoEm: '2024-01-22',
  },
  {
    id: 'p20',
    vendedorId: 'v5',
    nome: 'Paleta de Sombras 24 Cores',
    descricao: 'Paleta de sombras com 24 cores altamente pigmentadas, fórmula longa duração, acabamentos matte, shimmer e glitter. Embalagem espelhada. Testado dermatologicamente, apto para peles sensíveis.',
    preco: 149.90,
    precoOriginal: 199.90,
    categoria: 'Beleza',
    icone: '🎨',
    estoque: 0,
    tags: ['sombras', 'maquiagem', 'paleta', 'glitter', 'pigmentado'],
    rating: 4.6,
    totalAvaliacoes: 287,
    destaque: false,
    criadoEm: '2024-03-08',
  },

  // --- CiberLivraria (v6) ---
  {
    id: 'p21',
    vendedorId: 'v6',
    nome: 'Dom Casmurro — Edição Especial Ilustrada',
    descricao: 'Edição especial do clássico de Machado de Assis com capa dura, ilustrações originais de artistas brasileiros contemporâneos, papel creme 80g, marcador de páginas e prefácio crítico exclusivo. Uma obra indispensável para a estante de qualquer leitor.',
    preco: 89.90,
    precoOriginal: 119.90,
    categoria: 'Livros',
    icone: '📖',
    estoque: 42,
    tags: ['literatura', 'clássico', 'machado-de-assis', 'capa-dura', 'ilustrado'],
    rating: 4.9,
    totalAvaliacoes: 316,
    destaque: true,
    criadoEm: '2024-01-20',
  },
  {
    id: 'p22',
    vendedorId: 'v6',
    nome: 'Clean Code — Código Limpo',
    descricao: 'O livro de referência de Robert C. Martin sobre boas práticas de programação. Aprenda a escrever código legível, manutenível e elegante com exemplos reais em Java. Edição nacional traduzida, 431 páginas, encadernação costurada.',
    preco: 119.00,
    precoOriginal: null,
    categoria: 'Livros',
    icone: '💡',
    estoque: 28,
    tags: ['programação', 'clean-code', 'boas-práticas', 'java', 'desenvolvimento'],
    rating: 4.8,
    totalAvaliacoes: 204,
    destaque: true,
    criadoEm: '2024-02-12',
  },
  {
    id: 'p23',
    vendedorId: 'v6',
    nome: 'Caderno Universitário 10 Matérias 200 Folhas',
    descricao: 'Caderno universitário com 10 divisórias coloridas, 200 folhas de papel reciclado 90g/m², capa dura plastificada, espiral duplo de aço, pautado com margem e numeração de páginas. Formato A4.',
    preco: 39.90,
    precoOriginal: 54.90,
    categoria: 'Livros',
    icone: '📓',
    estoque: 120,
    tags: ['caderno', 'universitário', 'a4', 'reciclado', 'espiral'],
    rating: 4.6,
    totalAvaliacoes: 478,
    destaque: false,
    criadoEm: '2024-03-01',
  },
  {
    id: 'p24',
    vendedorId: 'v6',
    nome: 'Caderno Executivo Capa de Couro Vegano',
    descricao: 'Caderno executivo premium com capa de couro vegano costurado à mão, 192 páginas de papel dot-grid 120g/m², faixa elástica de fechamento, porta-caneta lateral e bolso interno. Ideal para bullet journal, reuniões e anotações profissionais.',
    preco: 159.90,
    precoOriginal: 199.90,
    categoria: 'Livros',
    icone: '📒',
    estoque: 17,
    tags: ['caderno', 'executivo', 'couro-vegano', 'dot-grid', 'bullet-journal'],
    rating: 4.9,
    totalAvaliacoes: 132,
    destaque: false,
    criadoEm: '2024-03-10',
  },
];

/* ============================================================
   SEÇÃO 2: STORE GLOBAL (Vue.reactive)
   Centraliza todo o estado reativo da aplicação
   ============================================================ */

const store = Vue.reactive({
  // Tema atual: 'dark' (padrão) ou 'light'
  tema: 'dark',

  // Vendedor logado no momento
  vendedorAtual: null,

  // Lista de vendedores (pode ser expandida no dashboard)
  vendedores: [...dadosVendedores],

  // Lista de produtos (pode ser expandida no dashboard)
  produtos: [...dadosProdutos],

  // Carrinho de compras
  carrinho: {
    itens: [],
  },

  // Sistema de notificações toast
  toast: {
    visivel: false,
    mensagem: '',
    tipo: 'sucesso', // 'sucesso' | 'erro' | 'aviso' | 'info'
  },

  // Filtros de busca global
  busca: '',
});

/* ============================================================
   SEÇÃO 3: UTILITÁRIOS
   Funções auxiliares para formatação, persistência e busca
   ============================================================ */

/**
 * Formata um valor numérico para moeda brasileira (R$)
 * @param {number} valor - Valor a ser formatado
 * @returns {string} - Ex: "R$ 1.299,90"
 */
function formatarPreco(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor);
}

/**
 * Calcula a porcentagem de desconto entre preço atual e original
 * @param {number} preco - Preço atual
 * @param {number} precoOriginal - Preço original (sem desconto)
 * @returns {number|null} - Porcentagem de desconto ou null se não houver
 */
function calcularDesconto(preco, precoOriginal) {
  if (!precoOriginal || precoOriginal <= preco) return null;
  return Math.round(((precoOriginal - preco) / precoOriginal) * 100);
}

/**
 * Exibe uma notificação toast temporária
 * @param {string} mensagem - Texto a exibir
 * @param {string} tipo - 'sucesso' | 'erro' | 'aviso' | 'info'
 */
function mostrarToast(mensagem, tipo = 'sucesso') {
  store.toast.mensagem = mensagem;
  store.toast.tipo = tipo;
  store.toast.visivel = true;
  // Auto-fechamento após 3 segundos
  setTimeout(() => {
    store.toast.visivel = false;
  }, 3000);
}

/**
 * Salva o estado atual no localStorage
 */
function salvarStorage() {
  try {
    const dados = {
      tema: store.tema,
      vendedorAtualId: store.vendedorAtual ? store.vendedorAtual.id : null,
      carrinho: store.carrinho,
      vendedores: store.vendedores,
      produtos: store.produtos,
    };
    localStorage.setItem('markethub_dados', JSON.stringify(dados));
  } catch (e) {
    console.warn('Erro ao salvar no localStorage:', e);
  }
}

/**
 * Carrega os dados do localStorage para o store
 */
function carregarStorage() {
  try {
    const raw = localStorage.getItem('markethub_dados');
    if (!raw) return;
    const dados = JSON.parse(raw);

    // Restaurar tema
    if (dados.tema) store.tema = dados.tema;

    // Restaurar carrinho
    if (dados.carrinho) store.carrinho = dados.carrinho;

    // Restaurar produtos e vendedores customizados
    if (dados.vendedores && dados.vendedores.length >= dadosVendedores.length) {
      store.vendedores = dados.vendedores;
    }
    if (dados.produtos && dados.produtos.length >= dadosProdutos.length) {
      store.produtos = dados.produtos;
    }

    // Restaurar sessão do vendedor
    if (dados.vendedorAtualId) {
      store.vendedorAtual = store.vendedores.find(v => v.id === dados.vendedorAtualId) || null;
    }
  } catch (e) {
    console.warn('Erro ao carregar do localStorage:', e);
  }
}

/**
 * Encontra um vendedor pelo ID
 * @param {string} id - ID do vendedor
 * @returns {object|undefined}
 */
function getVendedor(id) {
  return store.vendedores.find(v => v.id === id);
}

/**
 * Encontra um produto pelo ID
 * @param {string} id - ID do produto
 * @returns {object|undefined}
 */
function getProduto(id) {
  return store.produtos.find(p => p.id === id);
}

/**
 * Retorna todos os produtos de um vendedor específico
 * @param {string} vendedorId - ID do vendedor
 * @returns {Array}
 */
function getProdutosDoVendedor(vendedorId) {
  return store.produtos.filter(p => p.vendedorId === vendedorId);
}

/**
 * Retorna o total de itens no carrinho
 * @returns {number}
 */
function totalItensCarrinho() {
  return store.carrinho.itens.reduce((acc, item) => acc + item.quantidade, 0);
}

/**
 * Renderiza estrelas baseado na avaliação
 * @param {number} rating - Valor entre 0 e 5
 * @returns {string} - String de emojis de estrelas
 */
function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

/**
 * Retorna a classe CSS do thumbnail baseado na categoria
 * @param {string} categoria - Nome da categoria
 * @returns {string} - Classe CSS
 */
function thumbClass(categoria) {
  const map = {
    'Eletrônicos': 'thumb-eletronicos',
    'Moda': 'thumb-moda',
    'Casa & Jardim': 'thumb-casa',
    'Esportes': 'thumb-esportes',
    'Beleza': 'thumb-beleza',
    'Livros': 'thumb-livros',
    'Alimentos': 'thumb-alimentos',
  };
  return map[categoria] || 'thumb-default';
}

/**
 * Adiciona produto ao carrinho ou incrementa quantidade
 * @param {object} produto - Produto a adicionar
 * @param {number} quantidade - Quantidade a adicionar
 */
function adicionarAoCarrinho(produto, quantidade = 1) {
  if (produto.estoque === 0) {
    mostrarToast('Produto sem estoque!', 'erro');
    return;
  }
  const itemExistente = store.carrinho.itens.find(i => i.produtoId === produto.id);
  if (itemExistente) {
    if (itemExistente.quantidade + quantidade > produto.estoque) {
      mostrarToast('Quantidade máxima em estoque atingida!', 'aviso');
      return;
    }
    itemExistente.quantidade += quantidade;
  } else {
    store.carrinho.itens.push({
      produtoId: produto.id,
      quantidade: quantidade,
    });
  }
  mostrarToast(`"${produto.nome}" adicionado ao carrinho! 🛒`, 'sucesso');
  salvarStorage();
}

/**
 * Gera um ID único para novos produtos/entidades
 * @returns {string}
 */
function gerarId() {
  return 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11);
}

/* ============================================================
   SEÇÃO 4: COMPONENTES REUTILIZÁVEIS
   ============================================================ */

/* ----------------------------------------------------------
   AppNavbar - Barra de navegação fixa com glassmorphism
   ---------------------------------------------------------- */
const AppNavbar = {
  name: 'AppNavbar',
  template: `
    <nav class="navbar">
      <div class="navbar-inner">
        <!-- Logo -->
        <router-link to="/" class="navbar-logo">🛒 MarketHub</router-link>

        <!-- Links de navegação (desktop) -->
        <div class="navbar-nav">
          <router-link to="/" class="nav-link" exact-active-class="router-link-exact-active">Início</router-link>
          <router-link to="/produtos" class="nav-link">Produtos</router-link>
          <router-link to="/vendedores" class="nav-link">Vendedores</router-link>
        </div>

        <!-- Barra de busca (desktop) -->
        <div class="navbar-search">
          <span class="navbar-search-icon">🔍</span>
          <input
            type="text"
            class="navbar-search-input"
            placeholder="Buscar produtos..."
            v-model="store.busca"
            @keyup.enter="irParaProdutos"
          />
        </div>

        <!-- Ações -->
        <div class="navbar-actions">
          <!-- Botão voltar ao portfólio -->
          <a href="../../beginner_projects/landing_page/index.html" class="back-portfolio-btn">
            ← Portfólio
          </a>

          <!-- Toggle de tema -->
          <button class="theme-btn" @click="alternarTema" :title="store.tema === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'">
            {{ store.tema === 'dark' ? '☀️' : '🌙' }}
          </button>

          <!-- Carrinho -->
          <router-link to="/carrinho" class="cart-btn">
            🛒
            <span class="cart-badge" v-if="totalItens > 0">{{ totalItens }}</span>
          </router-link>

          <!-- Login do vendedor -->
          <button v-if="!store.vendedorAtual" class="navbar-btn" @click="$router.push('/auth')">
            Vender Aqui 🏪
          </button>
        </div>

        <!-- Hamburger (mobile) -->
        <button class="hamburger" @click="toggleMenu" aria-label="Menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>

    <!-- Menu mobile -->
    <div :class="['mobile-menu', { open: menuAberto }]">
      <router-link to="/" class="nav-link" @click="menuAberto = false">🏠 Início</router-link>
      <router-link to="/produtos" class="nav-link" @click="menuAberto = false">📦 Produtos</router-link>
      <router-link to="/vendedores" class="nav-link" @click="menuAberto = false">🏪 Vendedores</router-link>
      <router-link to="/carrinho" class="nav-link" @click="menuAberto = false">🛒 Carrinho ({{ totalItens }})</router-link>
      <router-link v-if="!store.vendedorAtual" to="/auth" class="nav-link" @click="menuAberto = false">🏪 Vender Aqui</router-link>
      <div style="padding: 0.5rem 0.75rem;">
        <input
          type="text"
          class="filter-input"
          placeholder="Buscar produtos..."
          v-model="store.busca"
          style="width: 100%"
          @keyup.enter="irParaProdutos(); menuAberto = false"
        />
      </div>
    </div>
  `,
  data() {
    return {
      store,
      menuAberto: false,
    };
  },
  computed: {
    totalItens() {
      return totalItensCarrinho();
    },
  },
  methods: {
    alternarTema() {
      store.tema = store.tema === 'dark' ? 'light' : 'dark';
      document.body.className = store.tema;
      salvarStorage();
    },
    toggleMenu() {
      this.menuAberto = !this.menuAberto;
    },
    irParaProdutos() {
      this.$router.push('/produtos');
    },
  },
};

/* ----------------------------------------------------------
   AppToast - Notificação flutuante temporária
   ---------------------------------------------------------- */
const AppToast = {
  name: 'AppToast',
  template: `
    <transition name="toast-slide">
      <div
        v-if="store.toast.visivel"
        :class="['toast', 'toast-' + store.toast.tipo]"
        @click="store.toast.visivel = false"
        style="cursor: pointer;"
      >
        <span class="toast-icon">{{ iconeToast }}</span>
        <span class="toast-message">{{ store.toast.mensagem }}</span>
        <span style="color: var(--text-3); font-size: 0.8rem;">✕</span>
      </div>
    </transition>
  `,
  data() {
    return { store };
  },
  computed: {
    iconeToast() {
      const icons = {
        sucesso: '✅',
        erro: '❌',
        aviso: '⚠️',
        info: 'ℹ️',
      };
      return icons[store.toast.tipo] || '✅';
    },
  },
};

/* ----------------------------------------------------------
   ProductCard - Card reutilizável de produto
   ---------------------------------------------------------- */
const ProductCard = {
  name: 'ProductCard',
  props: {
    produto: { type: Object, required: true },
  },
  template: `
    <div class="product-card" @click="verProduto">
      <!-- Thumbnail com gradiente por categoria -->
      <div :class="['product-thumbnail', thumbClass(produto.categoria)]">
        <div class="product-thumbnail-overlay"></div>
        <span class="product-thumbnail-emoji">{{ produto.icone }}</span>
        <!-- Badges -->
        <span v-if="produto.destaque" class="product-badge badge-destaque">⭐ Destaque</span>
        <span v-else-if="desconto" class="product-badge badge-desconto">-{{ desconto }}%</span>
      </div>

      <!-- Informações do produto -->
      <div class="product-info">
        <div class="product-vendor">{{ nomeVendedor }}</div>
        <div class="product-name">{{ produto.nome }}</div>

        <!-- Avaliação -->
        <div class="product-rating">
          <span class="stars">{{ stars }}</span>
          <span class="rating-value">{{ produto.rating }}</span>
          <span class="rating-count">({{ produto.totalAvaliacoes }})</span>
        </div>

        <!-- Preço -->
        <div class="product-price-section">
          <span class="product-price">{{ formatarPreco(produto.preco) }}</span>
          <span v-if="produto.precoOriginal" class="product-price-original">
            {{ formatarPreco(produto.precoOriginal) }}
          </span>
          <span v-if="desconto" class="discount-badge">-{{ desconto }}%</span>
        </div>

        <!-- Estoque -->
        <div :class="['product-stock', estoqueClasse]">{{ estoqueTexto }}</div>
      </div>

      <!-- Ações -->
      <div class="product-actions" @click.stop>
        <button class="btn btn-ghost btn-sm" @click="verProduto">Ver Produto</button>
        <button
          class="btn btn-primary btn-sm"
          @click="adicionar"
          :disabled="produto.estoque === 0"
        >
          🛒 Adicionar
        </button>
      </div>
    </div>
  `,
  data() {
    return { store };
  },
  computed: {
    nomeVendedor() {
      const v = getVendedor(this.produto.vendedorId);
      return v ? v.nome : 'Vendedor';
    },
    desconto() {
      return calcularDesconto(this.produto.preco, this.produto.precoOriginal);
    },
    stars() {
      return renderStars(this.produto.rating);
    },
    estoqueClasse() {
      if (this.produto.estoque === 0) return 'out';
      if (this.produto.estoque <= 5) return 'low';
      return '';
    },
    estoqueTexto() {
      if (this.produto.estoque === 0) return '❌ Sem estoque';
      if (this.produto.estoque <= 5) return `⚠️ Apenas ${this.produto.estoque} restantes`;
      return `✅ ${this.produto.estoque} em estoque`;
    },
  },
  methods: {
    thumbClass,
    formatarPreco,
    verProduto() {
      this.$router.push(`/produto/${this.produto.id}`);
    },
    adicionar() {
      adicionarAoCarrinho(this.produto, 1);
    },
  },
};

/* ----------------------------------------------------------
   VendorCard - Card reutilizável de vendedor
   ---------------------------------------------------------- */
const VendorCard = {
  name: 'VendorCard',
  props: {
    vendedor: { type: Object, required: true },
  },
  template: `
    <div class="vendor-card">
      <!-- Banner com gradiente -->
      <div class="vendor-banner" :style="{ background: vendedor.banner }">
        <!-- Avatar sobreposto ao banner -->
        <div class="vendor-avatar">{{ vendedor.avatar }}</div>
        <!-- Badge verificado -->
        <div v-if="vendedor.verificado" class="vendor-verified" title="Vendedor verificado">✓</div>
      </div>

      <!-- Informações do vendedor -->
      <div class="vendor-info">
        <div class="vendor-name">
          {{ vendedor.nome }}
          <span v-if="vendedor.verificado" style="color: var(--success); font-size: 0.8rem;" title="Verificado">✓</span>
        </div>
        <div class="vendor-category">{{ vendedor.categoria }}</div>

        <!-- Avaliação -->
        <div class="product-rating" style="margin-bottom: 0.75rem;">
          <span class="stars">{{ stars }}</span>
          <span class="rating-value">{{ vendedor.rating }}</span>
        </div>

        <!-- Estatísticas -->
        <div class="vendor-stats">
          <div class="vendor-stat">
            <span class="vendor-stat-value">{{ vendedor.totalProdutos }}</span>
            <span class="vendor-stat-label">Produtos</span>
          </div>
          <div class="vendor-stat">
            <span class="vendor-stat-value">{{ vendedor.totalVendas }}</span>
            <span class="vendor-stat-label">Vendas</span>
          </div>
        </div>

        <!-- Botão ver loja -->
        <button class="btn btn-primary w-full" @click="verLoja" style="margin-top: 0.5rem;">
          🏪 Ver Loja
        </button>
      </div>
    </div>
  `,
  computed: {
    stars() {
      return renderStars(this.vendedor.rating);
    },
  },
  methods: {
    verLoja() {
      this.$router.push(`/vendedor/${this.vendedor.id}`);
    },
  },
};

/* ============================================================
   SEÇÃO 5: VIEWS (PÁGINAS)
   ============================================================ */

/* ----------------------------------------------------------
   HomeView - Página inicial com hero, destaque e stats
   ---------------------------------------------------------- */
const HomeView = {
  name: 'HomeView',
  components: { ProductCard, VendorCard },
  template: `
    <div class="main-content animate-fade-in">
      <!-- HERO SECTION -->
      <section class="hero">
        <div class="hero-bg"></div>
        <div class="hero-grid"></div>
        <div class="hero-content">
          <div class="hero-badge">
            🌟 O maior marketplace do Brasil
          </div>
          <h1>
            Compre dos <span class="text-gradient">melhores vendedores</span> em um só lugar
          </h1>
          <p>
            Descubra produtos incríveis de vendedores verificados. De eletrônicos a moda, temos tudo que você precisa com segurança e praticidade.
          </p>

          <!-- Barra de busca hero -->
          <div class="hero-search">
            <input
              type="text"
              class="hero-search-input"
              placeholder="🔍 O que você está procurando?"
              v-model="busca"
              @keyup.enter="buscarProdutos"
            />
            <button class="hero-search-btn" @click="buscarProdutos">Buscar</button>
          </div>

          <!-- Botões CTA -->
          <div class="hero-cta">
            <button class="btn btn-primary btn-lg" @click="$router.push('/produtos')">
              📦 Explorar Produtos
            </button>
            <button class="btn btn-ghost btn-lg" @click="$router.push('/auth')">
              🏪 Vender Aqui
            </button>
          </div>

          <!-- Estatísticas do hero -->
          <div class="hero-stats">
            <div class="hero-stat">
              <span class="hero-stat-value">{{ totalProdutos }}+</span>
              <span class="hero-stat-label">Produtos</span>
            </div>
            <div class="hero-stat">
              <span class="hero-stat-value">{{ totalVendedores }}</span>
              <span class="hero-stat-label">Vendedores</span>
            </div>
            <div class="hero-stat">
              <span class="hero-stat-value">{{ mediaRating }}⭐</span>
              <span class="hero-stat-label">Avaliação Média</span>
            </div>
          </div>
        </div>
      </section>

      <!-- CATEGORIAS -->
      <section class="section-block" style="background: var(--bg-surface);">
        <div class="section-container">
          <div class="section-header">
            <div>
              <h2 class="section-title">🗂️ Categorias</h2>
              <p class="section-subtitle">Explore por categoria e encontre o que procura</p>
            </div>
          </div>
          <div class="categories-grid">
            <div
              v-for="cat in categorias"
              :key="cat.id"
              class="category-card"
              @click="filtrarCategoria(cat.nome)"
            >
              <span class="category-icon">{{ cat.icone }}</span>
              <span class="category-name">{{ cat.nome }}</span>
              <span class="category-count">{{ contarPorCategoria(cat.nome) }} produtos</span>
            </div>
          </div>
        </div>
      </section>

      <!-- PRODUTOS EM DESTAQUE -->
      <section class="section-block">
        <div class="section-container">
          <div class="section-header">
            <div>
              <h2 class="section-title">⭐ Produtos em Destaque</h2>
              <p class="section-subtitle">Os produtos mais populares da semana</p>
            </div>
            <button class="btn btn-ghost" @click="$router.push('/produtos')">
              Ver todos →
            </button>
          </div>
          <div class="products-grid">
            <ProductCard
              v-for="produto in produtosDestaque"
              :key="produto.id"
              :produto="produto"
            />
          </div>
        </div>
      </section>

      <!-- VENDEDORES EM DESTAQUE -->
      <section class="section-block" style="background: var(--bg-surface);">
        <div class="section-container">
          <div class="section-header">
            <div>
              <h2 class="section-title">🏪 Vendedores em Destaque</h2>
              <p class="section-subtitle">Conheça os vendedores mais bem avaliados</p>
            </div>
            <button class="btn btn-ghost" @click="$router.push('/vendedores')">
              Ver todos →
            </button>
          </div>
          <div class="vendors-grid">
            <VendorCard
              v-for="vendedor in store.vendedores"
              :key="vendedor.id"
              :vendedor="vendedor"
            />
          </div>
        </div>
      </section>

      <!-- COMO FUNCIONA -->
      <section class="section-block">
        <div class="section-container">
          <div class="text-center mb-3">
            <h2 class="section-title">🤔 Como Funciona?</h2>
            <p class="section-subtitle">Simples, rápido e seguro em 3 passos</p>
          </div>
          <div class="steps-grid">
            <div class="step-card">
              <div class="step-number">1</div>
              <div class="step-icon animate-float">🔍</div>
              <div class="step-title">Encontre</div>
              <div class="step-desc">
                Explore nossa ampla seleção de produtos de vendedores verificados. Use filtros para encontrar exatamente o que precisa.
              </div>
            </div>
            <div class="step-card">
              <div class="step-number">2</div>
              <div class="step-icon animate-float" style="animation-delay: 0.5s;">🛒</div>
              <div class="step-title">Compre</div>
              <div class="step-desc">
                Adicione ao carrinho, revise seu pedido e finalize a compra com total segurança. Pagamento simplificado.
              </div>
            </div>
            <div class="step-card">
              <div class="step-number">3</div>
              <div class="step-icon animate-float" style="animation-delay: 1s;">📦</div>
              <div class="step-title">Receba</div>
              <div class="step-desc">
                Acompanhe o envio em tempo real e receba seu produto com garantia e suporte completo do MarketHub.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  data() {
    return {
      store,
      categorias: dadosCategorias,
      busca: '',
    };
  },
  computed: {
    totalProdutos() {
      return store.produtos.length;
    },
    totalVendedores() {
      return store.vendedores.length;
    },
    mediaRating() {
      const soma = store.vendedores.reduce((acc, v) => acc + v.rating, 0);
      return (soma / store.vendedores.length).toFixed(1);
    },
    produtosDestaque() {
      return store.produtos.filter(p => p.destaque).slice(0, 4);
    },
  },
  methods: {
    buscarProdutos() {
      store.busca = this.busca;
      this.$router.push('/produtos');
    },
    filtrarCategoria(categoria) {
      store.busca = '';
      this.$router.push({ path: '/produtos', query: { categoria } });
    },
    contarPorCategoria(nome) {
      return store.produtos.filter(p => p.categoria === nome).length;
    },
  },
  mounted() {
    this.busca = store.busca;
  },
};

/* ----------------------------------------------------------
   ProductsView - Listagem com filtros avançados
   ---------------------------------------------------------- */
const ProductsView = {
  name: 'ProductsView',
  components: { ProductCard },
  template: `
    <div class="main-content page-container animate-fade-in">
      <div class="flex-between mb-2">
        <div>
          <h2 class="section-title">📦 Produtos</h2>
          <p style="color: var(--text-3); font-size: 0.875rem;">Explore todos os produtos disponíveis</p>
        </div>
      </div>

      <!-- Barra de filtros -->
      <div class="filter-bar">
        <!-- Busca -->
        <div class="filter-search" style="flex: 1; min-width: 200px;">
          <span class="filter-search-icon">🔍</span>
          <input
            type="text"
            class="filter-input"
            placeholder="Buscar produtos..."
            v-model="busca"
          />
        </div>

        <!-- Ordenação -->
        <select class="filter-select" v-model="ordenacao">
          <option value="">Relevância</option>
          <option value="menor">Menor Preço</option>
          <option value="maior">Maior Preço</option>
          <option value="avaliacao">Melhor Avaliação</option>
          <option value="novo">Mais Novo</option>
        </select>

        <!-- Preço mínimo -->
        <div class="filter-price">
          <span style="font-size: 0.8rem; color: var(--text-3); white-space: nowrap;">R$ Min</span>
          <input
            type="number"
            class="filter-price-input"
            placeholder="0"
            v-model.number="precoMin"
            min="0"
          />
        </div>

        <!-- Preço máximo -->
        <div class="filter-price">
          <span style="font-size: 0.8rem; color: var(--text-3); white-space: nowrap;">R$ Max</span>
          <input
            type="number"
            class="filter-price-input"
            placeholder="∞"
            v-model.number="precoMax"
            min="0"
          />
        </div>

        <!-- Limpar filtros -->
        <button class="btn btn-ghost btn-sm" @click="limparFiltros" v-if="temFiltros">
          ✕ Limpar
        </button>
      </div>

      <!-- Chips de categorias -->
      <div class="filter-chips">
        <button
          :class="['filter-chip', { active: categoriaAtiva === '' }]"
          @click="categoriaAtiva = ''"
        >
          Todos
        </button>
        <button
          v-for="cat in categorias"
          :key="cat.id"
          :class="['filter-chip', { active: categoriaAtiva === cat.nome }]"
          @click="categoriaAtiva = cat.nome"
        >
          {{ cat.icone }} {{ cat.nome }}
        </button>
      </div>

      <!-- Contador de resultados -->
      <div class="results-count">
        <strong>{{ produtosFiltrados.length }}</strong> produto{{ produtosFiltrados.length !== 1 ? 's' : '' }} encontrado{{ produtosFiltrados.length !== 1 ? 's' : '' }}
        <span v-if="categoriaAtiva"> em <strong>{{ categoriaAtiva }}</strong></span>
        <span v-if="busca"> para "<strong>{{ busca }}</strong>"</span>
      </div>

      <!-- Grid de produtos -->
      <div v-if="produtosFiltrados.length > 0" class="products-grid">
        <ProductCard
          v-for="produto in produtosFiltrados"
          :key="produto.id"
          :produto="produto"
        />
      </div>

      <!-- Estado vazio -->
      <div v-else class="empty-state">
        <div class="empty-icon">🔍</div>
        <div class="empty-title">Nenhum produto encontrado</div>
        <div class="empty-text">
          Tente ajustar os filtros ou buscar por outro termo.
        </div>
        <button class="btn btn-primary" @click="limparFiltros">
          Limpar filtros
        </button>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      categorias: dadosCategorias,
      busca: '',
      categoriaAtiva: '',
      ordenacao: '',
      precoMin: null,
      precoMax: null,
    };
  },
  computed: {
    temFiltros() {
      return this.busca || this.categoriaAtiva || this.ordenacao || this.precoMin || this.precoMax;
    },
    produtosFiltrados() {
      let lista = [...store.produtos];

      // Filtro por busca
      if (this.busca) {
        const termo = this.busca.toLowerCase();
        lista = lista.filter(p =>
          p.nome.toLowerCase().includes(termo) ||
          p.descricao.toLowerCase().includes(termo) ||
          p.categoria.toLowerCase().includes(termo) ||
          (p.tags || []).some(t => t.toLowerCase().includes(termo))
        );
      }

      // Filtro por categoria
      if (this.categoriaAtiva) {
        lista = lista.filter(p => p.categoria === this.categoriaAtiva);
      }

      // Filtro por preço mínimo
      if (this.precoMin) {
        lista = lista.filter(p => p.preco >= this.precoMin);
      }

      // Filtro por preço máximo
      if (this.precoMax) {
        lista = lista.filter(p => p.preco <= this.precoMax);
      }

      // Ordenação
      switch (this.ordenacao) {
        case 'menor':
          lista.sort((a, b) => a.preco - b.preco);
          break;
        case 'maior':
          lista.sort((a, b) => b.preco - a.preco);
          break;
        case 'avaliacao':
          lista.sort((a, b) => b.rating - a.rating);
          break;
        case 'novo':
          lista.sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
          break;
      }

      return lista;
    },
  },
  methods: {
    limparFiltros() {
      this.busca = '';
      this.categoriaAtiva = '';
      this.ordenacao = '';
      this.precoMin = null;
      this.precoMax = null;
      store.busca = '';
    },
  },
  mounted() {
    // Aplicar filtros da URL ou busca global
    if (this.$route.query.categoria) {
      this.categoriaAtiva = this.$route.query.categoria;
    }
    if (store.busca) {
      this.busca = store.busca;
    }
  },
};

/* ----------------------------------------------------------
   ProductDetailView - Detalhe do produto
   ---------------------------------------------------------- */
const ProductDetailView = {
  name: 'ProductDetailView',
  template: `
    <div class="main-content page-container animate-fade-in" v-if="produto">
      <!-- Breadcrumb -->
      <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 2rem; font-size: 0.875rem; color: var(--text-3);">
        <router-link to="/" style="color: var(--text-3);">Início</router-link>
        <span>/</span>
        <router-link to="/produtos" style="color: var(--text-3);">Produtos</router-link>
        <span>/</span>
        <span style="color: var(--text-2);">{{ produto.nome }}</span>
      </div>

      <!-- Layout principal: thumbnail + informações -->
      <div class="product-detail-layout">
        <!-- Thumbnail grande -->
        <div :class="['product-detail-thumbnail', thumbClass(produto.categoria)]">
          <div class="product-thumbnail-overlay"></div>
          {{ produto.icone }}
        </div>

        <!-- Informações do produto -->
        <div class="product-detail-info">
          <!-- Tag de categoria -->
          <div>
            <span class="product-category-tag">
              {{ produto.icone }} {{ produto.categoria }}
            </span>
          </div>

          <!-- Nome -->
          <h1 class="product-detail-title">{{ produto.nome }}</h1>

          <!-- Avaliação -->
          <div class="product-detail-rating">
            <span class="stars" style="font-size: 1rem; color: var(--accent);">{{ stars }}</span>
            <span style="font-weight: 700; color: var(--text);">{{ produto.rating }}</span>
            <span style="color: var(--text-3); font-size: 0.875rem;">({{ produto.totalAvaliacoes }} avaliações)</span>
          </div>

          <!-- Preço -->
          <div class="product-detail-price">
            <span class="price-main">{{ formatarPreco(produto.preco) }}</span>
            <span v-if="produto.precoOriginal" class="price-original">{{ formatarPreco(produto.precoOriginal) }}</span>
            <span v-if="desconto" class="price-discount">-{{ desconto }}% OFF</span>
          </div>

          <!-- Card do vendedor -->
          <div class="vendor-mini-card" @click="$router.push('/vendedor/' + vendedor.id)">
            <div class="vendor-mini-avatar">{{ vendedor.avatar }}</div>
            <div class="vendor-mini-info">
              <div class="vendor-mini-name">{{ vendedor.nome }}</div>
              <div class="vendor-mini-category">
                {{ vendedor.categoria }}
                <span v-if="vendedor.verificado" style="color: var(--success);">✓ Verificado</span>
              </div>
            </div>
            <span style="color: var(--text-3); margin-left: auto;">→</span>
          </div>

          <!-- Estoque -->
          <div :class="['stock-info', estoqueClasse]">
            {{ estoqueTexto }}
          </div>

          <!-- Seletor de quantidade -->
          <div v-if="produto.estoque > 0">
            <div style="font-size: 0.85rem; color: var(--text-3); margin-bottom: 0.5rem;">Quantidade:</div>
            <div class="add-to-cart-section">
              <div class="quantity-selector">
                <button class="quantity-btn" @click="diminuirQtd">−</button>
                <input
                  type="number"
                  class="quantity-input"
                  v-model.number="quantidade"
                  :max="produto.estoque"
                  min="1"
                  readonly
                />
                <button class="quantity-btn" @click="aumentarQtd">+</button>
              </div>
              <button
                class="btn btn-primary btn-lg"
                @click="adicionarCarrinho"
                style="flex: 1;"
              >
                🛒 Adicionar ao Carrinho
              </button>
            </div>
          </div>

          <!-- Sem estoque -->
          <div v-else>
            <button class="btn btn-ghost btn-lg w-full" disabled>
              ❌ Produto Indisponível
            </button>
          </div>

          <!-- Tags -->
          <div v-if="produto.tags && produto.tags.length > 0">
            <div style="font-size: 0.8rem; color: var(--text-3); margin-bottom: 0.5rem;">Tags:</div>
            <div class="product-tags">
              <span v-for="tag in produto.tags" :key="tag" class="product-tag">
                #{{ tag }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Descrição -->
      <div style="margin-bottom: 3rem;">
        <h3 style="margin-bottom: 1rem;">📋 Descrição do Produto</h3>
        <p class="product-description">{{ produto.descricao }}</p>
      </div>

      <!-- Avaliações -->
      <div class="reviews-section">
        <h3 style="margin-bottom: 1.5rem;">💬 Avaliações dos Clientes ({{ produto.totalAvaliacoes }})</h3>
        <div v-for="(review, idx) in avaliacoes" :key="idx" class="review-card">
          <div class="review-avatar">{{ review.avatar }}</div>
          <div style="flex: 1;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem;">
              <div class="review-name">{{ review.nome }}</div>
              <div class="review-date">{{ review.data }}</div>
            </div>
            <div class="stars" style="font-size: 0.85rem; color: var(--accent); margin-bottom: 0.35rem;">{{ review.stars }}</div>
            <div class="review-text">{{ review.texto }}</div>
          </div>
        </div>
      </div>

      <!-- Produtos relacionados -->
      <div style="margin-top: 3rem;" v-if="produtosRelacionados.length > 0">
        <div class="section-header" style="margin-bottom: 1.5rem;">
          <h3>🔗 Produtos Relacionados</h3>
          <router-link to="/produtos" class="btn btn-ghost btn-sm">Ver mais →</router-link>
        </div>
        <div class="products-grid">
          <ProductCard
            v-for="p in produtosRelacionados"
            :key="p.id"
            :produto="p"
          />
        </div>
      </div>
    </div>

    <!-- Produto não encontrado -->
    <div v-else class="main-content page-container">
      <div class="empty-state">
        <div class="empty-icon">😕</div>
        <div class="empty-title">Produto não encontrado</div>
        <div class="empty-text">Este produto não existe ou foi removido.</div>
        <router-link to="/produtos" class="btn btn-primary">Ver todos os produtos</router-link>
      </div>
    </div>
  `,
  components: { ProductCard },
  data() {
    return {
      store,
      quantidade: 1,
    };
  },
  computed: {
    produto() {
      return getProduto(this.$route.params.id);
    },
    vendedor() {
      if (!this.produto) return {};
      return getVendedor(this.produto.vendedorId) || {};
    },
    desconto() {
      if (!this.produto) return null;
      return calcularDesconto(this.produto.preco, this.produto.precoOriginal);
    },
    stars() {
      if (!this.produto) return '';
      return renderStars(this.produto.rating);
    },
    estoqueClasse() {
      if (!this.produto) return '';
      if (this.produto.estoque === 0) return 'out-stock';
      if (this.produto.estoque <= 5) return 'low-stock';
      return 'in-stock';
    },
    estoqueTexto() {
      if (!this.produto) return '';
      if (this.produto.estoque === 0) return '❌ Sem estoque';
      if (this.produto.estoque <= 5) return `⚠️ Apenas ${this.produto.estoque} unidades restantes!`;
      return `✅ ${this.produto.estoque} unidades em estoque`;
    },
    avaliacoes() {
      // Avaliações simuladas baseadas no rating do produto
      const nomes = ['Ana Silva', 'Carlos Mendes', 'Fernanda Costa', 'Ricardo Alves', 'Juliana Nunes', 'Marcos Souza'];
      const textos = [
        'Produto excelente! Superou minhas expectativas. Entrega rápida e bem embalado.',
        'Ótima qualidade pelo preço. Recomendo a todos. O vendedor foi muito atencioso.',
        'Comprei sem expectativas e me surpreendi positivamente. Produto fiel à descrição.',
        'Muito bom! Segunda compra nesta loja. Sempre satisfeito com o serviço.',
        'Produto chegou no prazo, embalagem perfeita. Exatamente como descrito. Parabéns!',
        'Qualidade surpreendente. Vou comprar mais vezes com certeza!',
      ];
      if (!this.produto) return [];
      return nomes.slice(0, Math.min(4, this.produto.totalAvaliacoes)).map((nome, i) => ({
        nome,
        avatar: nome[0],
        data: `${10 + i} Mar 2025`,
        stars: renderStars(Math.max(3, this.produto.rating - (i * 0.1))),
        texto: textos[i % textos.length],
      }));
    },
    produtosRelacionados() {
      if (!this.produto) return [];
      return store.produtos
        .filter(p => p.categoria === this.produto.categoria && p.id !== this.produto.id)
        .slice(0, 4);
    },
  },
  methods: {
    thumbClass,
    formatarPreco,
    aumentarQtd() {
      if (this.quantidade < this.produto.estoque) this.quantidade++;
    },
    diminuirQtd() {
      if (this.quantidade > 1) this.quantidade--;
    },
    adicionarCarrinho() {
      adicionarAoCarrinho(this.produto, this.quantidade);
    },
  },
  watch: {
    '$route.params.id'() {
      this.quantidade = 1;
      window.scrollTo(0, 0);
    },
  },
};

/* ----------------------------------------------------------
   VendorsView - Lista de todos os vendedores
   ---------------------------------------------------------- */
const VendorsView = {
  name: 'VendorsView',
  components: { VendorCard },
  template: `
    <div class="main-content page-container animate-fade-in">
      <div class="flex-between mb-3">
        <div>
          <h2 class="section-title">🏪 Todos os Vendedores</h2>
          <p style="color: var(--text-3);">Conheça os vendedores parceiros do MarketHub</p>
        </div>
      </div>

      <!-- Busca de vendedores -->
      <div style="position: relative; max-width: 400px; margin-bottom: 2rem;">
        <span class="filter-search-icon">🔍</span>
        <input
          type="text"
          class="filter-input"
          placeholder="Buscar vendedor..."
          v-model="busca"
          style="padding-left: 2.4rem;"
        />
      </div>

      <!-- Grid de vendedores -->
      <div v-if="vendedoresFiltrados.length > 0" class="vendors-grid">
        <VendorCard
          v-for="vendedor in vendedoresFiltrados"
          :key="vendedor.id"
          :vendedor="vendedor"
        />
      </div>

      <!-- Estado vazio -->
      <div v-else class="empty-state">
        <div class="empty-icon">🔍</div>
        <div class="empty-title">Nenhum vendedor encontrado</div>
        <div class="empty-text">Tente buscar por outro nome ou categoria.</div>
        <button class="btn btn-primary" @click="busca = ''">Limpar busca</button>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      busca: '',
    };
  },
  computed: {
    vendedoresFiltrados() {
      if (!this.busca) return store.vendedores;
      const termo = this.busca.toLowerCase();
      return store.vendedores.filter(v =>
        v.nome.toLowerCase().includes(termo) ||
        v.categoria.toLowerCase().includes(termo) ||
        v.descricao.toLowerCase().includes(termo)
      );
    },
  },
};

/* ----------------------------------------------------------
   VendorProfileView - Perfil público do vendedor
   ---------------------------------------------------------- */
const VendorProfileView = {
  name: 'VendorProfileView',
  components: { ProductCard },
  template: `
    <div class="main-content page-container animate-fade-in" v-if="vendedor">
      <!-- Banner do vendedor -->
      <div class="vendor-profile-banner" :style="{ background: vendedor.banner }">
        <div class="vendor-profile-header">
          <div class="vendor-profile-avatar">{{ vendedor.avatar }}</div>
          <div class="vendor-profile-name-block">
            <div class="vendor-profile-name">
              {{ vendedor.nome }}
              <span v-if="vendedor.verificado" style="color: #4ade80; font-size: 0.9rem;"> ✓</span>
            </div>
            <div class="vendor-profile-category">{{ vendedor.categoria }}</div>
          </div>
        </div>
      </div>

      <!-- Estatísticas do vendedor -->
      <div class="vendor-stats-row">
        <div class="vendor-profile-stat">
          <span class="vendor-profile-stat-value">{{ produtos.length }}</span>
          <span class="vendor-profile-stat-label">Produtos</span>
        </div>
        <div class="vendor-profile-stat">
          <span class="vendor-profile-stat-value">{{ vendedor.totalVendas }}</span>
          <span class="vendor-profile-stat-label">Vendas</span>
        </div>
        <div class="vendor-profile-stat">
          <span class="vendor-profile-stat-value">⭐ {{ vendedor.rating }}</span>
          <span class="vendor-profile-stat-label">Avaliação</span>
        </div>
        <div class="vendor-profile-stat">
          <span class="vendor-profile-stat-value">{{ membroDesde }}</span>
          <span class="vendor-profile-stat-label">Membro desde</span>
        </div>
      </div>

      <!-- Descrição -->
      <div style="margin-bottom: 2rem; padding: 1.25rem; background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg);">
        <h4 style="margin-bottom: 0.5rem;">Sobre a loja</h4>
        <p style="color: var(--text-2); line-height: 1.7;">{{ vendedor.descricao }}</p>
      </div>

      <!-- Produtos do vendedor -->
      <div>
        <h3 style="margin-bottom: 1.5rem;">📦 Produtos de {{ vendedor.nome }}</h3>

        <div v-if="produtos.length > 0" class="products-grid">
          <ProductCard
            v-for="produto in produtos"
            :key="produto.id"
            :produto="produto"
          />
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon">📦</div>
          <div class="empty-title">Nenhum produto cadastrado</div>
          <div class="empty-text">Este vendedor ainda não adicionou produtos.</div>
        </div>
      </div>
    </div>

    <!-- Vendedor não encontrado -->
    <div v-else class="main-content page-container">
      <div class="empty-state">
        <div class="empty-icon">🏪</div>
        <div class="empty-title">Vendedor não encontrado</div>
        <div class="empty-text">Este vendedor não existe ou foi removido.</div>
        <router-link to="/vendedores" class="btn btn-primary">Ver todos os vendedores</router-link>
      </div>
    </div>
  `,
  data() {
    return { store };
  },
  computed: {
    vendedor() {
      return getVendedor(this.$route.params.id);
    },
    produtos() {
      if (!this.vendedor) return [];
      return getProdutosDoVendedor(this.vendedor.id);
    },
    membroDesde() {
      if (!this.vendedor || !this.vendedor.membro) return 'N/A';
      const d = new Date(this.vendedor.membro);
      return d.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
    },
  },
};

/* ----------------------------------------------------------
   VendorAuthView - Login e cadastro do vendedor
   ---------------------------------------------------------- */
const VendorAuthView = {
  name: 'VendorAuthView',
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <!-- Logo -->
        <div class="auth-logo">🛒 MarketHub</div>
        <div class="auth-subtitle">Área exclusiva para vendedores</div>

        <!-- Tabs de Login / Cadastro -->
        <div class="auth-tabs">
          <button :class="['auth-tab', { active: aba === 'login' }]" @click="aba = 'login'">
            🔑 Entrar
          </button>
          <button :class="['auth-tab', { active: aba === 'cadastro' }]" @click="aba = 'cadastro'">
            ✨ Cadastrar
          </button>
        </div>

        <!-- ===== FORMULÁRIO DE LOGIN ===== -->
        <div v-if="aba === 'login'">
          <!-- Dica com contas demo -->
          <div class="demo-hint">
            <div class="demo-hint-title">💡 Contas de demonstração:</div>
            <div class="demo-hint-item" v-for="demo in contasDemo" :key="demo.email">
              {{ demo.email }} / {{ demo.senha }}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">E-mail da loja</label>
            <input
              type="email"
              class="form-control"
              placeholder="seu@email.com"
              v-model="loginForm.email"
              @keyup.enter="fazerLogin"
            />
          </div>
          <div class="form-group">
            <label class="form-label">Senha</label>
            <input
              type="password"
              class="form-control"
              placeholder="••••••••"
              v-model="loginForm.senha"
              @keyup.enter="fazerLogin"
            />
          </div>
          <div v-if="erroLogin" class="form-error" style="margin-bottom: 1rem;">{{ erroLogin }}</div>
          <button class="btn btn-primary w-full btn-lg" @click="fazerLogin">
            🔑 Entrar na Conta
          </button>
        </div>

        <!-- ===== FORMULÁRIO DE CADASTRO ===== -->
        <div v-else>
          <div class="form-group">
            <label class="form-label">Nome da loja *</label>
            <input
              type="text"
              class="form-control"
              placeholder="Ex: Minha Loja Incrível"
              v-model="cadastroForm.nome"
            />
            <div v-if="errosCadastro.nome" class="form-error">{{ errosCadastro.nome }}</div>
          </div>
          <div class="form-group">
            <label class="form-label">E-mail *</label>
            <input
              type="email"
              class="form-control"
              placeholder="contato@minhaloja.com"
              v-model="cadastroForm.email"
            />
            <div v-if="errosCadastro.email" class="form-error">{{ errosCadastro.email }}</div>
          </div>
          <div class="form-group">
            <label class="form-label">Categoria *</label>
            <select class="form-control" v-model="cadastroForm.categoria">
              <option value="">Selecione a categoria principal</option>
              <option v-for="cat in categorias" :key="cat.id" :value="cat.nome">
                {{ cat.icone }} {{ cat.nome }}
              </option>
            </select>
            <div v-if="errosCadastro.categoria" class="form-error">{{ errosCadastro.categoria }}</div>
          </div>
          <div class="form-group">
            <label class="form-label">Descrição da loja</label>
            <textarea
              class="form-control"
              placeholder="Conte um pouco sobre sua loja e o que você vende..."
              v-model="cadastroForm.descricao"
              rows="3"
            ></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Senha *</label>
            <input
              type="password"
              class="form-control"
              placeholder="Mínimo 6 caracteres"
              v-model="cadastroForm.senha"
            />
            <div v-if="errosCadastro.senha" class="form-error">{{ errosCadastro.senha }}</div>
          </div>
          <div class="form-group">
            <label class="form-label">Confirmar senha *</label>
            <input
              type="password"
              class="form-control"
              placeholder="Repita a senha"
              v-model="cadastroForm.confirmarSenha"
            />
            <div v-if="errosCadastro.confirmarSenha" class="form-error">{{ errosCadastro.confirmarSenha }}</div>
          </div>
          <button class="btn btn-primary w-full btn-lg" @click="fazerCadastro">
            ✨ Criar Conta de Vendedor
          </button>
        </div>

        <!-- Link para a home -->
        <div style="text-align: center; margin-top: 1.25rem;">
          <router-link to="/" style="font-size: 0.85rem; color: var(--text-3);">
            ← Voltar para a loja
          </router-link>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      aba: 'login',
      categorias: dadosCategorias,
      loginForm: { email: '', senha: '' },
      cadastroForm: {
        nome: '',
        email: '',
        categoria: '',
        descricao: '',
        senha: '',
        confirmarSenha: '',
      },
      erroLogin: '',
      errosCadastro: {},
      // Dicas de contas demo
      contasDemo: [
        { email: 'tech@store.com', senha: 'tech123' },
        { email: 'moda@brasil.com', senha: 'moda123' },
        { email: 'casa@encantada.com', senha: 'casa123' },
        { email: 'fit@life.com', senha: 'fit123' },
        { email: 'beleza@natural.com', senha: 'beleza123' },
      ],
    };
  },
  methods: {
    fazerLogin() {
      this.erroLogin = '';
      const v = store.vendedores.find(
        v => v.email === this.loginForm.email && v.senha === this.loginForm.senha
      );
      if (v) {
        store.vendedorAtual = v;
        salvarStorage();
        mostrarToast(`Bem-vindo(a) de volta, ${v.nome}! 👋`, 'sucesso');
        this.$router.push('/dashboard');
      } else {
        this.erroLogin = '❌ E-mail ou senha incorretos. Verifique os dados e tente novamente.';
      }
    },
    fazerCadastro() {
      // Validar campos
      this.errosCadastro = {};
      const f = this.cadastroForm;
      if (!f.nome.trim()) this.errosCadastro.nome = 'Nome da loja é obrigatório';
      if (!f.email.includes('@')) this.errosCadastro.email = 'E-mail inválido';
      if (store.vendedores.find(v => v.email === f.email)) this.errosCadastro.email = 'Este e-mail já está cadastrado';
      if (!f.categoria) this.errosCadastro.categoria = 'Selecione uma categoria';
      if (f.senha.length < 6) this.errosCadastro.senha = 'Senha deve ter no mínimo 6 caracteres';
      if (f.senha !== f.confirmarSenha) this.errosCadastro.confirmarSenha = 'As senhas não coincidem';

      if (Object.keys(this.errosCadastro).length > 0) return;

      // Ícones disponíveis por categoria
      const avatarMap = {
        'Eletrônicos': '🖥️', 'Moda': '👗', 'Casa & Jardim': '🏠',
        'Esportes': '⚽', 'Beleza': '💄', 'Livros': '📚',
      };

      // Gradientes por categoria
      const bannerMap = {
        'Eletrônicos': 'linear-gradient(135deg, #1a1a3e 0%, #2d1b69 100%)',
        'Moda': 'linear-gradient(135deg, #3b0764 0%, #6b21a8 100%)',
        'Casa & Jardim': 'linear-gradient(135deg, #052e16 0%, #166534 100%)',
        'Esportes': 'linear-gradient(135deg, #0c1a4b 0%, #1e3a8a 100%)',
        'Beleza': 'linear-gradient(135deg, #4a044e 0%, #7e22ce 100%)',
        'Livros': 'linear-gradient(135deg, #422006 0%, #7c2d12 100%)',
      };

      const novoVendedor = {
        id: gerarId(),
        nome: f.nome.trim(),
        descricao: f.descricao.trim() || `Bem-vindo à loja ${f.nome}!`,
        categoria: f.categoria,
        avatar: avatarMap[f.categoria] || '🏪',
        banner: bannerMap[f.categoria] || 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        rating: 5.0,
        totalVendas: 0,
        totalProdutos: 0,
        verificado: false,
        membro: new Date().toISOString().split('T')[0],
        email: f.email,
        senha: f.senha,
      };

      store.vendedores.push(novoVendedor);
      store.vendedorAtual = novoVendedor;
      salvarStorage();
      mostrarToast(`Parabéns! Loja "${f.nome}" criada com sucesso! 🎉`, 'sucesso');
      this.$router.push('/dashboard');
    },
  },
  mounted() {
    // Se já estiver logado, redirecionar
    if (store.vendedorAtual) {
      this.$router.push('/dashboard');
    }
  },
};

/* ----------------------------------------------------------
   VendorDashboardView - Painel do vendedor
   ---------------------------------------------------------- */
const VendorDashboardView = {
  name: 'VendorDashboardView',
  template: `
    <div class="main-content page-container animate-fade-in">
      <!-- ACESSO RESTRITO (não logado) -->
      <div v-if="!store.vendedorAtual" class="access-denied">
        <div class="access-denied-icon">🔒</div>
        <h2 style="margin-bottom: 0.5rem;">Acesso Restrito</h2>
        <p style="margin-bottom: 1.5rem; max-width: 360px;">
          Você precisa fazer login como vendedor para acessar o painel.
        </p>
        <router-link to="/auth" class="btn btn-primary btn-lg">
          🔑 Fazer Login
        </router-link>
      </div>

      <!-- DASHBOARD (logado) -->
      <div v-else>
        <!-- Cabeçalho do dashboard -->
        <div class="dashboard-header flex-between">
          <div>
            <div class="dashboard-welcome">
              Olá, {{ store.vendedorAtual.nome }}! 👋
            </div>
            <p style="color: var(--text-3); font-size: 0.875rem;">
              {{ store.vendedorAtual.categoria }} •
              <span v-if="store.vendedorAtual.verificado" style="color: var(--success);">✓ Verificado</span>
              <span v-else style="color: var(--text-3);">Aguardando verificação</span>
            </p>
          </div>
          <button class="btn btn-ghost btn-sm" @click="fazerLogout">
            🚪 Sair
          </button>
        </div>

        <!-- Cards de estatísticas -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-card-icon">📦</div>
            <div class="stat-card-value">{{ meiosProdutos }}</div>
            <div class="stat-card-label">Total de Produtos</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-icon">👁️</div>
            <div class="stat-card-value">{{ visualizacoes }}</div>
            <div class="stat-card-label">Visualizações</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-icon">💰</div>
            <div class="stat-card-value">{{ formatarPreco(receitaTotal) }}</div>
            <div class="stat-card-label">Receita Total</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-icon">✅</div>
            <div class="stat-card-value">{{ produtosComEstoque }}</div>
            <div class="stat-card-label">Produtos em Estoque</div>
          </div>
        </div>

        <!-- Tabela de produtos -->
        <div class="table-wrapper">
          <div class="dashboard-toolbar">
            <h4>📋 Meus Produtos</h4>
            <button class="btn btn-primary btn-sm" @click="abrirModal(null)">
              + Adicionar Produto
            </button>
          </div>

          <!-- Tabela com produtos -->
          <table v-if="meusProdutos.length > 0" class="dashboard-table" style="margin-top: 1rem;">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>Estoque</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="produto in meusProdutos" :key="produto.id">
                <td>
                  <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <div :class="['table-product-thumb', thumbClass(produto.categoria)]">
                      {{ produto.icone }}
                    </div>
                    <div>
                      <div style="font-weight: 600; color: var(--text);">{{ produto.nome }}</div>
                      <div style="font-size: 0.75rem; color: var(--text-3);">{{ produto.rating }}⭐ ({{ produto.totalAvaliacoes }})</div>
                    </div>
                  </div>
                </td>
                <td>{{ produto.categoria }}</td>
                <td>
                  <div style="font-weight: 600;">{{ formatarPreco(produto.preco) }}</div>
                  <div v-if="produto.precoOriginal" style="font-size: 0.75rem; color: var(--text-3); text-decoration: line-through;">
                    {{ formatarPreco(produto.precoOriginal) }}
                  </div>
                </td>
                <td>
                  <span :style="{ color: produto.estoque === 0 ? 'var(--error)' : produto.estoque <= 5 ? 'var(--warning)' : 'var(--success)' }">
                    {{ produto.estoque }} un.
                  </span>
                </td>
                <td>
                  <span :class="['status-badge', produto.estoque > 0 ? 'status-ativo' : 'status-sem-estoque']">
                    {{ produto.estoque > 0 ? '● Ativo' : '● Sem estoque' }}
                  </span>
                </td>
                <td>
                  <div style="display: flex; gap: 0.4rem;">
                    <button class="btn btn-ghost btn-sm" @click="abrirModal(produto)" title="Editar">✏️</button>
                    <button class="btn btn-danger btn-sm" @click="confirmarExclusao(produto)" title="Excluir">🗑️</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Estado vazio -->
          <div v-else class="empty-state">
            <div class="empty-icon">📦</div>
            <div class="empty-title">Nenhum produto cadastrado</div>
            <div class="empty-text">Adicione seu primeiro produto para começar a vender!</div>
            <button class="btn btn-primary" @click="abrirModal(null)">+ Adicionar Produto</button>
          </div>
        </div>

        <!-- FAB - botão flutuante para adicionar produto -->
        <button class="fab-btn" @click="abrirModal(null)" title="Adicionar Produto">+</button>

        <!-- ===== MODAL ADICIONAR/EDITAR PRODUTO ===== -->
        <div v-if="modalAberto" class="modal-backdrop" @click.self="fecharModal">
          <div class="modal">
            <div class="modal-header">
              <div class="modal-title">
                {{ produtoEditando ? '✏️ Editar Produto' : '➕ Novo Produto' }}
              </div>
              <button class="modal-close" @click="fecharModal">✕</button>
            </div>

            <!-- Formulário do produto -->
            <div class="form-group">
              <label class="form-label">Nome do produto *</label>
              <input type="text" class="form-control" placeholder="Ex: Camiseta Básica Branca" v-model="formProduto.nome" />
              <div v-if="erroProduto.nome" class="form-error">{{ erroProduto.nome }}</div>
            </div>
            <div class="form-group">
              <label class="form-label">Descrição *</label>
              <textarea class="form-control" placeholder="Descreva o produto detalhadamente..." v-model="formProduto.descricao" rows="3"></textarea>
              <div v-if="erroProduto.descricao" class="form-error">{{ erroProduto.descricao }}</div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label class="form-label">Preço (R$) *</label>
                <input type="number" class="form-control" placeholder="0,00" v-model.number="formProduto.preco" min="0" step="0.01" />
                <div v-if="erroProduto.preco" class="form-error">{{ erroProduto.preco }}</div>
              </div>
              <div class="form-group">
                <label class="form-label">Preço original (opcional)</label>
                <input type="number" class="form-control" placeholder="Sem desconto" v-model.number="formProduto.precoOriginal" min="0" step="0.01" />
              </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label class="form-label">Categoria *</label>
                <select class="form-control" v-model="formProduto.categoria">
                  <option value="">Selecionar...</option>
                  <option v-for="cat in categorias" :key="cat.id" :value="cat.nome">
                    {{ cat.icone }} {{ cat.nome }}
                  </option>
                </select>
                <div v-if="erroProduto.categoria" class="form-error">{{ erroProduto.categoria }}</div>
              </div>
              <div class="form-group">
                <label class="form-label">Estoque *</label>
                <input type="number" class="form-control" placeholder="0" v-model.number="formProduto.estoque" min="0" />
                <div v-if="erroProduto.estoque" class="form-error">{{ erroProduto.estoque }}</div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Ícone do produto</label>
              <div class="emoji-picker">
                <div
                  v-for="emoji in emojisDisponiveis"
                  :key="emoji"
                  :class="['emoji-option', { selected: formProduto.icone === emoji }]"
                  @click="formProduto.icone = emoji"
                >{{ emoji }}</div>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Tags (separadas por vírgula)</label>
              <input type="text" class="form-control" placeholder="Ex: novo, oferta, premium" v-model="formProduto.tagsTexto" />
            </div>

            <div class="modal-footer">
              <button class="btn btn-ghost" @click="fecharModal">Cancelar</button>
              <button class="btn btn-primary" @click="salvarProduto">
                {{ produtoEditando ? '💾 Salvar Alterações' : '➕ Adicionar Produto' }}
              </button>
            </div>
          </div>
        </div>

        <!-- ===== MODAL DE CONFIRMAÇÃO DE EXCLUSÃO ===== -->
        <div v-if="modalExclusao" class="modal-backdrop" @click.self="modalExclusao = false">
          <div class="modal" style="max-width: 400px;">
            <div class="modal-header">
              <div class="modal-title">⚠️ Confirmar Exclusão</div>
              <button class="modal-close" @click="modalExclusao = false">✕</button>
            </div>
            <p style="margin-bottom: 1.25rem; color: var(--text-2);">
              Tem certeza que deseja excluir o produto
              <strong style="color: var(--text);">"{{ produtoParaExcluir ? produtoParaExcluir.nome : '' }}"</strong>?
              Esta ação não pode ser desfeita.
            </p>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="modalExclusao = false">Cancelar</button>
              <button class="btn btn-danger" @click="excluirProduto">🗑️ Excluir</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      categorias: dadosCategorias,
      modalAberto: false,
      modalExclusao: false,
      produtoEditando: null,
      produtoParaExcluir: null,
      emojisDisponiveis: ['📱', '💻', '🖥️', '🎧', '👗', '👟', '👜', '🛋️', '💡', '🌿', '🍳', '🏃', '🏋️', '🚴', '✨', '🌸', '💆', '🎨', '📚', '🍕'],
      formProduto: {
        nome: '',
        descricao: '',
        preco: '',
        precoOriginal: '',
        categoria: '',
        icone: '📦',
        estoque: 0,
        tagsTexto: '',
      },
      erroProduto: {},
    };
  },
  computed: {
    meusProdutos() {
      if (!store.vendedorAtual) return [];
      return getProdutosDoVendedor(store.vendedorAtual.id);
    },
    meiosProdutos() {
      return this.meusProdutos.length;
    },
    produtosComEstoque() {
      return this.meusProdutos.filter(p => p.estoque > 0).length;
    },
    receitaTotal() {
      // Receita simulada baseada nos produtos e vendas do vendedor
      if (!store.vendedorAtual) return 0;
      const vendas = store.vendedorAtual.totalVendas || 0;
      const mediaPreco = this.meusProdutos.length > 0
        ? this.meusProdutos.reduce((s, p) => s + p.preco, 0) / this.meusProdutos.length
        : 100;
      return vendas * mediaPreco * 0.7; // estimativa simplificada
    },
    visualizacoes() {
      // Visualizações simuladas
      if (!store.vendedorAtual) return 0;
      return (store.vendedorAtual.totalVendas || 0) * 15 + this.meusProdutos.length * 42;
    },
  },
  methods: {
    thumbClass,
    formatarPreco,
    fazerLogout() {
      store.vendedorAtual = null;
      salvarStorage();
      mostrarToast('Você saiu da sua conta. Até logo! 👋', 'info');
      this.$router.push('/');
    },
    abrirModal(produto) {
      this.produtoEditando = produto;
      if (produto) {
        // Editar produto existente
        this.formProduto = {
          nome: produto.nome,
          descricao: produto.descricao,
          preco: produto.preco,
          precoOriginal: produto.precoOriginal || '',
          categoria: produto.categoria,
          icone: produto.icone,
          estoque: produto.estoque,
          tagsTexto: (produto.tags || []).join(', '),
        };
      } else {
        // Novo produto
        this.formProduto = {
          nome: '',
          descricao: '',
          preco: '',
          precoOriginal: '',
          categoria: store.vendedorAtual ? store.vendedorAtual.categoria : '',
          icone: '📦',
          estoque: 0,
          tagsTexto: '',
        };
      }
      this.erroProduto = {};
      this.modalAberto = true;
    },
    fecharModal() {
      this.modalAberto = false;
      this.produtoEditando = null;
      this.erroProduto = {};
    },
    salvarProduto() {
      // Validações do formulário
      this.erroProduto = {};
      const f = this.formProduto;
      if (!f.nome.trim()) this.erroProduto.nome = 'Nome do produto é obrigatório';
      if (!f.descricao.trim()) this.erroProduto.descricao = 'Descrição é obrigatória';
      if (!f.preco || f.preco <= 0) this.erroProduto.preco = 'Informe um preço válido';
      if (!f.categoria) this.erroProduto.categoria = 'Selecione uma categoria';
      if (f.estoque < 0) this.erroProduto.estoque = 'Estoque não pode ser negativo';

      if (Object.keys(this.erroProduto).length > 0) return;

      const tags = f.tagsTexto
        ? f.tagsTexto.split(',').map(t => t.trim().toLowerCase()).filter(t => t)
        : [];

      if (this.produtoEditando) {
        // Atualizar produto existente
        const idx = store.produtos.findIndex(p => p.id === this.produtoEditando.id);
        if (idx !== -1) {
          store.produtos[idx] = {
            ...store.produtos[idx],
            nome: f.nome.trim(),
            descricao: f.descricao.trim(),
            preco: parseFloat(f.preco),
            precoOriginal: f.precoOriginal ? parseFloat(f.precoOriginal) : null,
            categoria: f.categoria,
            icone: f.icone,
            estoque: parseInt(f.estoque),
            tags,
          };
        }
        mostrarToast('Produto atualizado com sucesso! ✅', 'sucesso');
      } else {
        // Criar novo produto
        const novoProduto = {
          id: gerarId(),
          vendedorId: store.vendedorAtual.id,
          nome: f.nome.trim(),
          descricao: f.descricao.trim(),
          preco: parseFloat(f.preco),
          precoOriginal: f.precoOriginal ? parseFloat(f.precoOriginal) : null,
          categoria: f.categoria,
          icone: f.icone,
          estoque: parseInt(f.estoque),
          tags,
          rating: 5.0,
          totalAvaliacoes: 0,
          destaque: false,
          criadoEm: new Date().toISOString().split('T')[0],
        };
        store.produtos.push(novoProduto);

        // Atualizar contador de produtos do vendedor
        const vIdx = store.vendedores.findIndex(v => v.id === store.vendedorAtual.id);
        if (vIdx !== -1) {
          store.vendedores[vIdx].totalProdutos++;
          // Atualizar referência do vendedorAtual
          store.vendedorAtual = store.vendedores[vIdx];
        }

        mostrarToast('Produto adicionado com sucesso! 🎉', 'sucesso');
      }

      salvarStorage();
      this.fecharModal();
    },
    confirmarExclusao(produto) {
      this.produtoParaExcluir = produto;
      this.modalExclusao = true;
    },
    excluirProduto() {
      const idx = store.produtos.findIndex(p => p.id === this.produtoParaExcluir.id);
      if (idx !== -1) {
        store.produtos.splice(idx, 1);

        // Atualizar contador de produtos do vendedor
        const vIdx = store.vendedores.findIndex(v => v.id === store.vendedorAtual.id);
        if (vIdx !== -1 && store.vendedores[vIdx].totalProdutos > 0) {
          store.vendedores[vIdx].totalProdutos--;
          store.vendedorAtual = store.vendedores[vIdx];
        }
      }
      this.modalExclusao = false;
      this.produtoParaExcluir = null;
      salvarStorage();
      mostrarToast('Produto excluído com sucesso.', 'info');
    },
  },
};

/* ----------------------------------------------------------
   CartView - Carrinho de compras com resumo do pedido
   ---------------------------------------------------------- */
const CartView = {
  name: 'CartView',
  template: `
    <div class="main-content page-container animate-fade-in">
      <h2 class="section-title mb-2">🛒 Meu Carrinho</h2>

      <!-- Carrinho vazio -->
      <div v-if="itens.length === 0" class="empty-state">
        <div class="empty-icon animate-float">🛒</div>
        <div class="empty-title">Seu carrinho está vazio</div>
        <div class="empty-text">
          Explore nossa loja e adicione produtos incríveis ao seu carrinho!
        </div>
        <router-link to="/produtos" class="btn btn-primary btn-lg">
          📦 Ver Produtos
        </router-link>
      </div>

      <!-- Itens no carrinho -->
      <div v-else class="cart-layout">
        <!-- Lista de itens agrupados por vendedor -->
        <div class="cart-items">
          <div
            v-for="grupo in itensPorVendedor"
            :key="grupo.vendedor.id"
            class="cart-vendor-group"
          >
            <!-- Cabeçalho do grupo (vendedor) -->
            <div class="cart-vendor-header">
              <span>{{ grupo.vendedor.avatar }}</span>
              <span>{{ grupo.vendedor.nome }}</span>
              <span class="badge badge-secondary" style="margin-left: auto;">{{ grupo.itens.length }} produto{{ grupo.itens.length !== 1 ? 's' : '' }}</span>
            </div>

            <!-- Itens do vendedor -->
            <div v-for="item in grupo.itens" :key="item.produtoId" class="cart-item">
              <!-- Thumbnail -->
              <div :class="['cart-item-thumb', thumbClass(item.produto.categoria)]">
                {{ item.produto.icone }}
              </div>

              <!-- Informações do produto -->
              <div class="cart-item-info">
                <div class="cart-item-name">{{ item.produto.nome }}</div>
                <div class="cart-item-vendor">{{ grupo.vendedor.nome }}</div>
                <div style="font-size: 0.78rem; color: var(--text-3);">
                  {{ formatarPreco(item.produto.preco) }} / un.
                </div>
              </div>

              <!-- Seletor de quantidade -->
              <div class="cart-item-qty">
                <button class="cart-qty-btn" @click="diminuirQtd(item)">−</button>
                <span class="cart-qty-value">{{ item.quantidade }}</span>
                <button class="cart-qty-btn" @click="aumentarQtd(item)">+</button>
              </div>

              <!-- Preço total do item -->
              <div class="cart-item-price">
                {{ formatarPreco(item.produto.preco * item.quantidade) }}
              </div>

              <!-- Remover item -->
              <button class="cart-remove-btn" @click="removerItem(item)" title="Remover">✕</button>
            </div>
          </div>

          <!-- Continuar comprando -->
          <router-link to="/produtos" style="display: inline-flex; align-items: center; gap: 0.4rem; color: var(--primary); font-size: 0.875rem; padding: 0.5rem 0;">
            ← Continuar Comprando
          </router-link>
        </div>

        <!-- Resumo do pedido -->
        <div class="order-summary">
          <div class="order-summary-title">📋 Resumo do Pedido</div>

          <div class="order-row">
            <span class="order-row-label">Subtotal ({{ totalQuantidade }} itens)</span>
            <span class="order-row-value">{{ formatarPreco(subtotal) }}</span>
          </div>
          <div class="order-row">
            <span class="order-row-label">Frete</span>
            <span class="order-row-value order-shipping-free">Grátis 🎁</span>
          </div>
          <div class="order-row">
            <span class="order-row-label">Desconto</span>
            <span class="order-row-value" style="color: var(--success);">{{ desconto > 0 ? '- ' + formatarPreco(desconto) : 'R$ 0,00' }}</span>
          </div>
          <div class="order-row total">
            <span class="order-row-label">Total</span>
            <span class="order-row-value">{{ formatarPreco(subtotal - desconto) }}</span>
          </div>

          <button class="btn btn-primary w-full btn-lg" @click="finalizarCompra" style="margin-top: 1.25rem;">
            💳 Finalizar Compra
          </button>

          <div style="margin-top: 1rem; padding: 0.75rem; background: var(--glass); border-radius: var(--radius-sm); text-align: center; font-size: 0.78rem; color: var(--text-3);">
            🔒 Compra segura e criptografada<br>
            📦 Entrega estimada: 3-7 dias úteis
          </div>
        </div>
      </div>

      <!-- Modal de sucesso da compra -->
      <div v-if="modalSucesso" class="modal-backdrop">
        <div class="modal" style="max-width: 440px;">
          <div class="success-modal-content">
            <div class="success-icon animate-float">🎉</div>
            <h3 style="margin-bottom: 0.5rem;">Pedido Realizado!</h3>
            <p style="color: var(--text-2); margin-bottom: 1rem;">
              Seu pedido foi confirmado com sucesso. Você receberá um e-mail com os detalhes.
            </p>
            <div class="order-number">{{ numeroPedido }}</div>
            <p style="color: var(--text-3); font-size: 0.85rem; margin-top: 0.5rem; margin-bottom: 1.5rem;">
              📦 Entrega estimada: 3-7 dias úteis<br>
              📧 Confirmação enviada para seu e-mail
            </p>
            <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
              <button class="btn btn-ghost" @click="fecharModalSucesso">
                🏠 Voltar ao Início
              </button>
              <router-link to="/produtos" class="btn btn-primary" @click="fecharModalSucesso">
                🛒 Continuar Comprando
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      modalSucesso: false,
      numeroPedido: '',
    };
  },
  computed: {
    // Itens do carrinho com dados completos do produto
    itens() {
      return store.carrinho.itens.map(item => ({
        ...item,
        produto: getProduto(item.produtoId),
      })).filter(item => item.produto); // Filtrar produtos que ainda existem
    },
    // Itens agrupados por vendedor
    itensPorVendedor() {
      const grupos = {};
      this.itens.forEach(item => {
        const vId = item.produto.vendedorId;
        if (!grupos[vId]) {
          grupos[vId] = {
            vendedor: getVendedor(vId) || { id: vId, nome: 'Vendedor', avatar: '🏪' },
            itens: [],
          };
        }
        grupos[vId].itens.push(item);
      });
      return Object.values(grupos);
    },
    subtotal() {
      return this.itens.reduce((acc, item) => acc + (item.produto.preco * item.quantidade), 0);
    },
    desconto() {
      // Desconto total dos preços originais
      return this.itens.reduce((acc, item) => {
        if (item.produto.precoOriginal) {
          return acc + ((item.produto.precoOriginal - item.produto.preco) * item.quantidade);
        }
        return acc;
      }, 0);
    },
    totalQuantidade() {
      return this.itens.reduce((acc, item) => acc + item.quantidade, 0);
    },
  },
  methods: {
    thumbClass,
    formatarPreco,
    aumentarQtd(item) {
      const produto = getProduto(item.produtoId);
      if (produto && item.quantidade < produto.estoque) {
        item.quantidade++;
        salvarStorage();
      } else {
        mostrarToast('Quantidade máxima em estoque!', 'aviso');
      }
    },
    diminuirQtd(item) {
      if (item.quantidade > 1) {
        item.quantidade--;
        salvarStorage();
      } else {
        this.removerItem(item);
      }
    },
    removerItem(item) {
      const idx = store.carrinho.itens.findIndex(i => i.produtoId === item.produtoId);
      if (idx !== -1) {
        store.carrinho.itens.splice(idx, 1);
        salvarStorage();
        mostrarToast('Item removido do carrinho.', 'info');
      }
    },
    finalizarCompra() {
      // Gerar número do pedido aleatório
      this.numeroPedido = `#MH-${Date.now().toString().slice(-8).toUpperCase()}`;
      this.modalSucesso = true;
    },
    fecharModalSucesso() {
      // Limpar carrinho após compra
      store.carrinho.itens = [];
      salvarStorage();
      this.modalSucesso = false;
      this.$router.push('/');
    },
  },
};

/* ============================================================
   SEÇÃO 6: ROTEADOR (Vue Router 4)
   Configuração das rotas da aplicação com hash history
   ============================================================ */

const roteador = VueRouter.createRouter({
  // Hash history: funciona como arquivo local (file://)
  history: VueRouter.createWebHashHistory(),
  routes: [
    { path: '/',               component: HomeView,          name: 'inicio' },
    { path: '/produtos',       component: ProductsView,      name: 'produtos' },
    { path: '/produto/:id',    component: ProductDetailView, name: 'produto' },
    { path: '/vendedores',     component: VendorsView,       name: 'vendedores' },
    { path: '/vendedor/:id',   component: VendorProfileView, name: 'vendedor' },
    { path: '/auth',           component: VendorAuthView,    name: 'auth' },
    { path: '/dashboard',      component: VendorDashboardView, name: 'dashboard' },
    { path: '/carrinho',       component: CartView,          name: 'carrinho' },
    // Rota de fallback (redireciona para home)
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  // Scroll para o topo ao trocar de página
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' };
  },
});

/* ============================================================
   SEÇÃO 7: APP PRINCIPAL
   Montagem da aplicação Vue com router e componentes globais
   ============================================================ */

const App = {
  name: 'App',
  components: {
    AppNavbar,
    AppToast,
  },
  template: `
    <div :class="['app-root', store.tema]">
      <!-- Barra de navegação global -->
      <AppNavbar />

      <!-- Notificação toast -->
      <AppToast />

      <!-- Outlet do roteador (troca de páginas) -->
      <router-view />
    </div>
  `,
  data() {
    return { store };
  },
  watch: {
    // Sincroniza a classe do body com o tema do store
    'store.tema': {
      immediate: true,
      handler(novoTema) {
        document.body.className = novoTema;
      },
    },
  },
};

// Carregar dados persistidos antes de montar
carregarStorage();

// Aplicar tema inicial ao body
document.body.className = store.tema;

// Criar e montar a aplicação Vue
const app = Vue.createApp(App);
app.use(roteador);
app.mount('#app');
