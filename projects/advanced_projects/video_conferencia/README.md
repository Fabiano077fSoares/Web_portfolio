# 📹 VideoFlow — Aplicativo de Videoconferência

> Chamadas de vídeo peer-to-peer direto no navegador usando WebRTC e BroadcastChannel API, sem necessidade de servidor.

---

## 🗂️ Sobre o Projeto

O **VideoFlow** é um sistema de videochamadas em tempo real construído com tecnologias nativas do navegador. Utiliza **WebRTC** para comunicação direta de áudio e vídeo entre participantes, e a **BroadcastChannel API** para sinalização (troca de metadados de conexão) entre abas do mesmo navegador.

Funciona completamente offline e sem qualquer backend, demonstrando o poder das APIs modernas do browser.

---

## ✨ Funcionalidades

### Lobby (Tela Inicial)
- Prévia ao vivo da câmera antes de entrar na sala
- Controles de microfone e câmera já no lobby
- Criar sala com código gerado automaticamente (ex: `aurora-347`)
- Entrar em sala existente digitando o código
- Indicador visual de permissão de câmera/microfone
- Gerador de código aleatório com um clique

### Videochamada
- **Vídeo bidirecional** em tempo real via WebRTC
- **PiP (Picture in Picture)**: vídeo local arrastável pelo canvas
- **Microfone**: ligar/desligar com atalho de teclado `M`
- **Câmera**: ligar/desligar com atalho `C`
- **Compartilhamento de tela**: compartilhar aba, janela ou monitor inteiro com atalho `S`
- **Timer**: contador de duração da chamada em tempo real
- **Indicador de conexão**: badge com status (aguardando / conectando / conectado)
- **Nome do participante**: exibido como overlay sobre o vídeo remoto

### Chat
- Chat de texto em tempo real durante a chamada
- Histórico de mensagens com horário
- Badge de mensagens não lidas
- Notificação toast quando mensagem chega com chat fechado
- Mensagens de sistema (ex: "Participante entrou")
- Atalho de teclado `T` para abrir/fechar

### Tela de Encerramento
- Resumo com duração total da chamada
- Botão para entrar novamente na mesma sala
- Botão para voltar ao lobby

### UX / UI
- Tema **escuro** (padrão) e **claro** com alternância persistida
- Botão "Portfólio" para retornar à landing page
- Atalhos de teclado para todos os controles principais
- Design responsivo (desktop, tablet, mobile)
- Acessibilidade: atributos `aria-*`, labels, focus management

---

## 🛠️ Tecnologias

| Tecnologia | Finalidade |
|---|---|
| **WebRTC** (`RTCPeerConnection`) | Fluxo de vídeo/áudio peer-to-peer |
| **BroadcastChannel API** | Sinalização (oferta, resposta, ICE) entre abas |
| **getUserMedia** | Captura de câmera e microfone |
| **getDisplayMedia** | Compartilhamento de tela |
| **MediaStream** | Gestão das trilhas de áudio e vídeo |
| HTML5 + CSS3 | Interface e layout |
| JavaScript ES6+ | Lógica da aplicação |
| localStorage | Persistência de tema |

---

## 🗂️ Estrutura de Arquivos

```
video_conferencia/
├── index.html   # Estrutura HTML (3 telas: lobby, chamada, encerramento)
├── style.css    # Estilos completos com sistema de temas
├── script.js    # Lógica WebRTC, sinalização e UI
└── README.md    # Esta documentação
```

---

## 🚀 Como Usar

> **Não requer instalação ou servidor.** Basta abrir o `index.html` no navegador.

### Passo a Passo

1. **Abra `index.html`** em uma aba do navegador
2. **Permita** o acesso à câmera e microfone quando solicitado
3. **Digite seu nome** e note o código gerado automaticamente (ou crie um próprio)
4. Clique em **"Entrar na Sala"**
5. **Abra outra aba** com o mesmo arquivo `index.html`
6. **Use o mesmo código de sala** e clique em "Entrar na Sala"
7. A conexão WebRTC será estabelecida automaticamente entre as duas abas

### Por que só funciona entre abas do mesmo navegador?

A **BroadcastChannel API** é uma tecnologia de comunicação que opera apenas dentro da mesma origem (mesmo navegador, mesmo computador). Para chamadas entre dispositivos diferentes seria necessário um servidor de sinalização WebSocket — o que está além do escopo deste projeto de demonstração.

---

## ⌨️ Atalhos de Teclado

| Tecla | Ação |
|---|---|
| `M` | Ligar / desligar microfone |
| `C` | Ligar / desligar câmera |
| `S` | Iniciar / parar compartilhamento de tela |
| `T` | Abrir / fechar chat |
| `Esc` | Fechar chat (se aberto) ou encerrar chamada |

---

## 🔒 Privacidade e Segurança

- **Nenhum dado é enviado para servidores externos**
- O vídeo e áudio trafegam diretamente entre as abas via WebRTC (P2P)
- Nenhuma gravação é feita
- Chaves de API: não há — o projeto usa apenas APIs nativas do browser
- Servidores STUN: usados apenas para descoberta de endereço IP (Google STUN, gratuito e sem autenticação)

---

## 📦 Dados Persistidos

| Chave localStorage | Conteúdo |
|---|---|
| `videoflow_tema` | Preferência de tema (`dark` ou `light`) |

---

## 🧩 Fluxo de Sinalização WebRTC

```
Aba A (inicia)          BroadcastChannel           Aba B (responde)
──────────────────────────────────────────────────────────────────
    |── "ola" (joinTime: 1000) ──────────────────────>|
    |<── "ola-resposta" (joinTime: 2000) ─────────────|
    |                                                   |
    | A.joinTime < B.joinTime → A é o iniciador         |
    |                                                   |
    |── createOffer() → setLocalDescription()          |
    |── "oferta" (SDP) ──────────────────────────────>|
    |                    setRemoteDescription(oferta)   |
    |                    createAnswer()                 |
    |                    setLocalDescription(resposta)  |
    |<── "resposta" (SDP) ─────────────────────────────|
    | setRemoteDescription(resposta)                    |
    |                                                   |
    |── "ice" (candidato) ──────────────────────────> |
    |<── "ice" (candidato) ────────────────────────────|
    |                    (múltiplos candidatos)         |
    |                                                   |
    |══════════ CONEXÃO P2P ESTABELECIDA ══════════════|
    |                                                   |
    |◄══ stream de vídeo/áudio (direto, sem canal) ═══►|
```
