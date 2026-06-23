# 🏢 ERP Gestão — Sistema de Gestão Empresarial Simplificado

> Projeto avançado do portfólio web — Sistema ERP completo com gestão de estoque, vendas, clientes e relatórios analíticos.

---

## Visão Geral

O **ERP Gestão** é uma aplicação web de página única (SPA) que simula um sistema ERP (Enterprise Resource Planning) simplificado. Ele permite gerenciar os principais recursos de um pequeno negócio diretamente no navegador, sem necessidade de servidor ou banco de dados externo — toda a persistência é feita via **localStorage**.

---

## Funcionalidades

### 📊 Dashboard
- KPIs em tempo real: receita total, total de vendas, clientes ativos e alertas de estoque crítico
- Gráfico de barras com a receita dos últimos 6 meses
- Gráfico donut com a distribuição de vendas por categoria de produto
- Tabela com as 5 últimas vendas registradas

### 📦 Estoque
- Cadastro completo de produtos (nome, categoria, quantidade, estoque mínimo, preço de compra e venda)
- Cálculo automático da margem de lucro por produto
- Alerta visual em produtos com estoque abaixo do mínimo configurado
- Filtro por nome/categoria e seletor de categoria
- Edição e exclusão com modal de confirmação

### 🛒 Vendas
- Criação de novas vendas: selecione o cliente, adicione produtos com quantidade e preço
- Baixa automática de estoque ao concluir uma venda
- Controle de status: **Concluída**, **Pendente** ou **Cancelada**
- Histórico completo de vendas com filtros por cliente e status
- Cancelamento de vendas com confirmação

### 👥 Clientes
- Cadastro de clientes com nome, e-mail, telefone e cidade
- Cards de cliente com estatísticas individuais (total de compras e valor gasto)
- Edição e exclusão com confirmação

### 📈 Relatórios
- KPIs do mês atual: receita, produtos em estoque, ticket médio, vendas concluídas
- Gráfico de linha com o faturamento mensal dos últimos 6 meses
- Gráfico de barras horizontais com os 5 produtos mais vendidos
- Tabela de top clientes por faturamento com barra de representatividade

---

## Tecnologias Utilizadas

| Tecnologia | Versão | Uso |
|---|---|---|
| **Vue.js 3** | 3.x (CDN) | Framework reativo — estado, computed, lifecycle |
| **Chart.js** | 4.4 (CDN) | Gráficos de barras, linha e donut |
| **HTML5** | — | Estrutura semântica da aplicação |
| **CSS3** | — | Variáveis de tema, Flexbox, Grid, animações |
| **Vanilla JS** | ES2020 | Camada de dados e lógica auxiliar |
| **localStorage** | — | Persistência de dados no navegador |

---

## Estrutura de Arquivos

```
erp_sistema/
├── index.html          # Shell do app e template Vue
├── css/
│   └── styles.css      # Estilos completos (dark/light, responsivo)
├── js/
│   ├── data.js         # Camada de dados (localStorage + seed)
│   └── app.js          # App Vue 3 (estado, computed, métodos, gráficos)
└── README.md           # Este arquivo
```

---

## Como Usar

1. Abra o arquivo `index.html` em qualquer navegador moderno (Chrome, Firefox, Edge, Safari)
2. Na primeira abertura, dados de demonstração são carregados automaticamente:
   - **10 produtos** em categorias variadas
   - **6 clientes** cadastrados
   - **~17 vendas** distribuídas nos últimos 6 meses
3. Explore os módulos pelo menu lateral
4. Todos os dados são salvos automaticamente no localStorage do navegador

### Resetar os dados de demonstração

Para reiniciar os dados de seed, abra o Console do navegador (F12) e execute:
```javascript
localStorage.clear();
location.reload();
```

---

## Interface

### Tema Escuro / Claro
- O aplicativo inicia no **tema escuro** por padrão
- Clique no botão ☀️/🌙 no canto superior direito do header para alternar

### Responsividade
- **Desktop**: sidebar fixa lateral com todo o conteúdo visível
- **Tablet**: gráficos e formulários reorganizados em coluna única
- **Mobile**: sidebar se torna um drawer deslizante acionado pelo botão de menu

### Voltar ao Portfólio
- O botão **← Portfólio** no header leva de volta à landing page principal do portfólio

---

## Modelo de Dados

```javascript
// Produto
{
  id:          number,    // ID único
  nome:        string,    // Nome do produto
  categoria:   string,    // Categoria (Eletrônicos, Periféricos...)
  quantidade:  number,    // Quantidade em estoque
  estoqueMin:  number,    // Nível mínimo de alerta
  precoCompra: number,    // Preço de custo (R$)
  precoVenda:  number,    // Preço de venda (R$)
}

// Cliente
{
  id:       number,
  nome:     string,
  email:    string,
  telefone: string,
  cidade:   string,
}

// Venda
{
  id:        number,
  data:      string,       // ISO 8601
  clienteId: number,
  itens: [
    { produtoId: number, quantidade: number, preco: number }
  ],
  total:  number,          // Calculado automaticamente
  status: string,          // 'concluída' | 'pendente' | 'cancelada'
}
```

---

## Decisões de Arquitetura

- **Vue 3 via CDN**: Sem etapa de build — o projeto abre diretamente no navegador, mantendo consistência com os outros projetos do portfólio.
- **localStorage para persistência**: Elimina a necessidade de backend, tornando o projeto 100% client-side e portável.
- **Separação de responsabilidades**: `data.js` cuida exclusivamente da persistência, enquanto `app.js` gerencia a lógica de UI e negócios.
- **Gráficos Chart.js com destruição controlada**: Cada gráfico é destruído antes de ser re-renderizado (ao trocar de tema ou view), evitando sobreposição de instâncias.
- **Dados de seed**: A flag `erp_seed_ok` no localStorage garante que os dados de demonstração são aplicados apenas uma vez.

---

*Projeto desenvolvido como parte do portfólio de desenvolvimento web.*
