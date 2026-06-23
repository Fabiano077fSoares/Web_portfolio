# 🍳 Sabor & Arte | App de Receitas

App de busca e exploração de receitas culinárias de todo o mundo, desenvolvido como parte da seção **Intermediária** do Portfólio Web. Utiliza a API pública **TheMealDB** para fornecer dados reais.

## ✨ Funcionalidades

- 🔍 **Busca Inteligente**: Campo de pesquisa com debounce (400ms) que busca receitas por nome na API.
- 🏷️ **Categorias**: Filtros visuais por categoria (Beef, Chicken, Seafood, Dessert, etc.) com chips scrolláveis.
- 📖 **Detalhes Completos**: Modal deslizante com ingredientes (com miniaturas), modo de preparo e link para vídeo.
- ❤️ **Favoritos**: Sistema de favoritar receitas persistido no `localStorage`. Filtre para ver apenas seus favoritos.
- 🎲 **Receitas em Destaque**: Homepage carrega receitas aleatórias para inspiração.
- 📱 **Responsivo**: Layout adaptável de mobile a desktop.
- 🎨 **Design Premium**: Tema escuro com gradientes quentes, glassmorphism e animações suaves.

## 🛠️ Tecnologias

- **HTML5**: Estrutura semântica com acessibilidade (ARIA labels).
- **CSS3**: Custom Properties, Grid/Flexbox, `backdrop-filter`, animações CSS.
- **JavaScript (ES6+)**: Fetch API, `async/await`, debounce, DOM dinâmico.
- **API**: [TheMealDB](https://www.themealdb.com/api.php) — gratuita, sem autenticação.

## 📁 Estrutura do Projeto

```text
app_receitas/
├── index.html   # Estrutura principal
├── styles.css   # Design system e estilização
├── script.js    # Lógica de API, favoritos e UI
└── README.md    # Documentação (este arquivo)
```

## 🚀 Como Executar

1. Abra o arquivo `index.html` em qualquer navegador moderno.
2. As receitas serão carregadas automaticamente via API.
3. Use a barra de busca ou clique nas categorias para explorar.
4. Clique no ❤️ para favoritar e no card para ver detalhes completos.

## 📡 Endpoints da API Utilizados

| Endpoint | Descrição |
|---|---|
| `search.php?s={nome}` | Busca receitas por nome |
| `lookup.php?i={id}` | Detalhes completos de uma receita |
| `random.php` | Receita aleatória |
| `categories.php` | Lista todas as categorias |
| `filter.php?c={categoria}` | Filtra receitas por categoria |

---

**Desenvolvido com o objetivo de demonstrar habilidades em integração com APIs externas, gerenciamento de estado no cliente e design de interfaces modernas.**
