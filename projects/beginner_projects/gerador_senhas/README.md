# 🔐 Gerador de Senhas

Uma ferramenta robusta e segura para criação de senhas fortes, desenvolvida com foco em segurança criptográfica e experiência do usuário (UX).

![Password Generator Preview](preview.png)

## ✨ Funcionalidades

### Geração Segura
- 🛡️ **Crypto API**: Utiliza `window.crypto.getRandomValues()` para garantir aleatoriedade de nível criptográfico.
- 📏 **Comprimento Personalizável**: Senhas de 4 até 64 caracteres.
- 🔠 **Tipos de Caracteres**: 
    - Maiúsculas (A-Z)
    - Minúsculas (a-z)
    - Números (0-9)
    - Símbolos (!@#$%...)
- 🚫 **Excluir Ambíguos**: Opção para remover caracteres confusos como `l`, `1`, `I`, `O`, `0`.

### Segurança e Feedback
- 📊 **Indicador de Força**: Avaliação em tempo real (Fraca, Média, Forte, Muito Forte) baseada em entropia e variedade.
- 📋 **Cópia Rápida**: Botão de cópia com feedback visual ("Copiado!").
- ⏱️ **Histórico**: Armazena as últimas 5 senhas geradas localmente para consulta rápida.

### Interface
- 🌙 **Tema Dark Moderno**: Design elegante com gradientes e efeitos de "glow".
- ⚡ **Micro-animações**: Transições suaves e animações de entrada para novas senhas.
- 📱 **Totalmente Responsivo**: Layout otimizado para desktop, tablets e smartphones.

## 🚀 Como Usar

1. Abra o arquivo `index.html` no seu navegador.
2. Defina o **comprimento** desejado usando o slider.
3. Marque ou desmarque os **tipos de caracteres** que deseja incluir.
4. Clique em **"Gerar Senha Segura"** (ou use os atalhos abaixo).
5. Clique no ícone de **cópia** ao lado da senha para utilizá-la.

### ⌨️ Atalhos de Teclado

| Comando | Ação |
|---------|------|
| `Espaço` / `Enter` | Gerar uma nova senha |
| `Ctrl + C` / `Cmd + C` | Copiar a senha atual |

## 🛠️ Tecnologias

- **HTML5**: Estrutura semântica.
- **CSS3**: Variáveis (Custom Properties), Flexbox, Grid e keyframe animations.
- **JavaScript ES6+**: Arquitetura baseada em classes, Criptografia nativa e LocalStorage.
- **Google Fonts**: Inter (UI) e JetBrains Mono (Senhas).

## 📁 Estrutura de Arquivos

```
gerador_senhas/
├── index.html    # Estrutura e interface
├── styles.css    # Design responsivo e animações
├── script.js     # Lógica de geração e persistência
└── README.md     # Esta documentação
```

---

**Projeto do Portfólio** • [Voltar ao Portfólio](../landing_page/index.html)
