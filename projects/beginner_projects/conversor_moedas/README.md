# 💰 Conversor de Moedas

Uma aplicação moderna e eficiente para conversão de moedas em tempo real, integrada à API Frankfurter.

![Currency Converter Preview](preview.png)

## ✨ Funcionalidades

### Conversão Inteligente
- 📈 **Taxas em Tempo Real**: Integração direta com a [Frankfurter API](https://www.frankfurter.app) para obter cotações precisas.
- ⚡ **Conversão Instantânea**: Os valores são calculados automaticamente conforme o usuário digita (com debounce para otimização de performance).
- 🔄 **Inversão Rápida**: Botão dedicado para inverter as moedas de origem e destino instantaneamente.
- 🌍 **Suporte Global**: Suporte a dezenas de moedas internacionais, incluindo BRL, USD, EUR, JPY, etc.

### UX/UI Premium
- 🌑 **Glassmorphism Design**: Interface moderna com efeitos de transparência e desfoque.
- 📱 **Responsividade Total**: Layout adaptável para dispositivos móveis, tablets e desktop.
- 🛠️ **Persistência Local**: Salva automaticamente suas últimas moedas selecionadas usando `localStorage`.
- ⏳ **Feedback de Carregamento**: Indicadores visuais claros durante a busca de dados na API.

## 🚀 Como Usar

1. Digite o **valor** que deseja converter no campo de entrada.
2. Selecione a **moeda de origem** no primeiro seletor.
3. Selecione a **moeda de destino** no segundo seletor.
4. O resultado aparecerá instantaneamente com a taxa de câmbio detalhada.
5. Use o botão 🔄 no meio para inverter as moedas rapidamente.

## 🛠️ Tecnologias

- **HTML5 Semântico**: Estrutura otimizada para acessibilidade e SEO.
- **CSS3 Moderno**: 
    - Flexbox e CSS Grid para o layout.
    - Custom Properties (Variáveis) para consistência visual.
    - `backdrop-filter` para o efeito de vidro.
- **JavaScript Moderno (ES6+)**:
    - Fetch API para chamadas assíncronas.
    - Programação orientada a objetos (Classes).
    - Manipulação dinâmica do DOM.

## 📁 Estrutura de Arquivos

```
conversor_moedas/
├── index.html    # Estrutura da aplicação
├── styles.css    # Estilização e responsividade
├── script.js     # Lógica de negócio e integração com API
└── README.md     # Esta documentação
```

---

**Projeto do Portfólio** • [Voltar ao Portfólio](../landing_page/index.html)
