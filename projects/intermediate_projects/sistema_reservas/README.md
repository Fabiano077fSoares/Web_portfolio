# 📅 Sistema de Reservas - Portfólio Hub

Um componente de agendamento moderno e funcional, desenvolvido como parte do portfólio de projetos intermediários. Este sistema foca em uma experiência de usuário (UX) fluida, utilizando tecnologia puramente Web (Vanilla JS).

## ✨ Funcionalidades

- 📆 **Calendário Dinâmico**: Navegação entre meses e geração automática de dias.
- 🌓 **Temas Dark/Light**: Alternância entre modo escuro (padrão) e modo claro com persistência.
- 💾 **Persistência de Dados**: Agendamentos salvos no `localStorage` do navegador.
- 📱 **Design Responsivo Premium**: Adaptado para mobile, tablets e desktops com estética *glassmorphism*.
- 🛠️ **Gestão de Reservas**: Adição de novos agendamentos via modal e cancelamento direto na lista lateral.
- 🔙 **Integração**: Botão de retorno rápido para a Landing Page principal do portfólio.

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura semântica rigorosa.
- **CSS3 Moderno**: 
    - Custom Properties (Variáveis) para troca de temas.
    - Glassmorphism com `backdrop-filter`.
    - Flexbox e Grid para o layout do calendário.
- **Vanilla JavaScript**:
    - Lógica de manipulação de datas Nativa (Date API).
    - Manipulação de DOM performática.
    - Armazenamento Local (LocalStorage API).

## 📂 Como Utilizar

1. Abra o arquivo `index.html` em qualquer navegador moderno.
2. Navegue pelos meses usando as setas do calendário.
3. Selecione um dia disponível (os dias com agendamento possuem uma marcação verde).
4. Clique em **"Agendar Agora"** para abrir o formulário.
5. Preencha os dados e confirme. Sua reserva aparecerá na lista lateral imediatamente.
6. Use o botão no topo superior direito para trocar o tema conforme sua preferência.

## 🎨 Design System

O projeto utiliza um sistema de cores focado em legibilidade e contraste.
- **Modo Escuro**: Cores profundas (#05070a) com orbes de gradiente azulados.
- **Modo Claro**: Tons de cinza ardósia (#f1f5f9) para um visual limpo e profissional.

---
**Desenvolvido com foco em Clean Code e Experiência do Usuário.**
