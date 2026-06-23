# ⏰ Time Tools

Uma suíte utilitária moderna que combina Relógio Digital, Cronômetro de precisão e Timer regressivo em uma interface única e elegante.

![Time Tools Preview](preview.png)

## ✨ Funcionalidades

### 🕒 Relógio Digital
- **Tempo Real**: Atualização segundo a segundo com precisão do sistema.
- **Data Completa**: Exibição da data atual formatada localmente (Dia da semana, dia, mês e ano).
- **Estética Digital**: Tipografia clara e de alto contraste com efeito de brilho suave.

### ⏱️ Cronômetro
- **Alta Precisão**: Medição em centésimos de segundo.
- **Sistema de Voltas (Laps)**: Registre tempos parciais sem interromper a contagem principal.
- **Controle Total**: Botões intuitivos para Iniciar, Pausar, Resetar e Marcar Voltas.

### ⏳ Timer (Temporizador)
- **Configuração Simples**: Seleção fácil de horas, minutos e segundos.
- **Feedback Visual**: Interface regressiva dinâmica.
- **Alerta de Finalização**: Pulsação visual e alerta sonoro ao chegar em zero.

## 🚀 Como Usar

1. **Relógio**: Já está ativo por padrão ao abrir a aplicação.
2. **Cronômetro**: 
   - Clique em ▷ para iniciar.
   - Use o ícone de volta (lap) para marcar tempos parciais.
   - Use o botão de reset para zerar tudo.
3. **Timer**:
   - Ajuste os valores de H, M e S nos campos indicados.
   - Clique em "Iniciar Timer".
   - O alarme soará quando o tempo acabar.

## 🛠️ Tecnologias

- **HTML5 Semântico**: Estrutura organizada e otimizada.
- **CSS3 Moderno**:
    - **Tab System**: Navegação fluida entre os modos da aplicação.
    - **Neon Glow**: Efeitos de sombra projetada para simular displays digitais.
    - **Responsividade**: Grid e Flexbox para ajuste em telas pequenas.
- **JavaScript (ES6+)**:
    - Gerenciamento de intervalos (`setInterval`) para cada ferramenta.
    - Manipulação dinâmica do DOM para atualização de contadores e listas de voltas.
    - Tratamento de áudio para notificações de alerta.

## 📁 Estrutura de Arquivos

```
relogio_cronometro/
├── index.html    # Layout e estrutura de abas
├── styles.css    # Estilização digital e moderna
├── script.js     # Lógica central (Relógio/Stopwatch/Timer)
└── README.md     # Documentação do projeto
```

---

**Projeto do Portfólio** • [Voltar ao Portfólio](../landing_page/index.html)
