# Plano do Projeto: App de Streaming de Vídeo

## Visão Geral
- **Nome:** VideoFlix - Plataforma de Streaming de Vídeo
- **Tipo:** Aplicação Web full-stack (Frontend + Backend)
- **Funcionalidade Principal:** Plataforma tipo Netflix com upload, streaming e sistema de recomendações
- **Usuários Alvo:** Público geral que deseja assistir e gerenciar vídeos

## Funcionalidades Principais

### 1. Interface do Usuário
- Landing page com bannerhero e carrossel de conteúdos em destaque
- Navegação por categorias (Ação, Comédia, Drama, Suspense, Animação)
- Página de detalhes do vídeo com trailer e informações
- Player de vídeo customizado com controles completos
- Sistema de busca com filtros

### 2. Funcionalidades de Streaming
- Reprodução de vídeo com qualidade adaptativa (simulada)
- Controles: play/pause, volume, barra de progresso, fullscreen
- Continuar de onde parou (progresso salvo no localStorage)
- Lista de favoritos e Continue Assistindo

### 3. Sistema de Recomendações
- Sugestões baseadas em categorias populares
- "Continue Assistindo" com progresso
- "Em Alta" com visualizações
- "Novidades" por data de adição

### 4. Upload de Vídeo (Simulado)
- Formulário de upload com preview de thumbnail
- Categorização e metadata
- Simulação de progresso de upload

### 5. Tema Escuro/Claro
- Toggle para alternar entre temas
- Preferência salva no localStorage
- Padrão: tema escuro

### 6. Navegação
- Botão "Voltar ao Portfolio" conectado à landing page principal

## Estrutura de Arquivos
```
video_streaming/
├── index.html
├── styles.css
├── script.js
├── assets/
│   └── (logos, ícones)
└── README.md
```

## Design System

### Cores - Tema Escuro (Padrão)
- Background Principal: #0d0d0d
- Background Secundário: #1a1a1a
- Background Cards: #252525
- Primary (Accent): #e50914 (vermelho Netflix-like)
- Secondary: #b20710
- Texto Principal: #ffffff
- Texto Secundário: #b3b3b3

### Cores - Tema Claro
- Background Principal: #f5f5f5
- Background Secundário: #ffffff
- Background Cards: #ffffff
- Primary: #e50914
- Texto Principal: #1a1a1a
- Texto Secundário: #666666

### Tipografia
- Font Family: 'Poppins', sans-serif (Google Fonts)
- Headings: 600-700 weight
- Body: 400 weight

### Layout
- Container Max Width: 1400px
- Grid de Cards: auto-fill, minmax(250px, 1fr)
- Spacing: 8px base (multiplos de 8)
- Border Radius: 8px (cards), 4px (buttons)

## Componentes

1. **Header/Navbar**
   - Logo
   - Links de navegação
   - Barra de busca
   - Botões de tema e voltar

2. **Hero Banner**
   - Imagem de destaque
   - Título e descrição
   - Botões de ação (Assistir, + Info)

3. **Carrossel de Vídeos**
   - Título da categoria
   - Scroll horizontal de cards
   - Setas de navegação

4. **Card de Vídeo**
   - Thumbnail
   - Título
   - Ano e duração
   - Hover com preview

5. **Player de Vídeo**
   - Video element
   - Controles customizados
   - Barra de progresso
   - Menu de qualidade

6. **Modal de Detalhes**
   - Trailer/thumbnail grande
   - Sinopse
   - Elenco
   - Botões de ação

## Tecnologias
- HTML5 Semântico
- CSS3 (Grid, Flexbox, Variables, Animations)
- Vanilla JavaScript (ES6+)
- Font Awesome (ícones)
- Google Fonts (tipografia)
- localStorage (persistência)

## Status: Desenvolvimento Iniciado