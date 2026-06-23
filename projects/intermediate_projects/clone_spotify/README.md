# 🎵 SoundWave — Clone de Spotify

Um player de música inspirado no Spotify, construído com HTML, CSS e JavaScript puro. Possui playlists temáticas, busca por músicas, controles completos de reprodução e tema escuro/claro.

## ✨ Funcionalidades

- **Player completo** — Play/pause, próxima, anterior, barra de progresso interativa
- **Controle de volume** — Barra de volume com mute/unmute por clique
- **Aleatório e Repetir** — Shuffle (Fisher-Yates) e repetição (desligado/todas/uma)
- **5 Playlists temáticas** — Top Hits, Relaxar, Workout, Foco Total, Noite Chill
- **16 faixas demo** — Áudio real do SoundHelix para demonstração funcional
- **Busca** — Filtragem instantânea por título, artista ou álbum
- **Biblioteca** — Visualize playlists e músicas curtidas
- **Tema escuro/claro** — Alternância com persistência via `localStorage`
- **Curtidas** — Sistema de favoritar músicas com persistência
- **Atalhos de teclado** — Espaço (play/pause), setas (avançar/retroceder 5s)
- **Design responsivo** — Adapta-se a desktop, tablet e mobile
- **Link ao Portfólio** — Botão de retorno à página principal

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5 | Estrutura semântica e acessível |
| CSS3 | Layout CSS Grid, variáveis, transições, responsividade |
| JavaScript ES6+ | Lógica do player, DOM dinâmico, `localStorage` |
| HTML5 Audio API | Reprodução de faixas de áudio |
| Google Fonts (Inter) | Tipografia moderna |

## 🚀 Como Usar

1. Abra o arquivo `index.html` em um navegador moderno
2. Navegue pelas playlists na **sidebar esquerda**
3. Clique em uma playlist para ver suas faixas
4. Use os **controles no rodapé** para reproduzir, pausar, avançar e voltar
5. Use a seção **Buscar** para filtrar músicas por nome
6. Alterne o tema com o botão 🌙/☀️ no header
7. Curta músicas com o botão ❤️ no player

## 📁 Estrutura do Projeto

```
clone_spotify/
├── index.html    → Estrutura HTML do player
├── style.css     → Estilos com temas escuro/claro
├── script.js     → Lógica do player e catálogo
└── README.md     → Esta documentação
```

## 🎨 Design

- Inspirado na interface do Spotify
- Paleta com verde #1DB954 como cor de destaque
- Layout com sidebar + área principal + player fixo no rodapé
- Animação de equalizer na faixa em reprodução
- Cards com hover effects e botão play flutuante
