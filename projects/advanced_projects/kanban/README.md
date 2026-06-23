# 📋 KanbanFlow — Gerenciador de Projetos

> Clone do Trello/Kanban com drag-and-drop, múltiplos boards, cartões detalhados e tema claro/escuro.

---

## 🗂️ Sobre o Projeto

O **KanbanFlow** é um gerenciador de projetos baseado na metodologia Kanban, construído com HTML5, CSS3 e JavaScript puro. Ele permite organizar tarefas em colunas (ex: *A Fazer*, *Em Progresso*, *Concluído*), arrastar cartões entre colunas e gerenciar múltiplos projetos (boards) de forma intuitiva.

Todo o estado é salvo automaticamente no **localStorage**, garantindo persistência de dados entre sessões.

---

## ✨ Funcionalidades

### Boards
- Criar múltiplos boards para projetos diferentes
- Renomear boards diretamente pelo cabeçalho (clique e edite)
- Excluir boards com confirmação de segurança
- Troca rápida entre boards via dropdown no cabeçalho

### Colunas
- Criar colunas com nome e cor personalizados (8 opções de cor)
- Renomear colunas com clique no título
- Excluir colunas (com ou sem cartões)
- Menu de opções com edição e exclusão
- Contador de cartões por coluna

### Cartões
- Criar, editar e excluir cartões
- **Título** obrigatório (até 100 caracteres)
- **Descrição** opcional (até 500 caracteres com contador)
- **Prioridade**: Alta 🔴, Média 🟡, Baixa 🟢 — com indicador visual colorido na borda
- **Prazo**: data de entrega com destaque em vermelho quando vencido
- **Tags**: até 5 por cartão, adicionadas com Enter ou vírgula
- **Checklist**: lista de subtarefas com progresso visual (barra e contador)
- Ações rápidas (editar/excluir) visíveis no hover do cartão

### Drag & Drop
- Arrastar cartões entre colunas e reordenar dentro da mesma coluna
- Indicador visual (placeholder pontilhado) mostra onde o cartão será inserido
- Efeito ghost personalizado durante o arrasto
- Highlight na coluna de destino

### Filtros e Busca
- Filtrar cartões por prioridade (Todos / Alta / Média / Baixa)
- Busca em tempo real por título ou tags do cartão

### Visualização Detalhada
- Modal de leitura com todas as informações do cartão
- Acesso rápido ao modo de edição a partir da visualização

### Tema
- Tema **escuro** (padrão) e **claro**
- Alternância com um clique — preferência salva no localStorage
- Botão de voltar ao Portfólio no cabeçalho

---

## 🗂️ Estrutura de Arquivos

```
kanban/
├── index.html   # Estrutura HTML da aplicação
├── style.css    # Estilos e variáveis de tema (CSS Custom Properties)
├── script.js    # Lógica completa da aplicação (JS Vanilla)
└── README.md    # Esta documentação
```

---

## 🚀 Como Usar

1. Abra o arquivo `index.html` diretamente no navegador — não requer servidor.
2. Ao abrir pela primeira vez, um **board de demonstração** é carregado automaticamente com cartões de exemplo.
3. Explore as funcionalidades:
   - Arraste um cartão para outra coluna
   - Clique em **"+ Adicionar cartão"** para criar uma nova tarefa
   - Clique no título do board no cabeçalho para criar um novo projeto
   - Use os filtros de prioridade na barra superior
   - Alterne o tema com o botão 🌙 / ☀️ no canto direito

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Uso |
|---|---|
| HTML5 Semântico | Estrutura acessível com `article`, `section`, `role` e `aria-*` |
| CSS3 Custom Properties | Sistema de temas claro/escuro com variáveis CSS |
| CSS Grid & Flexbox | Layout responsivo das colunas e cartões |
| JavaScript ES6+ | Classes, arrow functions, destructuring, template literals |
| Drag & Drop API | API nativa HTML5 para arrastar e soltar |
| localStorage | Persistência de dados e preferência de tema |
| BroadcastChannel (base) | Arquitetura preparada para colaboração em abas |

---

## 🎨 Design e UX

- **Glassmorphism suave** em modais com backdrop-filter
- **Animações** de entrada para cartões e colunas (CSS keyframes)
- **Toast notifications** para feedback de ações (criar, editar, excluir, mover)
- **Responsivo**: funciona em desktop, tablet e mobile
- **Acessibilidade**: atributos `aria-*`, foco gerenciado em modais, navegação por teclado (Esc fecha modais, Enter confirma ações)
- **Borda lateral colorida** nos cartões indica visualmente a prioridade

---

## 📦 Dados Iniciais

Na primeira utilização, dois boards são carregados como exemplo:

1. **Meu Projeto** — com 4 colunas e 5 cartões distribuídos, incluindo checklists e tags
2. **Sprint Marketing** — demonstrando boards de times diferentes

---

## 🔒 Armazenamento

Todos os dados são armazenados localmente no navegador via `localStorage`:

| Chave | Conteúdo |
|---|---|
| `kanbanflow_dados` | Boards, colunas e cartões em JSON |
| `kanbanflow_tema` | Preferência de tema (`dark` ou `light`) |

> Nenhum dado é enviado para servidores externos. O projeto funciona 100% offline.
