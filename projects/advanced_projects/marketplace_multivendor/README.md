# MarketHub — Marketplace Multi-vendor

Projeto avançado de portfolio: um marketplace multi-vendor completo construído com Vue.js 3 e Vue Router 4, sem necessidade de build tools ou backend.

---

## Descrição

O **MarketHub** é um marketplace multi-vendor de página única (SPA) com tema escuro/claro, glassmorphism, sistema de carrinho, dashboard de vendedor com CRUD completo, autenticação simulada e persistência via localStorage.

---

## Funcionalidades

- **Marketplace completo** com 20 produtos de 5 vendedores em 7 categorias
- **Busca e filtros** por nome, categoria, faixa de preço e ordenação
- **Carrinho de compras** com agrupamento por vendedor e checkout simulado
- **Dashboard do vendedor** com CRUD completo de produtos
- **Autenticação** de vendedor (login e cadastro)
- **Perfil público** de cada vendedor
- **Página de detalhe** de produto com avaliações simuladas e produtos relacionados
- **Tema escuro/claro** com toggle e persistência
- **Toast notifications** para feedback de ações
- **Totalmente responsivo** (mobile, tablet, desktop)
- **Persistência via localStorage** (carrinho, sessão, produtos criados)

---

## Tecnologias

| Tecnologia | Versão | Uso |
|---|---|---|
| Vue.js 3 | latest | Framework reativo (CDN) |
| Vue Router 4 | latest | Roteamento SPA hash (CDN) |
| CSS3 Custom Properties | — | Theming dark/light |
| localStorage | — | Persistência de dados |
| Google Fonts (Inter) | — | Tipografia |

Nenhum build tool, nenhuma dependência npm. Abre diretamente no browser.

---

## Como Usar

### Abrir o projeto

Basta abrir o arquivo `index.html` diretamente no navegador. Por usar `createWebHashHistory`, funciona via `file://` sem servidor.

### Navegar como comprador

1. Acesse a **página inicial** e explore os produtos em destaque
2. Clique em **Produtos** para filtrar por categoria, preço ou ordenação
3. Clique em um produto para ver o **detalhe completo**
4. Adicione ao **Carrinho** e finalize a compra (demo)

### Acessar como vendedor

Use uma das contas de demonstração na tela de login (`/auth`):

| Loja | E-mail | Senha |
|---|---|---|
| TechStore Pro | tech@store.com | tech123 |
| Moda Brasil | moda@brasil.com | moda123 |
| Casa Encantada | casa@encantada.com | casa123 |
| FitLife Sports | fit@life.com | fit123 |
| Beleza Natural | beleza@natural.com | beleza123 |

### No Dashboard (`/dashboard`)

- Visualize estatísticas da sua loja (produtos, visualizações, receita estimada)
- **Adicione produtos** clicando no botão "+" ou no FAB flutuante
- **Edite produtos** clicando no ícone ✏️
- **Exclua produtos** clicando no ícone 🗑️ (pede confirmação)
- Faça **logout** pelo botão "Sair"

### Cadastrar nova loja

Na tela de autenticação, clique em "Cadastrar" e preencha o formulário. A nova loja fica disponível imediatamente.

---

## Estrutura do Projeto

```
marketplace_multivendor/
├── index.html       — Ponto de entrada, CDN scripts, montagem #app
├── style.css        — ~900 linhas de estilos com 21 seções
├── app.js           — ~2500 linhas, 7 seções bem comentadas
└── README.md        — Esta documentação
```

### Seções do app.js

| Seção | Conteúdo |
|---|---|
| 1 | Dados iniciais (mock): categorias, vendedores, produtos |
| 2 | Store global com `Vue.reactive()` |
| 3 | Utilitários: formatação, localStorage, helpers |
| 4 | Componentes reutilizáveis: Navbar, Toast, ProductCard, VendorCard |
| 5 | Views: Home, Products, ProductDetail, Vendors, VendorProfile, Auth, Dashboard, Cart |
| 6 | Roteador Vue Router 4 com hash history |
| 7 | App principal e montagem |

### Seções do style.css

Reset, tipografia, navbar glassmorphism, hero com gradiente animado, categorias, product card com thumbnails por categoria, vendor card, filtros, detalhe do produto, perfil do vendedor, formulário de auth, dashboard com tabela, carrinho, toast, botões, badges, empty states, spinner, modal, responsividade e animações.

---

## Detalhes Técnicos

### Gerenciamento de Estado

Toda a aplicação usa um único objeto `Vue.reactive()` chamado `store`, sem Vuex nem Pinia. Cada componente importa `store` diretamente (escopo de módulo), o que é simples e eficiente para projetos de portfolio.

### Sistema de Thumbnails

Como não há imagens reais, cada categoria tem um gradiente CSS específico:

- **Eletrônicos**: azul escuro → violeta
- **Moda**: roxo escuro → magenta
- **Casa & Jardim**: verde escuro → verde
- **Esportes**: azul marinho → azul
- **Beleza**: magenta escuro → roxo
- **Livros**: marrom → laranja escuro
- **Alimentos**: verde escuro → verde floresta

O emoji do produto é exibido centralizado em tamanho grande sobre o gradiente.

### Persistência

`salvarStorage()` serializa o store para JSON no localStorage com a chave `markethub_dados`. `carregarStorage()` é chamado antes da montagem do app para restaurar: tema, carrinho, sessão do vendedor e produtos/vendedores criados pelo usuário.

### Roteamento

`createWebHashHistory()` permite abrir o app como arquivo local (`file://`) sem configuração de servidor. URLs ficam no formato `index.html#/produtos`.

---

## Dados Mock

- **7 categorias** com ícones emoji
- **5 vendedores** com perfis completos, banners, ratings e credenciais
- **20 produtos** (4 por vendedor) com preços, descontos, avaliações, tags e estoque variados
- Alguns produtos têm `destaque: true` para aparecer na home
- Alguns têm `precoOriginal` para exibir desconto

---

## Voltar ao Portfólio

Clique no botão **← Portfólio** na navbar para retornar à landing page do portfolio.
