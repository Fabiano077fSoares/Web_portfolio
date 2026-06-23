# 💼 FreelaPro - Plataforma de Freelancers

Bem-vindo ao **FreelaPro**, uma plataforma completa de freelancers que conecta profissionais talentosos a clientes que precisam de seus serviços.

## 🚀 Funcionalidades

### 📋 Sistema de Projetos
- **Criação de Projetos**: Clientes podem criar projetos detalhados com título, descrição, categoria, orçamento e prazo
- **Busca e Filtros**: Encontre projetos por texto, categoria ou status
- **Acompanhamento**: Status do projeto evolui de "Aberto" → "Em Progresso" → "Concluído"

### 📝 Sistema de Propostas
- **Envio de Propostas**: Freelancers enviam propostas com preço, prazo e mensagem personalizada
- **Gestão de Propostas**: Clientes visualizam, aceitam ou rejeitam propostas
- **Histórico**: Registro completo de todas as propostas enviadas

### 💬 Sistema de Mensagens
- **Chat em Tempo Real**: Comunicação direta entre freelancers e clientes
- **Lista de Conversas**: Visualização de todas as conversas com informações resumidas
- **Indicadores de Online**: Status de presença dos usuários

### 💰 Sistema de Pagamentos
- **Registro de Transações**: Acompanhamento de todos os pagamentos
- **Status de Pagamentos**: Pendente → Pago / Cancelado
- **Resumo Financeiro**: Visualização de total recebido e pendente

### ⭐ Sistema de Avaliações
- **Reviews de 1-5 Estrelas**: Sistema de rating com comentários
- **Avaliações de Projetos**: Avalie a experiência após conclusão
- **Média de Rating**: Cálculo automático da nota média do usuário

### 🎨 Recursos de Interface
- **Tema Claro/Escuro**: Toggle para alternar entre modos de visualização
- **Design Responsivo**: Adaptado para desktop, tablet e mobile
- **Animações Suaves**: Transições e feedback visual de alta qualidade

## 🛠️ Tecnologias

### Frontend
- **Vue.js 3** (Composition API) - Framework progressivo para construção da interface
- **HTML5 Semântico** - Marcação acessível e semântica
- **CSS3 Moderno** - Custom Properties, Grid, Flexbox, animações
- **Phosphor Icons** - Ícones modernos e consistentes
- **Google Fonts** - Tipografia Inter e Plus Jakarta Sans

### Padrões Arquiteturais
- **Context-Mode**: Gerenciamento de estado global (Tema, Usuário, Notificações)
- **Superpowers (Composables)**: Hooks reutilizáveis para lógica de negócio

### Persistência
- **localStorage**: Dados persistidos no navegador para demonstração

## 📁 Estrutura do Projeto

```
freelancer_platform/
├── index.html              # Página principal da aplicação
├── css/
│   └── styles.css          # Estilos globais e temas
├── js/
│   ├── app.js              # Aplicação Vue.js principal
│   ├── context/
│   │   ├── ThemeContext.js    # Gerenciamento de tema
│   │   ├── UserContext.js     # Gerenciamento de usuário
│   │   └── NotificationContext.js # Sistema de notificações
│   ├── composables/
│   │   ├── useProjects.js      # Lógica de projetos
│   │   ├── useProposals.js    # Lógica de propostas
│   │   ├── useMessages.js     # Lógica de mensagens
│   │   ├── usePayments.js     # Lógica de pagamentos
│   │   └── useReviews.js      # Lógica de avaliações
│   └── data/
│       └── mockData.js        # Dados de demonstração
└── tests/
    └── static-tests.js        # Testes estáticos das funcionalidades
```

## 🎯 Arquitetura Context-Mode

A aplicação utiliza o padrão **Context-Mode** para gerenciamento de estado global:

### ThemeContext
```javascript
// Gerencia o tema visual da aplicação
ThemeContext.init()      // Inicializa e carrega do localStorage
ThemeContext.getTheme()  // Retorna tema atual ('dark' | 'light')
ThemeContext.toggle()    // Alterna entre temas
ThemeContext.setTheme()  // Define tema específico
```

### UserContext
```javascript
// Gerencia estado de autenticação
UserContext.init()           // Inicializa usuário demo
UserContext.getUser()        // Retorna usuário atual
UserContext.toggleUserRole() // Alterna entre freelancer/cliente
UserContext.logout()         // Realiza logout
```

### NotificationContext
```javascript
// Sistema de notificações toast
NotificationContext.success('Mensagem') // Notificação de sucesso
NotificationContext.error('Mensagem')   // Notificação de erro
NotificationContext.info('Mensagem')    // Notificação informativa
NotificationContext.warning('Mensagem')  // Notificação de aviso
```

## 🎯 Superpowers (Composables)

Os composables fornecem lógica de negócio reutilizável:

### useProjects
```javascript
const projectsData = useProjects()
projectsData.getAll()           // Lista todos os projetos
projectsData.getById(id)        // Busca projeto por ID
projectsData.getOpenProjects()   // Projetos disponíveis
projectsData.create(data)       // Cria novo projeto
projectsData.acceptProposal()   // Aceita proposta
```

### useProposals
```javascript
const proposalsData = useProposals()
proposalsData.getByFreelancer(id) // Propostas enviadas
proposalsData.getByClient(id)     // Propostas recebidas
proposalsData.submit(data)        // Envia proposta
proposalsData.accept(id)          // Aceita proposta
proposalsData.reject(id)          // Rejeita proposta
```

### useMessages
```javascript
const messagesData = useMessages()
messagesData.getAll()                  // Todas as conversas
messagesData.getUnreadCount()         // Contagem de não lidas
messagesData.sendMessage(chatId, msg) // Envia mensagem
messagesData.getOrCreateForProject()  // Obtém ou cria chat
```

### usePayments
```javascript
const paymentsData = usePayments()
paymentsData.getAll()             // Todos os pagamentos
paymentsData.getTotalReceived()   // Total recebido
paymentsData.getTotalPending()    // Total pendente
paymentsData.markAsPaid(id)       // Marca como pago
```

### useReviews
```javascript
const reviewsData = useReviews()
reviewsData.getByProject(id)        // Avaliações do projeto
reviewsData.getAverageRating(id)   // Média de rating
reviewsData.hasReviewed(proj, user) // Verifica se já avaliou
reviewsData.create(data)            // Cria avaliação
```

## 🚀 Como Usar

### 1. Abrir a Aplicação
```bash
# Abra o arquivo index.html em um navegador
# Ou utilize um servidor local:
npx serve .
```

### 2. Navegar entre Visualizações
- **Dashboard**: Visão geral com estatísticas e atividades recentes
- **Projetos**: Lista de todos os projetos com filtros
- **Propostas**: Gerenciamento de propostas enviadas/recebidas
- **Mensagens**: Sistema de chat entre usuários
- **Pagamentos**: Acompanhamento financeiro

### 3. Alternar Tema
Clique no botão de toggle (sol/lua) no canto superior direito para alternar entre tema escuro (padrão) e claro.

### 4. Voltar ao Portfólio
Clique em "Voltar ao Portfólio" no menu lateral para retornar à landing page principal.

### 5. Testar como Cliente ou Freelancer
No menu do usuário (canto superior direito), você pode alternar entre os perfis para testar diferentes funcionalidades.

## 📱 Responsividade

A aplicação é totalmente responsiva e se adapta aos seguintes tamanhos de tela:

- **Desktop** (> 992px): Layout completo com sidebar
- **Tablet** (768px - 992px): Sidebar colapsável
- **Mobile** (< 768px): Menu hamburger, cards empilhados

## 🎨 Temas

### Tema Escuro (Padrão)
- Background: `#0a0a0f`
- Cards: `#1e1e2a`
- Acento: `#6366f1` (Indigo)

### Tema Claro
- Background: `#f5f5f7`
- Cards: `#ffffff`
- Acento: `#6366f1` (Indigo)

## 🔧 Testes Estáticos

O projeto inclui testes estáticos que verificam cada funcionalidade. Para executar:

1. Abra o arquivo `tests/static-tests.js` no navegador
2. Ou inclua como script na página para execução automática

### Cobertura dos Testes
- ✅ Renderização da aplicação
- ✅ Navegação entre views
- ✅ Sistema de temas
- ✅ CRUD de projetos
- ✅ Sistema de propostas
- ✅ Chat e mensagens
- ✅ Pagamentos
- ✅ Avaliações
- ✅ Modais e formulários
- ✅ Responsividade

## 🧪 Passo a Passo para Testar o App

Siga este guia completo para testar todas as funcionalidades da plataforma:

### 📌 Pré-requisitos
- Navegador moderno (Chrome, Firefox, Edge ou Safari)
- Acesso ao arquivo `index.html`

---

### 1️⃣ Abrindo a Aplicação

1. Navegue até a pasta do projeto
2. Abra o arquivo `index.html` no navegador
3. Você verá a **Dashboard** com o tema escuro por padrão

---

### 2️⃣ Testando o Sistema de Temas

1. Observe o botão no canto superior direito (ícone de sol/lua)
2. **Clique** no botão para alternar para o **tema claro**
3. A interface deve mudar instantaneamente para cores claras
4. **Clique novamente** para voltar ao **tema escuro**
5. O tema preference é **salvo no navegador** (localStorage)

---

### 3️⃣ Navegando entre as Seções

No menu lateral (desktop) ou através do ícone hamburger (mobile):

**Dashboard:**
- Visualize as estatísticas (projetos ativos, propostas pendentes, ganhos, rating)
- Veja os projetos recentes
- Veja as mensagens recentes
- Veja os pagamentos recentes
- Veja as avaliações recentes

**Projetos:**
- Observe a lista de projetos disponíveis
- Use a **barra de busca** para filtrar por título/descrição
- Use o **dropdown de status** para filtrar (Aberto, Em Progresso, Concluído)
- **Clique em um projeto** para ver os detalhes

**Propostas:**
- Observe a **tab "Enviadas"** (se freelancer) ou **"Recebidas"** (se cliente)
- Visualize as propostas com status (Pendente, Aceita, Rejeitada)
- Use os botões de ação para **Aceitar** ou **Rejeitar** propostas

**Mensagens:**
- Observe a lista de conversas
- **Clique em uma conversa** para abri-la
- Digite uma mensagem no campo de texto
- Pressione **Enter** ou clique no botão de envio
- A mensagem aparece no chat instantaneamente

**Pagamentos:**
- Visualize a tabela com todos os pagamentos
- Observe colunas: Projeto, Usuário, Valor, Data, Status
- Se cliente, clique no ícone de **check** para marcar como pago

---

### 4️⃣ Testando como Freelancer

1. Clique no **menu do usuário** (canto superior direito)
2. Observe que você está logado como **Rafael Oliveira** (Freelancer)
3. Vá para **Projetos** e veja apenas projetos **abertos**
4. **Clique em um projeto** para ver detalhes
5. Clique em **"Enviar Proposta"**
6. Preencha:
   - **Preço:** ex: 5000
   - **Prazo:** ex: 15 dias
   - **Mensagem:** ex: "Posso entregar com qualidade!"
7. Clique em **"Enviar Proposta"**
8. Veja a notificação de sucesso
9. Vá para **Propostas > Enviadas** e veja sua proposta

---

### 5️⃣ Testando como Cliente

1. Clique no **menu do usuário**
2. Observe a opção para alternar perfil
3. **Alterne para Cliente** (Marina Santos)
4. Vá para **Projetos** e veja seus próprios projetos
5. Clique em um projeto com propostas pendentes
6. Veja as **propostas recebidas** na sidebar
7. Clique em **"Aceitar"** em uma proposta
8. Veja o status do projeto mudar para **"Em Progresso"**

---

### 6️⃣ Criando um Novo Projeto (Cliente)

1. Certifique-se de estar como **Cliente**
2. Clique no botão **"Novo Projeto"** no Dashboard
3. Preencha o formulário:
   - **Título:** "Desenvolvimento de App Mobile"
   - **Categoria:** "Desenvolvimento Web"
   - **Descrição:** "Preciso de um app mobile para delivery"
   - **Orçamento:** "8000"
   - **Prazo:** "30 dias"
4. Clique em **"Criar Projeto"**
5. Veja a notificação de sucesso
6. O projeto aparece na lista com status **"Aberto"**

---

### 7️⃣ Enviando uma Avaliação

1. Navegue até um projeto **concluído**
2. Se ainda não avaliou, clique em **"Avaliar Projeto"**
3. No modal:
   - Clique nas **estrelas** para dar uma nota (1-5)
   - Escreva um **comentário**
4. Clique em **"Enviar Avaliação"**
5. Veja a avaliação aparecer na lista de avaliações do projeto

---

### 8️⃣ Testando o Chat

1. Vá para **Mensagens**
2. Selecione uma conversa existente
3. Digite uma mensagem de teste
4. Pressione Enter ou clique em enviar
5. A mensagem aparece imediatamente
6. Observe que o chat rola automaticamente para o final

---

### 9️⃣ Testando a Responsividade

1. **Redimensione a janela** do navegador para mobile (< 768px)
2. Observe que:
   - A sidebar é ocultada
   - O menu hamburger aparece
   - Os cards se empilham verticalmente
   - A tabela de pagamentos fica com scroll horizontal
3. Clique no **menu hamburger** para abrir a sidebar mobile
4. Navegue usando a sidebar mobile
5. Feche a sidebar clicando fora ou no X

---

### 🔟 Executando os Testes Automatizados

1. Abra o arquivo `tests/static-tests.js` no navegador
2. Ou abra o DevTools (F12) e cole o conteúdo no console
3. Os testes executam automaticamente
4. Observe o resultado no console:
   - **VERDE** = Teste passou
   - **VERMELHO** = Teste falhou
5. Veja o resumo no final com porcentagem de sucesso

---

### ✅ Checklist de Funcionalidades Testadas

- [ ] Tema claro/escuro funciona
- [ ] Navegação entre todas as views funciona
- [ ] Dashboard mostra dados corretos
- [ ] Lista de projetos exibe todos os projetos
- [ ] Filtros de busca funcionam
- [ ] Detalhes de projeto abre corretamente
- [ ] Criação de projeto funciona
- [ ] Envio de proposta funciona
- [ ] Aceitar/rejeitar proposta funciona
- [ ] Chat envia mensagens
- [ ] Lista de mensagens atualiza
- [ ] Tabela de pagamentos exibe dados
- [ ] Marcar pagamento como pago funciona
- [ ] Sistema de avaliações funciona
- [ ] Sidebar mobile funciona
- [ ] Menu hamburger funciona
- [ ] Botão voltar ao portfólio funciona

---

### 🎯 Dicas de Teste

1. **Use o DevTools**: Abra o DevTools (F12) para verificar erros no console
2. **Teste localStorage**: Os dados persistem mesmo após recarregar a página
3. **Limpe dados**: Para resetar, limpe o localStorage do site
4. **Teste ambos perfis**: Alternate entre freelancer e cliente para ver todas funcionalidades

---

### 📊 Resultado Esperado

Ao seguir todos os passos acima, você deve conseguir:
- ✅ Usar todos os recursos da plataforma
- ✅ Entender o fluxo freelancer ↔ cliente
- ✅ Visualizar todas as funcionalidades
- ✅ Verificar que não há erros no console

## 📝 Dados de Demonstração

A aplicação vem com dados mockados realistas:

- **5 Usuários** (mix de freelancers e clientes)
- **5 Projetos** (em diferentes status)
- **4 Conversas** com mensagens
- **4 Pagamentos** (feitos e pendentes)
- **3 Avaliações**

## 🎯 Fluxo de Uso

### Para Freelancers
1. Browse projetos abertos
2. Envie propostas com preço e prazo
3. Aguarde aceitação
4. Comunique-se via chat
5. Receba pagamentos
6. Avalie clientes

### Para Clientes
1. Crie novos projetos
2. Receba propostas de freelancers
3. Analise e aceite a melhor proposta
4. Acompanhe o progresso
5. Efetue pagamentos
6. Avalie freelancers

## 📄 Licença

Este projeto é uma demonstração de portfólio desenvolvida para fins educacionais e de demonstração de habilidades.

---

**Desenvolvido como parte do portfólio de projetos Web**

*Recursos: Vue.js 3, Context-Mode Pattern, Superpowers Composables, Design Moderno*
