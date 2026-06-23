# 💹 CryptoArb — Bot de Arbitragem Automatizado

Aplicação full-stack de monitoramento de preços de criptomoedas em tempo real com **bot de arbitragem automatizado**, detecção de oportunidades entre exchanges, e trading simulado (demo) ou real via CCXT.

---

## 🚀 Funcionalidades

### 📊 Preços em Tempo Real
- WebSocket com **Binance** e **CoinCap** para dados instantâneos.
- Cards de preço com animações visuais de alta/baixa.
- **8 criptomoedas** suportadas: BTC, ETH, BNB, SOL, XRP, ADA, DOGE, DOT.
- Atualização configurável: **5s, 10s, 15s ou 20s**.

### 🏦 Comparação Multi-Exchange
- Dados de **15+ exchanges** via CoinGecko API (proxy server-side).
- Tabela comparativa com preço, volume, e spread vs. menor preço.
- Indicação visual do **melhor preço** (🏆) e **pior preço**.

### ⚡ Detecção de Arbitragem
- Monitoramento contínuo de spreads entre exchanges.
- **Alertas automáticos** quando spreads excedem o limite configurado.
- Notificações visuais (toast) com detalhes da oportunidade.

### 🤖 Bot de Arbitragem Automatizado
- **Modo Demo**: Operações simuladas com saldo virtual e taxa configurável.
- **Modo Real**: Execução via CCXT em exchanges reais (Binance, Bitget, MEXC, Kraken, etc.).
- **[NOVO] Rebalanceamento Inteligente**: Monitoramento 24/7 de saldos e alertas semi-automáticos sugerindo transferências ideais, além de priorização de rotas para prolongar o inventário.
- Toggle ON/OFF para ligar e desligar em tempo real.
- Configurações ajustáveis:
  - Valor por operação (USD)
  - Lucro mínimo (%) para executar
  - Taxa demo simulada (%)
- Dashboard de lucro com estatísticas em tempo real.
- Histórico completo de operações com destaque de lucro/prejuízo.
- **Sem limite de operações** — o bot executa sempre que identificar lucro.

### 💼 Trading Manual
- Interface de **compra e venda** com preview de ordem.
- **Portfólio** com acompanhamento de posições e P&L.
- **Histórico de transações** completo.

### 🎨 Design & UX
- **Tema Escuro** (padrão) e **Tema Claro** com alternância instantânea.
- Design **Glassmorphism** premium com micro-animações.
- **100% Responsivo** — desktop, tablet e mobile.
- Tipografia moderna com **Inter**, **Outfit** e **JetBrains Mono**.

---

## 🛠️ Tecnologias

### Frontend
| Tecnologia | Uso |
|---|---|
| **HTML5** | Estrutura semântica |
| **CSS3** | Custom Properties, Grid, Flexbox, Glassmorphism |
| **JavaScript ES6+** | WebSocket, async/await, REST API client |

### Backend (Node.js)
| Tecnologia | Uso |
|---|---|
| **Express** | Servidor HTTP + REST API |
| **WebSocket (ws)** | Relay de dados em tempo real |
| **CCXT** | API unificada para 8+ exchanges |
| **better-sqlite3** | Banco de dados local (trades, config, histórico) |
| **dotenv** | Variáveis de ambiente (chaves API) |
| **helmet + cors** | Segurança HTTP |

---

## 📦 Estrutura de Arquivos

```
crypto_tracker/
├── index.html          → Frontend principal
├── style.css           → Design system + temas dark/light
├── script.js           → Lógica frontend + conexão com backend
├── README.md           → Esta documentação
└── server/
    ├── package.json    → Dependências Node.js
    ├── index.js        → Servidor Express + WebSocket + CoinGecko proxy
    ├── database.js     → SQLite: trades, operações, config, saldo demo
    ├── feeCalculator.js → Taxas reais de 20+ exchanges + cálculo de lucro
    ├── exchangeConnector.js → CCXT: API unificada para exchanges
    ├── arbBot.js       → Motor do bot de arbitragem
    ├── .env            → Chaves API (gitignored)
    ├── .env.example    → Template de configuração
    └── .gitignore      → Ignora node_modules, .env, .db
```

---

## 🚀 Como Usar

### 1. Instalar dependências

```bash
cd server
npm install
```

### 2. Configurar (opcional — para trading real)

Edite o arquivo `server/.env` com suas chaves de API:

```env
BINANCE_API_KEY=sua_chave_aqui
BINANCE_API_SECRET=seu_secret_aqui
```

> ⚠️ **IMPORTANTE:** Crie chaves com permissão **Spot Trading ONLY** (sem saque/withdraw).

### 3. Iniciar o servidor

```bash
cd server
npm start
```

O servidor iniciará em **http://localhost:3000**.

### 4. Usar o aplicativo

1. Abra **http://localhost:3000** no navegador.
2. Os preços carregam automaticamente via WebSocket.
3. Na seção **🤖 Bot de Arbitragem**:
   - Configure o **modo** (Demo ou Real).
   - Ajuste o **valor por operação** e o **lucro mínimo**.
   - Ative o toggle **ON/OFF** para iniciar.
4. O bot detecta oportunidades e executa trades automaticamente.
5. Acompanhe lucros no **Dashboard** e no **Histórico de Operações**.

---

## 🏦 Configuração de Exchanges e Trading Real

Para habilitar o **Modo Real** e permitir que o robô execute operações com saldo verdadeiro, siga as diretrizes abaixo:

### 1. Suporte a Múltiplas Contas
- O robô suporta **uma conta por corretora** simultaneamente (ex: 1 conta Binance, 1 conta Bybit, 1 conta Kraken).
- O motor HFT cruza automaticamente as informações de todas as contas conectadas. Se você tiver Binance e Bybit configuradas, o robô monitorará o spread entre elas e executará a compra em uma e venda na outra instantaneamente.

### 2. Persistência e Gravação de Chaves
- **Chaves API NÃO são gravadas no Banco de Dados** por motivos de segurança. Elas são carregadas em memória apenas durante o tempo de execução do servidor.
- Para que o robô tenha acesso automático às contas sempre que for iniciado, você deve inserir as chaves no arquivo `server/.env`.
- As chaves inseridas manualmente via Dashboard (botão "Conectar") são mantidas apenas na sessão atual do navegador para uso no painel de trading manual.

### 3. Passo a Passo para Ativar o Bot Real
1. **Prepare o Saldo:** Certifique-se de ter saldo em **USDT** (para compra) e na **Criptomoeda alvo** (para venda/hedge) nas corretoras que deseja utilizar. O robô HFT é "Market Neutral" e requer inventário em ambos os lados para execução paralela.
2. **Gere as Chaves:** Na sua corretora, crie uma API Key com permissões de **"Spot Trading"**. 
   - ⚠️ **NUNCA** ative a permissão de "Saque" (Withdraw).
3. **Configure o Servidor:** Abra o arquivo `server/.env` e preencha conforme o exemplo:
   ```env
   BINANCE_API_KEY=sua_chave
   BINANCE_API_SECRET=seu_secret
   BYBIT_API_KEY=sua_chave
   BYBIT_API_SECRET=seu_secret
   ```
4. **Reinicie o Servidor:** Pare o servidor Node.js (`Ctrl+C`) e inicie novamente (`npm start`) para carregar as novas chaves.
5. **Ative no Dashboard:** No navegador, mude o seletor para **"Modo Real"** e ligue o robô.

---

## 🔐 Segurança

- Chaves API são armazenadas no servidor (`.env`) e **nunca expostas ao frontend**.
- Comunicação frontend ↔ backend via **localhost** (rede local).
- Use sempre chaves com permissão **Spot Trading ONLY** (sem saque).
- O `.env` está no `.gitignore` — nunca será versionado.

---


