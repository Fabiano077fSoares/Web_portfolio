# 📝 Lista de Tarefas

Uma aplicação de lista de tarefas moderna com histórico diário, calendário integrado e armazenamento local.

![To-Do List Preview](preview.png)

## ✨ Funcionalidades

### Gerenciamento de Tarefas
- ✅ **Criar** tarefas com prioridade (Baixa, Média, Alta)
- ✏️ **Editar** texto e prioridade das tarefas
- 🗑️ **Excluir** tarefas individuais
- ☑️ **Marcar** como concluída/pendente
- 🧹 **Limpar** todas as tarefas concluídas
- ✓ **Concluir** todas de uma vez

### Histórico por Dia
- 📅 **Calendário** integrado para navegação
- ⬅️➡️ **Navegação** entre dias
- 📊 **Estatísticas** do dia (total, concluídas, pendentes, taxa)
- 💾 **Armazenamento** persistente por data

### Interface
- 🌙 **Tema escuro** moderno
- 📱 **Design responsivo** (mobile, tablet, desktop)
- 🎨 **Cores** por prioridade
- ⚡ **Animações** suaves
- 🔔 **Notificações** toast

## 🚀 Como Usar

1. Abra o arquivo `index.html` no navegador
2. Digite uma tarefa no campo de texto
3. Escolha a prioridade (🟢 Baixa, 🟡 Média, 🔴 Alta)
4. Clique em "Adicionar" ou pressione Enter
5. Use o calendário para navegar entre dias

### Atalhos de Teclado

| Tecla | Ação |
|-------|------|
| `Enter` | Adicionar tarefa (quando no input) |
| `Ctrl + Enter` | Adicionar tarefa rapidamente |
| `Escape` | Fechar modais |

## 🎨 Design

- **Dark Mode** com gradientes em roxo/azul
- **Prioridades coloridas**: Verde (baixa), Amarelo (média), Vermelho (alta)
- **Calendário** com indicadores de dias com tarefas
- **Modais** animados para edição e exclusão
- **Sidebar** responsiva (colapsável em mobile)

## 🛠️ Tecnologias

- HTML5 semântico
- CSS3 (Grid, Flexbox, Animações)
- JavaScript ES6+ (Classes, LocalStorage)
- Google Fonts (Inter)

## 📁 Estrutura

```
lista_tarefas/
├── index.html    # Estrutura HTML
├── styles.css    # Estilos e animações
├── script.js     # Lógica da aplicação
└── README.md     # Este arquivo
```

## 💾 Armazenamento

As tarefas são salvas automaticamente no `localStorage` do navegador, organizadas por data. Isso permite:
- Persistência entre sessões
- Acesso offline
- Histórico completo de tarefas

## 🔧 Melhorias Futuras

- [ ] Subtarefas (checklist dentro de tarefas)
- [ ] Etiquetas/categorias personalizadas
- [ ] Notificações/lembretes
- [ ] Exportar/importar dados
- [ ] Arrastar e soltar para reordenar
- [ ] Modo claro

---

**Projeto do Portfólio** • [Voltar ao Portfólio](../landing_page/index.html)
