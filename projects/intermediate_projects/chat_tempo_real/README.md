# 💬 ChatFlow — Chat em Tempo Real

O **ChatFlow** é um sistema de chat em tempo real que funciona diretamente no navegador, sem necessidade de servidor. Utilizando a **BroadcastChannel API**, as mensagens são sincronizadas instantaneamente entre abas abertas do navegador, demonstrando o conceito de comunicação em tempo real similar a WebSockets.

## ✨ Funcionalidades

- **Chat em Tempo Real**: Mensagens aparecem instantaneamente em todas as abas abertas.
- **Sistema de Salas**: Quatro salas temáticas — Geral, Tecnologia, Jogos e Aleatório.
- **Indicador de Digitação**: Mostra quando outro usuário está digitando.
- **Presença Online**: Lista de usuários conectados com indicador de status em tempo real.
- **Avatares Personalizáveis**: Escolha entre 8 emojis como avatar na tela de login.
- **Badges de Notificação**: Contagem de mensagens não lidas por sala.
- **Modo Claro/Escuro**: Alternância de tema com persistência da escolha.
- **Persistência Local**: Histórico de mensagens salvo via `localStorage`.
- **Responsivo**: Interface adaptável para desktop e dispositivos móveis.

## 🛠️ Tecnologias

- **HTML5 & CSS3**: Interface moderna com efeitos de *glassmorphism*, gradientes e animações.
- **JavaScript (ES6+)**: Lógica completa de chat, presença e sincronização.
- **BroadcastChannel API**: Comunicação em tempo real entre abas do navegador.
- **localStorage**: Persistência de mensagens, sessão e preferências.
- **Google Fonts (Outfit)**: Tipografia otimizada para leitura.

## 🚀 Como Utilizar

1. **Abra o arquivo** `index.html` no seu navegador.
2. **Escolha um avatar** e digite seu nome de usuário.
3. **Clique em "Entrar no Chat"** para acessar a sala Geral.
4. **Abra outra aba** do mesmo arquivo e entre com um nome diferente.
5. **Envie mensagens** em uma aba e veja aparecer em tempo real na outra!
6. **Troque de sala** clicando nas opções da barra lateral.

> 💡 **Dica**: Abra 3 ou mais abas para simular uma conversa em grupo!

## 📐 Arquitetura

O sistema funciona com três camadas principais:

| Camada | Tecnologia | Função |
|--------|-----------|--------|
| **Comunicação** | BroadcastChannel API | Sincroniza mensagens entre abas em tempo real |
| **Persistência** | localStorage | Salva histórico de mensagens e preferências |
| **Interface** | HTML/CSS/JS | Renderiza a UI responsiva com glassmorphism |

## 📁 Estrutura do Projeto

```
chat_tempo_real/
├── index.html   → Estrutura da interface (login, sidebar, chat)
├── style.css    → Estilização completa com temas claro/escuro
├── script.js    → Lógica do chat, presença e comunicação
└── README.md    → Documentação do projeto
```

---
*Desenvolvido com foco em experiência do usuário e comunicação em tempo real.*
