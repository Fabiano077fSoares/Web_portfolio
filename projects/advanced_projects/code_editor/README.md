# 💻 CodeFlow — Editor de Código Online

Editor de código online moderno com syntax highlighting, execução de código e compartilhamento via URL. Construído com **Vue.js 3** e **Ace Editor** via CDN.

---

## ✨ Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| **Syntax Highlighting** | Destaque de sintaxe para 7 linguagens via Ace Editor |
| **Execução JS/HTML/CSS** | Roda diretamente no browser, sem API externa |
| **Execução Python/C++/Java/TypeScript** | Execução remota via [Piston API](https://emkc.org) |
| **Terminal com cores** | Saída colorida por tipo (normal, erro, aviso, info) |
| **Prévia HTML/CSS** | Renderiza HTML e CSS em iframe ao vivo |
| **Compartilhamento** | Gera URL com o código codificado em base64 |
| **Download** | Baixa o código atual como arquivo com extensão correta |
| **Split-pane redimensionável** | Arraste o divisor para ajustar o espaço editor/terminal |
| **Autocomplete** | Sugestões de código em tempo real pelo Ace Editor |
| **Atalho Ctrl+Enter** | Executa o código sem precisar clicar no botão |
| **Tema claro/escuro** | Alterna entre os dois temas com persistência |
| **Configurações** | Ajuste tamanho de fonte, espaço do tab e quebra de linha |

---

## 🗂️ Estrutura de arquivos

```
code_editor/
├── index.html   # Ponto de entrada — carrega Vue, Ace Editor e modos/temas
├── app.js       # Toda a lógica (store, execução, componentes, app principal)
├── style.css    # Estilos completos (layout, terminal, split-pane, responsivo)
└── README.md    # Esta documentação
```

---

## 🌐 Linguagens suportadas

| Linguagem | Ícone | Execução | Conexão necessária |
|---|---|---|---|
| JavaScript | 🟨 | Browser (console capture) | ❌ Não |
| HTML | 🌐 | Browser (iframe preview) | ❌ Não |
| CSS | 🎨 | Browser (iframe com wrapper) | ❌ Não |
| Python | 🐍 | Piston API | ✅ Sim |
| C++ | ⚙️ | Piston API | ✅ Sim |
| Java | ☕ | Piston API | ✅ Sim |
| TypeScript | 🔷 | Piston API | ✅ Sim |

---

## ▶️ Como usar

### Executar código
1. Selecione a linguagem na barra de abas superior
2. Escreva ou edite o código no painel da esquerda
3. Clique em **▶ Executar** ou pressione **Ctrl+Enter**
4. Veja o resultado no painel da direita (Terminal ou Prévia)

### Compartilhar código
1. Clique no botão **🔗 Compartilhar**
2. O link é copiado automaticamente para a área de transferência
3. Qualquer pessoa que abrir o link verá o mesmo código carregado

### Download do código
- Clique em **📥** na navbar para baixar o código atual com a extensão correta (`.js`, `.py`, `.cpp`, etc.)

### Redimensionar painéis
- Arraste a barra divisória entre o editor e o terminal para ajustar o espaço

### Configurações
- Clique em **⚙️** para abrir o modal de configurações
- Ajuste: tamanho da fonte (10–24px), espaço do tab (2/4/8), quebra de linha, tema

---

## 🛠️ Tecnologias utilizadas

- **[Vue.js 3](https://vuejs.org/)** — Framework reativo (CDN, Options API)
- **[Ace Editor 1.23](https://ace.c9.io/)** — Editor de código com syntax highlighting e autocomplete
- **[Piston API](https://emkc.org/api/v2/piston)** — API gratuita de execução de código (sem autenticação)
- **CSS Custom Properties** — Sistema de tema dark/light
- **`ResizeObserver`** — Redimensionamento automático do Ace Editor
- **`localStorage`** — Persistência de preferências entre sessões
- **`btoa/atob` + base64** — Codificação do código para compartilhamento via URL

---

## 🏗️ Arquitetura

```
App (componente raiz)
├── AppToast           — notificações toast temporárias
├── EditorPanel        — wrapper reativo do Ace Editor
│     └── ace.edit()  — instância do Ace
├── SettingsModal      — modal de configurações
├── Navbar             — seletor de linguagem + botões
├── Output Panel       — terminal com cores / iframe de prévia
└── StatusBar          — linha, coluna, chars, linguagem
```

### Fluxo de execução

```
Usuário clica Executar
        ↓
  JavaScript? → new Function('console', codigo)(consoleFake) → captura logs
  HTML/CSS?   → srcdoc no <iframe> sandbox
  Outros?     → POST https://emkc.org/api/v2/piston/execute → stdout/stderr
        ↓
  Resultado exibido no Terminal com linhas coloridas por tipo
```

---

## ⚠️ Observações

- A execução de **JavaScript** usa `new Function()` — evite código malicioso ou loops infinitos
- **Python, C++, Java e TypeScript** requerem conexão com a internet (Piston API)
- A Piston API é gratuita e sem chave de API, mas pode ter limites de uso em horários de pico
- O compartilhamento via URL tem limite prático de ~2000 caracteres de código (limite de URL)
