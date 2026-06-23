/**
 * ============================================
 * CryptoArb — Rastreador de Preços Cripto
 * em Tempo Real com Detecção de Arbitragem
 * ============================================
 *
 * Fontes de dados:
 * 1. Binance WebSocket (tempo real)
 * 2. CoinCap WebSocket (tempo real)
 * 3. CoinGecko REST API (multi-exchange)
 *
 * ============================================
 */

// ============================================
// CONFIGURAÇÃO GLOBAL
// ============================================

/** URLs das APIs */
const API = {
    BINANCE_WS: 'wss://stream.binance.com:9443/ws/',
    COINCAP_WS: 'wss://ws.coincap.io/prices',
    COINGECKO_BASE: 'https://api.coingecko.com/api/v3'
};

/** Mapeamento de moedas: id -> metadados */
const COIN_MAP = {
    bitcoin: { symbol: 'BTC', name: 'Bitcoin', wsSymbol: 'btcusdt', icon: '₿', color: '#f7931a' },
    ethereum: { symbol: 'ETH', name: 'Ethereum', wsSymbol: 'ethusdt', icon: 'Ξ', color: '#627eea' },
    binancecoin: { symbol: 'BNB', name: 'BNB', wsSymbol: 'bnbusdt', icon: '◆', color: '#f3ba2f' },
    solana: { symbol: 'SOL', name: 'Solana', wsSymbol: 'solusdt', icon: '◎', color: '#9945ff' },
    ripple: { symbol: 'XRP', name: 'XRP', wsSymbol: 'xrpusdt', icon: '✕', color: '#00aae4' },
    cardano: { symbol: 'ADA', name: 'Cardano', wsSymbol: 'adausdt', icon: '◈', color: '#0033ad' },
    dogecoin: { symbol: 'DOGE', name: 'Dogecoin', wsSymbol: 'dogeusdt', icon: 'Ð', color: '#c2a633' },
    polkadot: { symbol: 'DOT', name: 'Polkadot', wsSymbol: 'dotusdt', icon: '●', color: '#e6007a' },
    pepe: { symbol: 'PEPE', name: 'Pepe', wsSymbol: 'pepeusdt', icon: '🐸', color: '#44a047' },
    dogwifcoin: { symbol: 'WIF', name: 'Dogwifhat', wsSymbol: 'wifusdt', icon: '🐕', color: '#ceb28a' },
    'injective-protocol': { symbol: 'INJ', name: 'Injective', wsSymbol: 'injusdt', icon: '🥷', color: '#00ccb4' },
    'render-token': { symbol: 'RENDER', name: 'Render', wsSymbol: 'renderusdt', icon: '🔴', color: '#d32f2f' },
    arbitrum: { symbol: 'ARB', name: 'Arbitrum', wsSymbol: 'arbusdt', icon: '🔵', color: '#2b3784' },
    optimism: { symbol: 'OP', name: 'Optimism', wsSymbol: 'opusdt', icon: '🔴', color: '#ff0420' },
    chainlink: { symbol: 'LINK', name: 'Chainlink', wsSymbol: 'linkusdt', icon: '🔗', color: '#2a5ada' },
    'hedera-hashgraph': { symbol: 'HBAR', name: 'Hedera', wsSymbol: 'hbarusdt', icon: 'Ⓗ', color: '#314251' },
    ethena: { symbol: 'ENA', name: 'Ethena', wsSymbol: 'enausdt', icon: '◬', color: '#161616' },
    thorchain: { symbol: 'RUNE', name: 'THORChain', wsSymbol: 'runeusdt', icon: '⚡', color: '#33ff99' },
    aptos: { symbol: 'APT', name: 'Aptos', wsSymbol: 'aptusdt', icon: '◬', color: '#f5f5f5' },
    sui: { symbol: 'SUI', name: 'Sui', wsSymbol: 'suiusdt', icon: '💧', color: '#4da2ff' },
    polygon: { symbol: 'POL', name: 'Polygon', wsSymbol: 'polusdt', icon: '⬢', color: '#8247e5' }
};

// ============================================
// ESTADO DA APLICAÇÃO
// ============================================

const state = {
    // Configurações do usuário
    updateInterval: 60000,            // Intervalo de atualização em ms (60s padrão para economia de RAM)
    spreadThreshold: 0.1,            // Limite mínimo de spread (%) para alerta
    activeCoins: [
        'bitcoin', 'ethereum', 'binancecoin', 'solana', 'ripple',
        'cardano', 'dogecoin', 'polkadot', 'pepe', 'dogwifcoin',
        'injective-protocol', 'render-token', 'arbitrum', 'optimism',
        'chainlink', 'hedera-hashgraph', 'ethena', 'thorchain',
        'aptos', 'sui', 'polygon'
    ], // Moedas ativas

    // Dados de preço
    prices: {},                      // { coinId: { price, change24h, volume, source, timestamp } }
    binancePrices: {},               // Preços em tempo real da Binance
    coincapPrices: {},               // Preços em tempo real da CoinCap
    exchangeTickers: {},             // Tickers de múltiplas exchanges (CoinGecko)

    // Arbitragem
    opportunities: [],               // Array de oportunidades detectadas
    alertHistory: [],                // Histórico de alertas

    // Conexões
    binanceWs: null,
    coincapWs: null,
    isConnected: false,
    binanceIntentionalClose: false,  // Flag para evitar reconexão duplicada
    coincapIntentionalClose: false,  // Flag para evitar reconexão duplicada
    coincapRetryDelay: 10000,        // Backoff para CoinCap (ms)
    coincapMaxRetry: 120000,         // Máximo de 2 min entre tentativas
    coincapEnabled: true,            // Se CoinCap deve ser usado
    coincapFailCount: 0,             // Contagem de falhas consecutivas

    // Trading
    tradingMode: null,               // 'demo' | 'live' | null
    exchangeConnected: null,         // Nome da exchange conectada
    balance: 10000.00,               // Saldo em USD (demo)
    portfolio: {},                   // { symbol: { amount, avgPrice } }
    tradeHistory: [],                // Histórico de transações
    orderSide: 'buy',               // 'buy' | 'sell'

    // Tema
    theme: localStorage.getItem('cryptoarb_theme') || 'dark',

    // Timers
    geckoTimer: null,
    uiUpdateTimer: null,
    coincapReconnectTimer: null,
    binanceReconnectTimer: null,

    // Controle de rate-limit CoinGecko
    lastGeckoCall: 0,
    geckoCallCount: 0,
    geckoWindowStart: Date.now(),
    geckoUseCorsProxy: false         // Ativa proxy CORS como fallback
};

// ============================================
// REFERÊNCIAS DOM
// ============================================

const DOM = {
    // Header
    statusDot: document.getElementById('status-dot'),
    statusText: document.getElementById('status-text'),
    themeToggle: document.getElementById('theme-toggle'),
    themeIcon: document.getElementById('theme-icon'),

    // Controles
    intervalButtons: document.getElementById('interval-buttons'),
    coinSelector: document.getElementById('coin-selector'),
    spreadThreshold: document.getElementById('spread-threshold'),
    spreadValue: document.getElementById('spread-value'),

    // Dashboard
    priceCards: document.getElementById('price-cards'),
    lastUpdate: document.getElementById('last-update'),

    // Exchanges
    comparisonCoin: document.getElementById('comparison-coin'),
    exchangeTbody: document.getElementById('exchange-tbody'),

    // Arbitragem
    alertsList: document.getElementById('alerts-list'),
    alertCount: document.getElementById('alert-count'),

    // Trading
    exchangeConnect: document.getElementById('exchange-connect'),
    tradingPanel: document.getElementById('trading-panel'),
    btnConnectExchange: document.getElementById('btn-connect-exchange'),
    btnDemoMode: document.getElementById('btn-demo-mode'),
    btnDisconnect: document.getElementById('btn-disconnect'),
    exchangeSelect: document.getElementById('exchange-select'),
    apiKeyInput: document.getElementById('api-key-input'),
    apiSecretInput: document.getElementById('api-secret-input'),
    accountExchange: document.getElementById('account-exchange'),
    accountMode: document.getElementById('account-mode'),
    balanceValue: document.getElementById('balance-value'),
    tabBuy: document.getElementById('tab-buy'),
    tabSell: document.getElementById('tab-sell'),
    orderCoin: document.getElementById('order-coin'),
    orderAmount: document.getElementById('order-amount'),
    previewPrice: document.getElementById('preview-price'),
    previewQuantity: document.getElementById('preview-quantity'),
    previewFee: document.getElementById('preview-fee'),
    btnPlaceOrder: document.getElementById('btn-place-order'),
    portfolioList: document.getElementById('portfolio-list'),
    portfolioTotalValue: document.getElementById('portfolio-total-value'),
    historyList: document.getElementById('history-list'),

    // Toast
    toastContainer: document.getElementById('toast-container'),

    // Visibility toggles
    toggleKeyVisibility: document.getElementById('toggle-key-visibility'),
    toggleSecretVisibility: document.getElementById('toggle-secret-visibility')
};

// ============================================
// INICIALIZAÇÃO
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadSavedState();
    setupEventListeners();
    connectWebSockets();
    startGeckoPolling();
    startUIUpdater();
});

// ============================================
// MÓDULO 1: TEMA CLARO / ESCURO
// ============================================

/** Inicializa o tema salvo */
function initTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    DOM.themeIcon.textContent = state.theme === 'dark' ? '🌙' : '☀️';
}

/** Alterna entre tema claro e escuro */
function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem('cryptoarb_theme', state.theme);
    DOM.themeIcon.textContent = state.theme === 'dark' ? '🌙' : '☀️';
}

// ============================================
// MÓDULO 2: PERSISTÊNCIA DE ESTADO
// ============================================

/** Carrega estado salvo do localStorage */
function loadSavedState() {
    try {
        // Carregar portfólio e histórico do modo demo
        const savedPortfolio = localStorage.getItem('cryptoarb_portfolio');
        const savedHistory = localStorage.getItem('cryptoarb_history');
        const savedBalance = localStorage.getItem('cryptoarb_balance');
        const savedMode = localStorage.getItem('cryptoarb_trading_mode');

        if (savedPortfolio) state.portfolio = JSON.parse(savedPortfolio);
        if (savedHistory) state.tradeHistory = JSON.parse(savedHistory);
        if (savedBalance) state.balance = parseFloat(savedBalance);
        if (savedMode === 'demo') {
            state.tradingMode = 'demo';
            state.exchangeConnected = 'Demo';
            showTradingPanel();
        }
    } catch (e) {
        console.warn('Erro ao carregar estado salvo:', e);
    }
}

/** Salva estado relevante no localStorage */
function saveState() {
    localStorage.setItem('cryptoarb_portfolio', JSON.stringify(state.portfolio));
    localStorage.setItem('cryptoarb_history', JSON.stringify(state.tradeHistory));
    localStorage.setItem('cryptoarb_balance', state.balance.toString());
    if (state.tradingMode) {
        localStorage.setItem('cryptoarb_trading_mode', state.tradingMode);
        localStorage.removeItem('cryptoarb_trading_mode');
    }
}

// ============================================
// MÓDULO 3: WEBSOCKET MANAGER
// ============================================

/**
 * Conecta os WebSockets de dados em tempo real.
 * Binance: preços detalhados com volume
 * CoinCap: preços simplificados como fallback/complemento
 */
function connectWebSockets() {
    updateConnectionStatus('connecting');
    connectBinance();
    if (state.coincapEnabled) connectCoinCap();
}

/** Conecta ao WebSocket da Binance */
function connectBinance() {
    try {
        // Gera a URL com os streams de ticker para as moedas ativas
        const streams = state.activeCoins
            .map(coinId => COIN_MAP[coinId]?.wsSymbol)
            .filter(Boolean)
            .map(s => `${s}@ticker`)
            .join('/');

        if (!streams) return;

        // Fecha conexão anterior marcando como intencional
        if (state.binanceWs) {
            state.binanceIntentionalClose = true;
            state.binanceWs.close();
        }

        // Limpa timer de reconexão anterior
        if (state.binanceReconnectTimer) {
            clearTimeout(state.binanceReconnectTimer);
            state.binanceReconnectTimer = null;
        }

        const fullUrl = streams.includes('/') ?
            `wss://stream.binance.com:9443/stream?streams=${streams}` :
            `${API.BINANCE_WS}${streams}`;

        state.binanceWs = new WebSocket(fullUrl);
        state.binanceIntentionalClose = false;

        state.binanceWs.onopen = () => {
            console.log('✅ Binance WebSocket conectado');
            updateConnectionStatus('online');
        };

        state.binanceWs.onmessage = (event) => {
            try {
                const raw = JSON.parse(event.data);
                // Para streams combinados, os dados vêm em raw.data
                const data = raw.data || raw;

                if (data.e === '24hrTicker') {
                    const coinId = findCoinByWsSymbol(data.s.toLowerCase());
                    if (coinId) {
                        state.binancePrices[coinId] = {
                            price: parseFloat(data.c),
                            change24h: parseFloat(data.P),
                            volume: parseFloat(data.q),
                            high24h: parseFloat(data.h),
                            low24h: parseFloat(data.l),
                            source: 'Binance',
                            timestamp: Date.now()
                        };

                        // Atualizar preço consolidado
                        updateConsolidatedPrice(coinId);
                    }
                }
            } catch (e) {
                // Ignorar erros de parse silenciosamente
            }
        };

        state.binanceWs.onerror = (error) => {
            console.warn('⚠️ Binance WebSocket erro');
        };

        state.binanceWs.onclose = () => {
            // Se o fechamento foi intencional (reconexão de moedas), NÃO reconectar aqui
            if (state.binanceIntentionalClose) {
                state.binanceIntentionalClose = false;
                return;
            }
            console.log('🔌 Binance desconectado. Reconectando em 5s...');
            updateConnectionStatus('offline');
            state.binanceReconnectTimer = setTimeout(connectBinance, 5000);
        };

    } catch (e) {
        console.error('Erro ao conectar Binance WS:', e);
        state.binanceReconnectTimer = setTimeout(connectBinance, 10000);
    }
}

/** Conecta ao WebSocket da CoinCap (com backoff exponencial) */
function connectCoinCap() {
    if (!state.coincapEnabled) return;

    try {
        // Fecha conexão anterior marcando como intencional
        if (state.coincapWs) {
            state.coincapIntentionalClose = true;
            state.coincapWs.close();
        }

        // Limpa timer de reconexão anterior
        if (state.coincapReconnectTimer) {
            clearTimeout(state.coincapReconnectTimer);
            state.coincapReconnectTimer = null;
        }

        const assets = state.activeCoins.join(',');
        state.coincapWs = new WebSocket(`${API.COINCAP_WS}?assets=${assets}`);
        state.coincapIntentionalClose = false;

        state.coincapWs.onopen = () => {
            console.log('✅ CoinCap WebSocket conectado');
            // Reseta backoff em caso de sucesso
            state.coincapRetryDelay = 10000;
            state.coincapFailCount = 0;
        };

        state.coincapWs.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                // CoinCap retorna { bitcoin: "97234.12", ethereum: "3456.78" }
                Object.entries(data).forEach(([coinId, price]) => {
                    state.coincapPrices[coinId] = {
                        price: parseFloat(price),
                        source: 'CoinCap',
                        timestamp: Date.now()
                    };
                    // Também atualiza preço consolidado se Binance não tem dados
                    if (!state.binancePrices[coinId]) {
                        updateConsolidatedPrice(coinId);
                    }
                });
            } catch (e) {
                // Ignorar erros silenciosamente
            }
        };

        state.coincapWs.onerror = () => {
            // Não logar repetidamente
        };

        state.coincapWs.onclose = () => {
            // Se o fechamento foi intencional, NÃO reconectar aqui
            if (state.coincapIntentionalClose) {
                state.coincapIntentionalClose = false;
                return;
            }

            state.coincapFailCount++;

            // Backoff exponencial com limite
            state.coincapRetryDelay = Math.min(
                state.coincapRetryDelay * 1.5,
                state.coincapMaxRetry
            );

            // Após 5 falhas consecutivas, desativa CoinCap para evitar spam no console
            if (state.coincapFailCount >= 5) {
                console.warn('⚠️ CoinCap instável — desativando temporariamente. Usando apenas Binance.');
                state.coincapEnabled = false;
                // Reativa após 5 minutos
                setTimeout(() => {
                    state.coincapEnabled = true;
                    state.coincapFailCount = 0;
                    state.coincapRetryDelay = 10000;
                    console.log('🔄 Tentando reconectar CoinCap...');
                    connectCoinCap();
                }, 300000);
                return;
            }

            const delaySec = Math.round(state.coincapRetryDelay / 1000);
            console.log(`🔌 CoinCap desconectado. Tentativa ${state.coincapFailCount}/5. Reconectando em ${delaySec}s...`);
            state.coincapReconnectTimer = setTimeout(connectCoinCap, state.coincapRetryDelay);
        };

    } catch (e) {
        console.error('Erro ao conectar CoinCap WS:', e);
    }
}

/** Encontra o coinId a partir do símbolo do WebSocket */
function findCoinByWsSymbol(wsSymbol) {
    for (const [id, meta] of Object.entries(COIN_MAP)) {
        if (meta.wsSymbol === wsSymbol) return id;
    }
    return null;
}

/** Atualiza o preço consolidado de uma moeda */
function updateConsolidatedPrice(coinId) {
    const binance = state.binancePrices[coinId];
    const coincap = state.coincapPrices[coinId];

    // Prioriza Binance (mais dados), fallback para CoinCap
    if (binance) {
        state.prices[coinId] = { ...binance };
    } else if (coincap) {
        state.prices[coinId] = {
            price: coincap.price,
            change24h: 0,
            volume: 0,
            source: 'CoinCap',
            timestamp: coincap.timestamp
        };
    }
}

/** Atualiza o indicador de status de conexão */
function updateConnectionStatus(status) {
    DOM.statusDot.className = `status-dot ${status}`;
    const labels = {
        online: 'Conectado',
        offline: 'Desconectado',
        connecting: 'Conectando...'
    };
    DOM.statusText.textContent = labels[status] || 'Desconectado';
    state.isConnected = status === 'online';
}

// ============================================
// MÓDULO 4: COINGECKO REST API (Multi-Exchange)
// ============================================

/**
 * Inicia o polling de dados do CoinGecko.
 * Respeita o rate limit de 30 req/min.
 */
function startGeckoPolling() {
    // Tenta buscar imediatamente; se falhar por CORS, ativa proxy
    fetchExchangeTickers();
    // In SERVER_MODE, CCXT Pro provides real-time data; throttle CoinGecko to 5min (for comparison table only)
    const interval = (typeof SERVER_MODE !== 'undefined' && SERVER_MODE)
        ? 300000  // 5 min when running with server
        : Math.max(state.updateInterval, 15000); // 15s minimum otherwise
    state.geckoTimer = setInterval(fetchExchangeTickers, interval);
}

/**
 * Busca tickers de múltiplas exchanges para a moeda selecionada.
 * Utiliza o endpoint /coins/{id}/tickers do CoinGecko.
 * Se CORS bloquear (file://), tenta via proxy público.
 */
async function fetchExchangeTickers() {
    const coinId = DOM.comparisonCoin.value;

    // Rate limiting: máximo de 20 chamadas por minuto (margem de segurança)
    const now = Date.now();
    if (now - state.geckoWindowStart > 60000) {
        state.geckoCallCount = 0;
        state.geckoWindowStart = now;
    }

    if (state.geckoCallCount >= 20) {
        console.warn('⚠️ Rate limit CoinGecko atingido. Aguardando...');
        return;
    }

    try {
        state.geckoCallCount++;
        const geckoUrl = `${API.COINGECKO_BASE}/coins/${coinId}/tickers?include_exchange_logo=true&depth=false&order=volume_desc`;

        // Tenta diretamente ou via CORS proxy
        const fetchUrl = state.geckoUseCorsProxy
            ? `https://api.allorigins.win/raw?url=${encodeURIComponent(geckoUrl)}`
            : geckoUrl;

        const response = await fetch(fetchUrl);

        if (response.status === 429) {
            console.warn('⚠️ Rate limit CoinGecko (429). Reduzindo frequência.');
            return;
        }

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();

        if (data.tickers && data.tickers.length > 0) {
            // Filtra apenas pares com target USD/USDT/BUSD/USDC
            const stableTargets = ['USD', 'USDT', 'BUSD', 'USDC', 'FDUSD'];
            const usdTickers = data.tickers.filter(t =>
                stableTargets.includes(t.target) && t.converted_last?.usd > 0
            );

            // Agrupa por exchange (pega o melhor preço por exchange)
            const exchangeMap = {};
            usdTickers.forEach(ticker => {
                const name = ticker.market?.name || 'Desconhecida';
                if (!exchangeMap[name] || ticker.volume > exchangeMap[name].volume) {
                    exchangeMap[name] = {
                        exchange: name,
                        logo: ticker.market?.logo || '',
                        pair: `${ticker.base}/${ticker.target}`,
                        price: ticker.converted_last?.usd || 0,
                        volume: ticker.converted_volume?.usd || 0,
                        spreadPct: ticker.bid_ask_spread_percentage || 0,
                        tradeUrl: ticker.trade_url || '#',
                        timestamp: Date.now()
                    };
                }
            });

            state.exchangeTickers[coinId] = Object.values(exchangeMap)
                .sort((a, b) => b.volume - a.volume)
                .slice(0, 15); // Top 15 por volume

            renderExchangeTable(coinId);
            detectArbitrageOpportunities(coinId);
        }
    } catch (error) {
        // Se falhou e NÃO está usando proxy, tenta ativar o proxy CORS
        if (!state.geckoUseCorsProxy) {
            console.warn('⚠️ CoinGecko bloqueado (CORS). Ativando proxy público...');
            state.geckoUseCorsProxy = true;
            // Tenta novamente imediatamente com proxy
            setTimeout(fetchExchangeTickers, 1000);
            console.warn('Erro ao buscar tickers CoinGecko:', error.message);
        }
    }
}

// ============================================
// MÓDULO 5: RENDERIZAÇÃO DA UI
// ============================================

/** Inicia o loop de atualização da interface */
function startUIUpdater() {
    updatePriceCards();
    state.uiUpdateTimer = setInterval(updatePriceCards, state.updateInterval);
}

/** Atualiza os cards de preço em tempo real */
function updatePriceCards() {
    const container = DOM.priceCards;

    // Limpa skeletons se havia
    const skeletons = container.querySelectorAll('.price-card-skeleton');
    if (skeletons.length > 0 && Object.keys(state.prices).length > 0) {
        skeletons.forEach(s => s.remove());
    }

    state.activeCoins.forEach(coinId => {
        const meta = COIN_MAP[coinId];
        const data = state.prices[coinId];
        if (!meta) return;

        let card = document.getElementById(`price-card-${coinId}`);

        if (!card) {
            // Criar card pela primeira vez
            card = document.createElement('div');
            card.className = 'price-card glass-panel';
            card.id = `price-card-${coinId}`;
            card.innerHTML = `
                <div class="price-card-header">
                    <div class="coin-info">
                        <div class="coin-icon" style="background: ${meta.color}; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.1rem;">${meta.icon}</div>
                        <div>
                            <div class="coin-name">${meta.name}</div>
                            <div class="coin-symbol">${meta.symbol}/USDT</div>
                        </div>
                    </div>
                    <span class="coin-source" id="source-${coinId}">—</span>
                </div>
                <div class="price-value" id="price-${coinId}">Carregando...</div>
                <div class="price-meta">
                    <span class="price-change" id="change-${coinId}">—</span>
                    <span class="price-volume" id="volume-${coinId}">Vol: —</span>
                </div>
            `;
            container.appendChild(card);
        }

        // Atualizar valores
        if (data) {
            const priceEl = document.getElementById(`price-${coinId}`);
            const changeEl = document.getElementById(`change-${coinId}`);
            const volumeEl = document.getElementById(`volume-${coinId}`);
            const sourceEl = document.getElementById(`source-${coinId}`);

            const oldPrice = priceEl.dataset.price ? parseFloat(priceEl.dataset.price) : null;
            const newPrice = data.price;

            priceEl.textContent = formatCurrency(newPrice);
            priceEl.dataset.price = newPrice;

            // Flash de atualização
            if (oldPrice !== null && oldPrice !== newPrice) {
                card.classList.remove('flash-up', 'flash-down', 'up', 'down');
                if (newPrice > oldPrice) {
                    card.classList.add('flash-up', 'up');
                } else {
                    card.classList.add('flash-down', 'down');
                }
                // Remove a classe de flash após a animação
                setTimeout(() => card.classList.remove('flash-up', 'flash-down'), 800);
            }

            // Variação 24h
            const change = data.change24h || 0;
            changeEl.textContent = `${change >= 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(2)}%`;
            changeEl.className = `price-change ${change >= 0 ? 'up' : 'down'}`;

            // Volume
            if (data.volume > 0) {
                volumeEl.textContent = `Vol: $${formatCompact(data.volume)}`;
            }

            // Fonte
            sourceEl.textContent = data.source || '—';
        }
    });

    // Remover cards de moedas desativadas
    container.querySelectorAll('.price-card').forEach(card => {
        const id = card.id.replace('price-card-', '');
        if (!state.activeCoins.includes(id)) {
            card.remove();
        }
    });

    // Atualizar timestamp
    DOM.lastUpdate.textContent = `Última atualização: ${new Date().toLocaleTimeString('pt-BR')}`;

    // Verificar arbitragem WebSocket a cada ciclo de UI
    detectWebSocketArbitrage();

    // Atualizar preview de ordem (se trading estiver ativo)
    if (state.tradingMode) {
        updateOrderPreview();
    }
}

/** Renderiza a tabela de comparação entre exchanges */
function renderExchangeTable(coinId) {
    const tickers = state.exchangeTickers[coinId];
    if (!tickers || tickers.length === 0) {
        DOM.exchangeTbody.innerHTML = `
            <tr class="loading-row">
                <td colspan="6"><div class="table-loader"><span>Nenhum dado encontrado para esta moeda.</span></div></td>
            </tr>`;
        return;
    }

    // Encontra o menor preço
    const prices = tickers.map(t => t.price).filter(p => p > 0);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    DOM.exchangeTbody.innerHTML = tickers.map(ticker => {
        const spreadVsMin = minPrice > 0 ? ((ticker.price - minPrice) / minPrice * 100) : 0;
        const isBest = ticker.price === minPrice;
        const isWorst = ticker.price === maxPrice && maxPrice !== minPrice;

        return `
            <tr>
                <td>
                    <div class="exchange-name">
                        ${ticker.logo ? `<img src="${ticker.logo}" class="exchange-logo" alt="${ticker.exchange}" onerror="this.style.display='none'">` : ''}
                        ${ticker.exchange}
                    </div>
                </td>
                <td class="mono">${ticker.pair}</td>
                <td class="mono ${isBest ? 'best-price' : ''} ${isWorst ? 'worst-price' : ''}">
                    ${isBest ? '🏆 ' : ''}${formatCurrency(ticker.price)}
                </td>
                <td class="mono">$${formatCompact(ticker.volume)}</td>
                <td class="mono ${spreadVsMin > state.spreadThreshold ? 'worst-price' : ''}">${spreadVsMin > 0 ? `+${spreadVsMin.toFixed(3)}%` : '—'}</td>
                <td>
                    ${ticker.tradeUrl && ticker.tradeUrl !== '#' ?
                `<a href="${ticker.tradeUrl}" target="_blank" rel="noopener" class="btn-trade-small">Operar</a>` :
                '<span style="color: var(--text-muted); font-size: 0.75rem;">—</span>'}
                </td>
            </tr>
        `;
    }).join('');
}

// ============================================
// MÓDULO 6: MOTOR DE ARBITRAGEM
// ============================================

/**
 * Detecta oportunidades de arbitragem entre exchanges.
 * Funciona com dados CoinGecko (multi-exchange) E também
 * comparando Binance vs CoinCap quando ambos estão disponíveis.
 */
function detectArbitrageOpportunities(coinId) {
    const tickers = state.exchangeTickers[coinId];
    if (!tickers || tickers.length < 2) return;

    const validTickers = tickers.filter(t => t.price > 0);
    if (validTickers.length < 2) return;

    const sorted = [...validTickers].sort((a, b) => a.price - b.price);
    const cheapest = sorted[0];
    const mostExpensive = sorted[sorted.length - 1];

    const spread = ((mostExpensive.price - cheapest.price) / cheapest.price) * 100;

    addArbitrageOpportunity(coinId, cheapest, mostExpensive, spread);

    // Atualiza a renderização mesmo sem novas oportunidades
    renderArbitrageAlerts();
}

/**
 * Compara preços entre Binance e CoinCap para detectar
 * oportunidades de arbitragem mesmo sem dados CoinGecko.
 * Roda periodicamente a cada atualização de UI.
 */
function detectWebSocketArbitrage() {
    state.activeCoins.forEach(coinId => {
        const binance = state.binancePrices[coinId];
        const coincap = state.coincapPrices[coinId];

        if (!binance || !coincap) return;
        if (!binance.price || !coincap.price) return;

        // Só compara se ambos os dados são recentes (menos de 30s)
        if (Date.now() - binance.timestamp > 30000) return;
        if (Date.now() - coincap.timestamp > 30000) return;

        const low = binance.price < coincap.price
            ? { exchange: 'Binance', price: binance.price }
            : { exchange: 'CoinCap (agregado)', price: coincap.price };
        const high = binance.price >= coincap.price
            ? { exchange: 'Binance', price: binance.price }
            : { exchange: 'CoinCap (agregado)', price: coincap.price };

        const spread = ((high.price - low.price) / low.price) * 100;

        if (spread >= state.spreadThreshold && spread < 10) { // Ignora spread > 10% (provavelmente erro de dados)
            addArbitrageOpportunity(coinId, low, high, spread);
        }
    });

    // Também verifica usando dados de exchange da CoinGecko se disponíveis
    const selectedCoin = DOM.comparisonCoin.value;
    if (state.exchangeTickers[selectedCoin]) {
        detectArbitrageOpportunities(selectedCoin);
        renderArbitrageAlerts();
    }
}

/** Adiciona uma oportunidade de arbitragem (evita duplicatas) */
function addArbitrageOpportunity(coinId, cheapest, mostExpensive, spread) {
    if (spread < state.spreadThreshold) return;

    const coinMeta = COIN_MAP[coinId] || { symbol: coinId.toUpperCase(), name: coinId };
    const opportunity = {
        id: `${coinId}-${Date.now()}`,
        coinId,
        coinSymbol: coinMeta.symbol,
        coinName: coinMeta.name,
        buyExchange: cheapest.exchange,
        buyPrice: cheapest.price,
        sellExchange: mostExpensive.exchange,
        sellPrice: mostExpensive.price,
        spread: spread,
        timestamp: Date.now()
    };

    // Evitar duplicatas recentes (mesma moeda, mesmas exchanges, dentro de 60s)
    const isDuplicate = state.opportunities.some(op =>
        op.coinId === coinId &&
        op.buyExchange === cheapest.exchange &&
        op.sellExchange === mostExpensive.exchange &&
        (Date.now() - op.timestamp) < 60000
    );

    if (!isDuplicate) {
        state.opportunities.unshift(opportunity);
        // Limita a 50 oportunidades
        if (state.opportunities.length > 50) state.opportunities = state.opportunities.slice(0, 50);

        renderArbitrageAlerts();
        showToast('alert', '⚡ Oportunidade de Arbitragem!',
            `${coinMeta.symbol}: Comprar em ${cheapest.exchange} (${formatCurrency(cheapest.price)}) → Vender em ${mostExpensive.exchange} (${formatCurrency(mostExpensive.price)}) | Spread: ${spread.toFixed(3)}%`
        );
    }
}

/** Renderiza a lista de alertas de arbitragem */
function renderArbitrageAlerts() {
    const active = state.opportunities.filter(op => (Date.now() - op.timestamp) < 300000); // 5min de validade

    DOM.alertCount.textContent = `${active.length} oportunidade${active.length !== 1 ? 's' : ''}`;

    if (active.length === 0) {
        DOM.alertsList.innerHTML = `
            <div class="empty-state glass-panel">
                <span class="empty-icon">🔍</span>
                <p>Monitorando exchanges em busca de oportunidades...</p>
                <p class="empty-hint">Oportunidades serão exibidas quando o spread entre exchanges exceder ${state.spreadThreshold}%.</p>
            </div>`;
        return;
    }

    DOM.alertsList.innerHTML = active.map(op => `
        <div class="alert-card ${op.spread >= 2 ? 'high-spread' : ''} glass-panel">
            <span class="alert-icon">${op.spread >= 2 ? '🔥' : '⚡'}</span>
            <div class="alert-body">
                <div class="alert-title">${op.coinName} (${op.coinSymbol})</div>
                <div class="alert-desc">
                    Comprar em <strong>${op.buyExchange}</strong> por <strong class="mono">${formatCurrency(op.buyPrice)}</strong>
                    → Vender em <strong>${op.sellExchange}</strong> por <strong class="mono">${formatCurrency(op.sellPrice)}</strong>
                </div>
                <div class="alert-time">${timeAgo(op.timestamp)}</div>
            </div>
            <div class="alert-spread">+${op.spread.toFixed(2)}%</div>
        </div>
    `).join('');
}

// ============================================
// MÓDULO 7: SISTEMA DE TRADING (SIMULADO)
// ============================================

/** Ativa o modo demo de trading */
function activateDemoMode() {
    state.tradingMode = 'demo';
    state.exchangeConnected = 'Demo';
    if (!localStorage.getItem('cryptoarb_balance')) {
        state.balance = 10000.00;
    }
    showTradingPanel();
    saveState();
    showToast('info', '🎮 Modo Demo Ativado', 'Você possui $10,000 virtuais para praticar suas operações.');
}

/** Tenta conectar uma exchange real */
function connectExchange() {
    const exchange = DOM.exchangeSelect.value;
    const apiKey = DOM.apiKeyInput.value.trim();
    const apiSecret = DOM.apiSecretInput.value.trim();

    if (!apiKey || !apiSecret) {
        showToast('error', '❌ Chaves Obrigatórias', 'Preencha a API Key e Secret Key para conectar.');
        return;
    }

    // Salva chaves de forma "segura" (apenas sessionStorage para não persistir)
    // NOTA: Para trading real, deveria se conectar a um backend seguro
    sessionStorage.setItem(`cryptoarb_key_${exchange}`, btoa(apiKey));
    sessionStorage.setItem(`cryptoarb_secret_${exchange}`, btoa(apiSecret));

    showToast('warning', '⚠️ Aviso Importante',
        `Conectar-se à ${exchange} para trading real requer um servidor proxy backend para segurança e compatibilidade com CORS. ` +
        `Ativando modo Demo com nome da exchange "${exchange}".`
    );

    state.tradingMode = 'demo'; // Sempre demo em frontend puro
    state.exchangeConnected = exchange.charAt(0).toUpperCase() + exchange.slice(1);
    showTradingPanel();
    saveState();
}

/** Mostra o painel de trading */
function showTradingPanel() {
    DOM.exchangeConnect.classList.add('hidden');
    DOM.tradingPanel.classList.remove('hidden');
    DOM.accountExchange.textContent = state.exchangeConnected;
    DOM.accountMode.textContent = state.tradingMode === 'demo' ? 'Modo Demo' : 'Modo Real';
    updateBalanceDisplay();
    renderPortfolio();
    renderTradeHistory();
}

/** Desconecta a corretora */
function disconnectExchange() {
    state.tradingMode = null;
    state.exchangeConnected = null;
    DOM.tradingPanel.classList.add('hidden');
    DOM.exchangeConnect.classList.remove('hidden');
    DOM.apiKeyInput.value = '';
    DOM.apiSecretInput.value = '';
    localStorage.removeItem('cryptoarb_trading_mode');
    showToast('info', '🔌 Desconectado', 'Sua sessão de trading foi encerrada.');
}

/** Executa uma ordem de compra/venda */
function placeOrder() {
    if (!state.tradingMode) return;

    const coinSymbol = DOM.orderCoin.value;
    const amountUsd = parseFloat(DOM.orderAmount.value);
    const side = state.orderSide;

    // Validações
    if (!amountUsd || amountUsd <= 0) {
        showToast('error', '❌ Valor Inválido', 'Insira um valor em USD maior que zero.');
        return;
    }

    // Encontra o coinId pelo símbolo
    const coinId = Object.keys(COIN_MAP).find(id => COIN_MAP[id].symbol === coinSymbol);
    const currentPrice = state.prices[coinId]?.price;

    if (!currentPrice || currentPrice <= 0) {
        showToast('error', '❌ Preço Indisponível', 'Aguarde a conexão com os dados de mercado.');
        return;
    }

    const fee = amountUsd * 0.001; // Taxa de 0.1%
    const netAmount = amountUsd - fee;

    if (side === 'buy') {
        if (amountUsd > state.balance) {
            showToast('error', '❌ Saldo Insuficiente', `Seu saldo é de ${formatCurrency(state.balance)}.`);
            return;
        }

        const quantity = netAmount / currentPrice;

        // Atualiza saldo
        state.balance -= amountUsd;

        // Atualiza portfólio
        if (!state.portfolio[coinSymbol]) {
            state.portfolio[coinSymbol] = { amount: 0, avgPrice: 0, totalInvested: 0 };
        }
        const pos = state.portfolio[coinSymbol];
        pos.totalInvested += netAmount;
        pos.amount += quantity;
        pos.avgPrice = pos.totalInvested / pos.amount;

        // Registra transação
        state.tradeHistory.unshift({
            side: 'buy', symbol: coinSymbol, quantity, price: currentPrice,
            totalUsd: amountUsd, fee, timestamp: Date.now()
        });

        showToast('success', '✅ Compra Realizada!',
            `Comprou ${quantity.toFixed(6)} ${coinSymbol} por ${formatCurrency(amountUsd)}`);

    } else {
        // Venda
        const pos = state.portfolio[coinSymbol];
        if (!pos || pos.amount <= 0) {
            showToast('error', '❌ Posição Inexistente', `Você não possui ${coinSymbol} para vender.`);
            return;
        }

        const quantityToSell = netAmount / currentPrice;
        if (quantityToSell > pos.amount) {
            showToast('error', '❌ Quantidade Insuficiente',
                `Você possui apenas ${pos.amount.toFixed(6)} ${coinSymbol}.`);
            return;
        }

        // Atualiza saldo
        state.balance += netAmount;

        // Atualiza portfólio
        pos.amount -= quantityToSell;
        pos.totalInvested -= quantityToSell * pos.avgPrice;
        if (pos.amount <= 0.00000001) {
            delete state.portfolio[coinSymbol];
        }

        // Registra transação
        state.tradeHistory.unshift({
            side: 'sell', symbol: coinSymbol, quantity: quantityToSell, price: currentPrice,
            totalUsd: netAmount, fee, timestamp: Date.now()
        });

        showToast('success', '✅ Venda Realizada!',
            `Vendeu ${quantityToSell.toFixed(6)} ${coinSymbol} por ${formatCurrency(netAmount)}`);
    }

    // Limita histórico em 100 itens
    if (state.tradeHistory.length > 100) state.tradeHistory = state.tradeHistory.slice(0, 100);

    // Atualiza UI
    DOM.orderAmount.value = '';
    updateBalanceDisplay();
    renderPortfolio();
    renderTradeHistory();
    saveState();
}

/** Atualiza a exibição do saldo */
function updateBalanceDisplay() {
    DOM.balanceValue.textContent = formatCurrency(state.balance);
}

/** Atualiza o preview da ordem */
function updateOrderPreview() {
    const coinSymbol = DOM.orderCoin.value;
    const coinId = Object.keys(COIN_MAP).find(id => COIN_MAP[id].symbol === coinSymbol);
    const currentPrice = state.prices[coinId]?.price;
    const amount = parseFloat(DOM.orderAmount.value) || 0;

    if (currentPrice && currentPrice > 0) {
        DOM.previewPrice.textContent = formatCurrency(currentPrice);
        if (amount > 0) {
            const fee = amount * 0.001;
            const net = amount - fee;
            DOM.previewQuantity.textContent = `${(net / currentPrice).toFixed(6)} ${coinSymbol}`;
            DOM.previewFee.textContent = formatCurrency(fee);
        } else {
            DOM.previewQuantity.textContent = '—';
            DOM.previewFee.textContent = '—';
        }
    } else {
        DOM.previewPrice.textContent = 'Aguardando...';
        DOM.previewQuantity.textContent = '—';
        DOM.previewFee.textContent = '—';
    }
}

/** Renderiza o portfólio */
function renderPortfolio() {
    const entries = Object.entries(state.portfolio);

    if (entries.length === 0) {
        DOM.portfolioList.innerHTML = '<div class="portfolio-empty">Nenhuma posição aberta</div>';
        DOM.portfolioTotalValue.textContent = formatCurrency(state.balance);
        return;
    }

    let totalValue = state.balance;

    DOM.portfolioList.innerHTML = entries.map(([symbol, pos]) => {
        const coinId = Object.keys(COIN_MAP).find(id => COIN_MAP[id].symbol === symbol);
        const currentPrice = state.prices[coinId]?.price || pos.avgPrice;
        const currentValue = pos.amount * currentPrice;
        const pnl = currentValue - pos.totalInvested;
        const pnlPct = pos.totalInvested > 0 ? (pnl / pos.totalInvested * 100) : 0;
        totalValue += currentValue;

        return `
            <div class="portfolio-item">
                <span class="portfolio-item-name">${symbol}</span>
                <span class="portfolio-item-amount">${pos.amount.toFixed(6)}</span>
                <span class="portfolio-item-value" style="color: ${pnl >= 0 ? 'var(--color-up)' : 'var(--color-down)'}">
                    ${formatCurrency(currentValue)} (${pnl >= 0 ? '+' : ''}${pnlPct.toFixed(2)}%)
                </span>
            </div>
        `;
    }).join('');

    DOM.portfolioTotalValue.textContent = formatCurrency(totalValue);
}

/** Renderiza o histórico de transações */
function renderTradeHistory() {
    if (state.tradeHistory.length === 0) {
        DOM.historyList.innerHTML = '<div class="history-empty">Nenhuma transação realizada</div>';
        return;
    }

    DOM.historyList.innerHTML = state.tradeHistory.slice(0, 30).map(trade => `
        <div class="history-item">
            <span class="${trade.side === 'buy' ? 'buy-tag' : 'sell-tag'}">
                ${trade.side === 'buy' ? '🟢 COMPRA' : '🔴 VENDA'}
            </span>
            <span class="history-item-details">
                ${trade.quantity.toFixed(6)} ${trade.symbol} @ ${formatCurrency(trade.price)}
            </span>
            <span class="history-item-time">${timeAgo(trade.timestamp)}</span>
        </div>
    `).join('');
}

// ============================================
// MÓDULO 8: NOTIFICAÇÕES (TOAST)
// ============================================

/**
 * Exibe uma notificação toast.
 * @param {'info'|'success'|'error'|'warning'|'alert'} type - Tipo do toast
 * @param {string} title - Título da notificação
 * @param {string} message - Mensagem detalhada
 */
function showToast(type, title, message, durationMs = 8000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'alert' ? 'alert-toast' : ''}`;

    const icons = { info: 'ℹ️', success: '✅', error: '❌', warning: '⚠️', alert: '⚡' };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
        <div class="toast-body">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.closest('.toast').remove()">✕</button>
    `;

    DOM.toastContainer.appendChild(toast);

    // Auto-remove após durationMs (0 = permanente até fechar manualmente)
    if (durationMs > 0) {
        setTimeout(() => {
            toast.classList.add('removing');
            setTimeout(() => toast.remove(), 300);
        }, durationMs);
    }

    // Limita a 5 toasts visíveis
    const toasts = DOM.toastContainer.querySelectorAll('.toast');
    if (toasts.length > 5) {
        toasts[0].remove();
    }
}

/**
 * Exibe um banner fixo e vermelho no topo da página quando o circuit breaker dispara.
 * O banner persiste até o bot ser reiniciado manualmente.
 */
function showPersistentAlert(message) {
    // Remove banner anterior se existir
    document.getElementById('circuit-breaker-banner')?.remove();

    const banner = document.createElement('div');
    banner.id = 'circuit-breaker-banner';
    banner.innerHTML = `
        <span>🚨 <strong>BOT PARADO AUTOMATICAMENTE</strong> — ${message}</span>
        <button onclick="document.getElementById('circuit-breaker-banner').remove()">✕ Fechar</button>
    `;
    banner.style.cssText = `
        position: fixed; top: 0; left: 0; right: 0; z-index: 9999;
        background: #c0392b; color: #fff; padding: 14px 20px;
        display: flex; justify-content: space-between; align-items: center;
        font-size: 14px; font-weight: 500; box-shadow: 0 2px 12px rgba(0,0,0,0.4);
    `;
    banner.querySelector('button').style.cssText = `
        background: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.5);
        color: #fff; padding: 4px 12px; border-radius: 4px; cursor: pointer; font-size: 13px;
    `;
    document.body.prepend(banner);
}

// Remove o banner quando o bot é reiniciado com sucesso
function clearCircuitBreakerBanner() {
    document.getElementById('circuit-breaker-banner')?.remove();
}

// ============================================
// MÓDULO 9: EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Tema
    DOM.themeToggle.addEventListener('click', toggleTheme);

    // Intervalo de atualização
    DOM.intervalButtons.addEventListener('click', (e) => {
        const btn = e.target.closest('.interval-btn');
        if (!btn) return;

        document.querySelectorAll('.interval-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        state.updateInterval = parseInt(btn.dataset.interval);

        // Reinicia os timers
        clearInterval(state.uiUpdateTimer);
        clearInterval(state.geckoTimer);
        startUIUpdater();
        startGeckoPolling();
    });

    // Seletor de moedas
    DOM.coinSelector.addEventListener('click', (e) => {
        const btn = e.target.closest('.coin-btn');
        if (!btn) return;

        btn.classList.toggle('active');

        // Atualiza lista de moedas ativas
        state.activeCoins = Array.from(document.querySelectorAll('.coin-btn.active'))
            .map(b => b.dataset.coin);

        // Reconecta WebSockets com novas moedas
        reconnectWebSockets();
    });

    // Threshold de spread
    DOM.spreadThreshold.addEventListener('input', (e) => {
        state.spreadThreshold = parseFloat(e.target.value);
        DOM.spreadValue.textContent = `${state.spreadThreshold.toFixed(1)}%`;
    });

    // Moeda na comparação de exchanges
    DOM.comparisonCoin.addEventListener('change', () => {
        fetchExchangeTickers();
    });

    // Trading: conectar exchange
    DOM.btnConnectExchange.addEventListener('click', connectExchange);
    DOM.btnDemoMode.addEventListener('click', activateDemoMode);
    DOM.btnDisconnect.addEventListener('click', disconnectExchange);

    // Trading: tabs comprar/vender
    DOM.tabBuy.addEventListener('click', () => {
        state.orderSide = 'buy';
        DOM.tabBuy.classList.add('active');
        DOM.tabSell.classList.remove('active');
        DOM.btnPlaceOrder.className = 'btn-order btn-buy';
        DOM.btnPlaceOrder.querySelector('span').textContent = `Comprar ${DOM.orderCoin.value}`;
    });

    DOM.tabSell.addEventListener('click', () => {
        state.orderSide = 'sell';
        DOM.tabSell.classList.add('active');
        DOM.tabBuy.classList.remove('active');
        DOM.btnPlaceOrder.className = 'btn-order btn-sell';
        DOM.btnPlaceOrder.querySelector('span').textContent = `Vender ${DOM.orderCoin.value}`;
    });

    // Trading: moeda da ordem
    DOM.orderCoin.addEventListener('change', () => {
        const label = state.orderSide === 'buy' ? 'Comprar' : 'Vender';
        DOM.btnPlaceOrder.querySelector('span').textContent = `${label} ${DOM.orderCoin.value}`;
        updateOrderPreview();
    });

    // Trading: valor da ordem
    DOM.orderAmount.addEventListener('input', updateOrderPreview);

    // Trading: executar ordem
    DOM.btnPlaceOrder.addEventListener('click', placeOrder);

    // Visibilidade das chaves API
    DOM.toggleKeyVisibility.addEventListener('click', () => {
        const input = DOM.apiKeyInput;
        input.type = input.type === 'password' ? 'text' : 'password';
    });

    DOM.toggleSecretVisibility.addEventListener('click', () => {
        const input = DOM.apiSecretInput;
        input.type = input.type === 'password' ? 'text' : 'password';
    });
}

/** Reconecta WebSockets quando as moedas mudam */
function reconnectWebSockets() {
    // Marcar como fechamento intencional ANTES de fechar
    state.binanceIntentionalClose = true;
    state.coincapIntentionalClose = true;

    // Cancelar reconexões pendentes
    if (state.binanceReconnectTimer) {
        clearTimeout(state.binanceReconnectTimer);
        state.binanceReconnectTimer = null;
    }
    if (state.coincapReconnectTimer) {
        clearTimeout(state.coincapReconnectTimer);
        state.coincapReconnectTimer = null;
    }

    // Fechar conexões atuais
    if (state.binanceWs && state.binanceWs.readyState !== WebSocket.CLOSED) {
        state.binanceWs.close();
    }
    if (state.coincapWs && state.coincapWs.readyState !== WebSocket.CLOSED) {
        state.coincapWs.close();
    }

    // Limpa preços de moedas removidas
    Object.keys(state.prices).forEach(coinId => {
        if (!state.activeCoins.includes(coinId)) {
            delete state.prices[coinId];
            delete state.binancePrices[coinId];
            delete state.coincapPrices[coinId];
        }
    });

    // Resetar CoinCap backoff para nova tentativa limpa
    state.coincapRetryDelay = 10000;
    state.coincapFailCount = 0;
    state.coincapEnabled = true;

    // Delay curto e depois reconecta
    setTimeout(() => {
        state.binanceIntentionalClose = false;
        state.coincapIntentionalClose = false;
        connectWebSockets();
    }, 500);
}

// ============================================
// MÓDULO 10: UTILITÁRIOS
// ============================================

/** Formata valor em moeda (USD) */
function formatCurrency(value) {
    if (typeof value !== 'number' || isNaN(value)) return '$0.00';
    if (value >= 1) {
        return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    // Para valores menores que 1 (como DOGE), mostra mais decimais
    return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 6 });
}

/** Formata números grandes de forma compacta */
function formatCompact(value) {
    if (value >= 1e9) return (value / 1e9).toFixed(2) + 'B';
    if (value >= 1e6) return (value / 1e6).toFixed(2) + 'M';
    if (value >= 1e3) return (value / 1e3).toFixed(1) + 'K';
    return value.toFixed(2);
}

/** Retorna tempo relativo (ex: "Há 2 minutos") */
function timeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 10) return 'Agora mesmo';
    if (seconds < 60) return `Há ${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `Há ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    return `Há ${hours}h`;
}

// ============================================
// LIMPEZA AO FECHAR A PÁGINA
// ============================================

window.addEventListener('beforeunload', () => {
    if (state.binanceWs) state.binanceWs.close();
    if (state.coincapWs) state.coincapWs.close();
    if (state.serverWs) state.serverWs.close();
    clearInterval(state.geckoTimer);
    clearInterval(state.uiUpdateTimer);
});

// ============================================
// MÓDULO 11: CONEXÃO COM O SERVIDOR (FULL-STACK)
// ============================================

/**
 * Detecta se estamos rodando via servidor Node.js
 * (http://localhost:3000) ou como arquivo estático (file://)
 */
const SERVER_MODE = window.location.protocol !== 'file:';
const SERVER_URL = SERVER_MODE ? window.location.origin : null;
const WS_URL = SERVER_MODE ? `ws://${window.location.host}` : null;

/** Estado do servidor */
state.serverWs = null;
state.serverReconnectTimer = null;
state.botConfig = {
    running: false,
    mode: 'demo',
    amountUsd: 100,
    minProfitPct: 0.001,
    customDemoFeePct: 0.1
};

/** DOM Elements do Bot */
const BOT_DOM = {
    botSection: document.getElementById('bot-section'),
    botToggle: document.getElementById('bot-toggle-input'),
    botToggleLabel: document.getElementById('bot-toggle-label'),
    botModeSelect: document.getElementById('bot-mode-select'),
    botStrategySelect: document.getElementById('bot-strategy-select'),
    botAmount: document.getElementById('bot-amount'),
    botMinProfit: document.getElementById('bot-min-profit'),

    demoFeePct: document.getElementById('demo-fee-pct'),
    btnSaveConfig: document.getElementById('btn-save-bot-config'),
    btnRefreshHistory: document.getElementById('btn-refresh-history'),
    statTotalProfit: document.getElementById('stat-total-profit'),
    statAvgProfit: document.getElementById('stat-avg-profit'),
    statTotalOps: document.getElementById('stat-total-ops'),

    statDemoBalance: document.getElementById('stat-demo-balance'),
    statRebalanceCost: document.getElementById('stat-rebalance-cost'),
    statCircuitBreakerCard: document.getElementById('stat-circuit-breaker-card'),
    statCircuitBreaker: document.getElementById('stat-circuit-breaker'),

    // History
    tableSpatialContainer: document.getElementById('table-spatial-container'),
    arbHistoryTbody: document.getElementById('arb-history-body'),

    // Rebalance
    rebalanceHistoryPanel: document.getElementById('rebalance-history-panel'),
    rebalanceHistoryBody: document.getElementById('rebalance-history-body'),
    rebalanceSummary: document.getElementById('rebalance-summary'),
    btnRefreshRebalance: document.getElementById('btn-refresh-rebalance'),

    // Presets
    btnPresetConservative: document.getElementById('btn-preset-conservative'),
    btnPresetAggressive: document.getElementById('btn-preset-aggressive'),

    // Header indicators
    modeBadge: document.getElementById('mode-badge'),
    exchangeCount: document.getElementById('exchange-count')
};

/**
 * Connect to the backend WebSocket server.
 */
function connectServerWs() {
    if (!SERVER_MODE || !WS_URL) {
        console.log('ℹ️  Modo standalone (file://). Bot de servidor indisponível.');
        return;
    }

    try {
        if (state.serverWs) {
            state.serverWs.close();
        }

        state.serverWs = new WebSocket(WS_URL);

        state.serverWs.onopen = () => {
            console.log('✅ Conectado ao servidor CryptoArb');
            showToast('success', 'Servidor Conectado', 'Conectado ao backend CryptoArb');
        };

        state.serverWs.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);
                handleServerMessage(message);
            } catch (e) { /* ignore */ }
        };

        state.serverWs.onclose = () => {
            console.log('🔌 Servidor desconectado. Reconectando em 5s...');
            state.serverReconnectTimer = setTimeout(connectServerWs, 5000);
        };

        state.serverWs.onerror = () => { };

    } catch (e) {
        console.error('Erro ao conectar ao servidor:', e);
    }
}

/**
 * Handle messages from the server WebSocket.
 */
function handleServerMessage(message) {
    const { type, data } = message;

    switch (type) {
        case 'init':
            // Initial state from server
            if (data.botStatus) {
                updateBotUI(data.botStatus);
            }
            break;

        case 'price_update':
            // Price update from server-side Binance WS
            if (data.coinId) {
                state.binancePrices[data.coinId] = {
                    price: data.price,
                    change24h: data.change24h,
                    volume: data.volume,
                    high24h: data.high24h,
                    low24h: data.low24h,
                    source: data.source || 'Binance',
                    timestamp: data.timestamp
                };
                updateConsolidatedPrice(data.coinId);
            }
            break;

        case 'connection_status':
            updateConnectionStatus(data.status);
            break;

        case 'exchange_tickers':
            if (data.coinId && data.tickers) {
                state.exchangeTickers[data.coinId] = data.tickers;
                if (DOM.comparisonCoin.value === data.coinId) {
                    renderExchangeTable(data.coinId);
                }
            }
            break;

        case 'arb_opportunity':
            // Show opportunity in the alerts list
            if (data.spreadPct >= state.spreadThreshold) {
                const opportunity = {
                    id: `${data.coinId}-${data.timestamp}`,
                    coinId: data.coinId,
                    coinSymbol: data.coinSymbol,
                    coinName: COIN_MAP[data.coinId]?.name || data.coinId,
                    buyExchange: data.buyExchange,
                    buyPrice: data.buyPrice,
                    sellExchange: data.sellExchange,
                    sellPrice: data.sellPrice,
                    spread: data.spreadPct,
                    timestamp: data.timestamp
                };

                // Avoid duplicates
                const isDup = state.opportunities.some(op =>
                    op.coinId === data.coinId &&
                    op.buyExchange === data.buyExchange &&
                    op.sellExchange === data.sellExchange &&
                    (Date.now() - op.timestamp) < 60000
                );

                if (!isDup) {
                    state.opportunities.unshift(opportunity);
                    if (state.opportunities.length > 50) state.opportunities = state.opportunities.slice(0, 50);
                    renderArbitrageAlerts();
                }
            }
            break;

        case 'bot_status':
            updateBotUI(data);
            if (data.message) {
                const isCircuitBreaker = !data.running && data.message.includes('🚨');
                if (isCircuitBreaker) {
                    showPersistentAlert(data.message);
                    showToast('error', '🚨 Bot Parado Automaticamente', data.message, 30000);
                } else {
                    if (data.running) clearCircuitBreakerBanner();
                    showToast(data.running ? 'success' : 'info', 'Bot', data.message);
                }
            }
            break;

        case 'bot_trade':
            // Bot executed a trade
            if (data.type === 'success') {
                showToast('success', '✅ Trade Executado!',
                    `${data.coinSymbol}: ${data.buyExchange} → ${data.sellExchange} | Lucro: $${data.netProfitUsd?.toFixed(4)} (${data.netProfitPct?.toFixed(4)}%)`
                );
                // Refresh stats and history
                fetchBotStatus();
                fetchArbHistory();
            } else if (data.type === 'error') {
                showToast('error', '❌ Trade Falhou', data.message);
            }
            break;

        case 'rebalance_alert':
            // Smart rebalancing notification from backend
            if (data.alerts && data.alerts.length > 0) {
                data.alerts.forEach(alert => {
                    const level = alert.level === 'critical' ? 'error' : 'warning';
                    const icon = alert.level === 'critical' ? '🚨' : '⚠️';
                    showToast(level, `${icon} Rebalanceamento`,
                        `${alert.exchange}: USDT $${alert.usdt?.toFixed(2)} | ${alert.message || 'Saldo baixo'}`);
                });
            }
            break;

        case 'rebalance_pending':
            // Withdrawal queued — show 60s countdown toast with cancel button
            showRebalancePendingToast(data);
            break;

        case 'rebalance_executed':
            // Withdrawal completed
            clearRebalanceToast(data.id);
            showToast('success', '✅ Rebalanceamento Concluído',
                `$${data.amount?.toFixed(2)} USDT de ${data.from} → ${data.to} | TX: ${data.txHash ? data.txHash.substring(0, 10) + '...' : 'N/A'}`
            );
            fetchRebalanceHistory();
            break;

        case 'rebalance_canceled':
            // Withdrawal canceled
            clearRebalanceToast(data.id);
            showToast('info', 'Rebalanceamento Cancelado', data.reason || 'Cancelado pelo usuário');
            break;

        case 'rebalance_failed':
            clearRebalanceToast(data.id);
            showToast('error', '❌ Rebalanceamento Falhou',
                `$${data.amount?.toFixed(2)} de ${data.from} → ${data.to}: ${data.error}`
            );
            break;
    }
}

/**
 * Update bot UI elements with current status.
 */
function updateBotUI(status) {
    if (!status) return;

    state.botConfig = { ...state.botConfig, ...status };

    // Toggle state
    if (BOT_DOM.botToggle) {
        BOT_DOM.botToggle.checked = status.running;
        BOT_DOM.botToggleLabel.textContent = status.running ? 'Ativo' : 'Desligado';
        BOT_DOM.botSection?.classList.toggle('bot-active', status.running);
    }

    // Config fields
    if (BOT_DOM.botModeSelect) BOT_DOM.botModeSelect.value = status.mode || 'demo';
    if (BOT_DOM.botAmount) BOT_DOM.botAmount.value = status.amountUsd || 100;
    if (BOT_DOM.botMinProfit) BOT_DOM.botMinProfit.value = status.minProfitPct || 0.001;

    if (BOT_DOM.demoFeePct) BOT_DOM.demoFeePct.value = status.customDemoFeePct || 0.1;

    // Stats
    if (status.stats) {
        BOT_DOM.statTotalProfit.textContent = `$${(status.stats.totalProfit || 0).toFixed(2)}`;
        BOT_DOM.statTotalProfit.style.color = (status.stats.totalProfit || 0) >= 0 ? 'var(--color-up)' : 'var(--color-down)';
        BOT_DOM.statAvgProfit.textContent = `${(status.stats.avgProfitPct || 0).toFixed(4)}%`;
        BOT_DOM.statTotalOps.textContent = status.stats.totalOps || 0;
    }

    if (BOT_DOM.statDemoBalance) {
        BOT_DOM.statDemoBalance.textContent = formatCurrency(status.balance !== undefined ? status.balance : (status.demoBalance || 10000));
        // Update the label text dynamically based on mode
        const balanceLabel = BOT_DOM.statDemoBalance.parentElement?.querySelector('.stat-label');
        if (balanceLabel && status.balanceLabel) {
            balanceLabel.textContent = status.balanceLabel;
        }
    }

    // Update header mode badge
    if (BOT_DOM.modeBadge) {
        const mode = status.mode || 'demo';
        BOT_DOM.modeBadge.textContent = mode.toUpperCase();
        BOT_DOM.modeBadge.className = `mode-badge ${mode}`;
    }

    // Update exchange count in header
    if (BOT_DOM.exchangeCount && status.connectedExchanges) {
        BOT_DOM.exchangeCount.textContent = `🏦 ${status.connectedExchanges.length}`;
        BOT_DOM.exchangeCount.title = `Exchanges: ${status.connectedExchanges.join(', ')}`;
    }

    // Rebalance cost stat (field lives in status.stats, not rebalanceStats)
    if (BOT_DOM.statRebalanceCost && status.stats) {
        const cost = status.stats.estimatedRebalanceCost || 0;
        BOT_DOM.statRebalanceCost.textContent = `$${cost.toFixed(4)}`;
    }

    // Circuit breaker indicator
    if (BOT_DOM.statCircuitBreakerCard && status.circuitBreaker) {
        const cb = status.circuitBreaker;
        BOT_DOM.statCircuitBreakerCard.style.display = '';
        if (cb.triggered) {
            BOT_DOM.statCircuitBreaker.textContent = `ATIVADO -$${(cb.sessionRealLoss || 0).toFixed(2)}`;
            BOT_DOM.statCircuitBreaker.style.color = 'var(--color-down)';
        } else {
            const loss = cb.sessionRealLoss || 0;
            const max = cb.maxSessionLossUsd || 5;
            BOT_DOM.statCircuitBreaker.textContent = `OK (-$${loss.toFixed(2)}/$${max})`;
            BOT_DOM.statCircuitBreaker.style.color = loss > max * 0.7 ? '#ffaa00' : 'var(--color-up)';
        }
    }

    // Show rebalance history panel if rebalance is configured
    if (BOT_DOM.rebalanceHistoryPanel && status.rebalanceStats) {
        BOT_DOM.rebalanceHistoryPanel.style.display = '';
    }
}

// ============================================
// REBALANCE: PENDING TOAST + FETCH + RENDER
// ============================================

/** Active rebalance countdown toasts: id -> { el, intervalId } */
const rebalanceToasts = {};

/**
 * Show a special persistent toast with 60s countdown and Cancel button.
 */
function showRebalancePendingToast(data) {
    const { id, from, to, amount, network, estimatedFee, cancelBefore } = data;

    const toast = document.createElement('div');
    toast.className = 'toast rebalance-pending-toast';
    toast.dataset.id = id;

    function updateCountdown() {
        const remaining = Math.max(0, Math.ceil((cancelBefore - Date.now()) / 1000));
        const bar = toast.querySelector('.rebalance-countdown-bar');
        const countEl = toast.querySelector('.rebalance-seconds');
        if (countEl) countEl.textContent = remaining;
        if (bar) bar.style.width = `${(remaining / 60) * 100}%`;
        return remaining;
    }

    toast.innerHTML = `
        <div style="width:100%">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.4rem">
                <strong>🔄 Saque Pendente</strong>
                <span class="rebalance-seconds" style="font-size:1.1rem;font-weight:700;color:#ffaa00">60</span>s
            </div>
            <div style="margin-bottom:0.3rem;font-size:0.9rem">
                <b>$${Number(amount).toFixed(2)} USDT</b> de <b>${from}</b> → <b>${to}</b>
                <span style="color:var(--text-muted);margin-left:0.5rem">(${network} | taxa ~$${estimatedFee})</span>
            </div>
            <div style="background:rgba(0,0,0,0.2);border-radius:4px;height:4px;margin-bottom:0.6rem;overflow:hidden">
                <div class="rebalance-countdown-bar" style="height:100%;background:#ffaa00;width:100%;transition:width 1s linear"></div>
            </div>
            <button class="btn-cancel-rebalance" style="width:100%;padding:0.4rem;background:#e53935;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:600">
                CANCELAR SAQUE
            </button>
        </div>
    `;

    toast.querySelector('.btn-cancel-rebalance').addEventListener('click', async () => {
        try {
            await fetch(`${SERVER_URL}/api/rebalance/cancel/${id}`, { method: 'POST' });
        } catch (e) {
            console.warn('Erro ao cancelar rebalanceamento:', e.message);
        }
    });

    DOM.toastContainer.appendChild(toast);
    updateCountdown();

    const intervalId = setInterval(() => {
        const remaining = updateCountdown();
        if (remaining <= 0) clearRebalanceToast(id);
    }, 1000);

    rebalanceToasts[id] = { el: toast, intervalId };
}

/**
 * Remove a rebalance countdown toast (on executed, canceled, or expired).
 */
function clearRebalanceToast(id) {
    const entry = rebalanceToasts[id];
    if (!entry) return;
    clearInterval(entry.intervalId);
    entry.el.classList.add('removing');
    setTimeout(() => entry.el.remove(), 300);
    delete rebalanceToasts[id];
}

/**
 * Fetch rebalance history from server.
 */
async function fetchRebalanceHistory() {
    if (!SERVER_MODE) return;
    try {
        const [histRes, statsRes] = await Promise.all([
            fetch(`${SERVER_URL}/api/rebalance/history`),
            fetch(`${SERVER_URL}/api/rebalance/stats`)
        ]);
        const history = await histRes.json();
        const stats = await statsRes.json();
        renderRebalanceHistory(history, stats);
        if (BOT_DOM.rebalanceHistoryPanel) BOT_DOM.rebalanceHistoryPanel.style.display = '';
    } catch (e) {
        console.warn('Erro ao buscar histórico de rebalanceamento:', e.message);
    }
}

/**
 * Render rebalance history table.
 */
function renderRebalanceHistory(history, stats) {
    if (BOT_DOM.rebalanceSummary && stats) {
        // /api/rebalance/stats returns raw SQLite column names
        BOT_DOM.rebalanceSummary.innerHTML = `
            <span>Total transferido: <b>$${(stats.total_transferred_usd || 0).toFixed(2)}</b></span>
            <span>Total em taxas: <b>$${(stats.total_fees_usd || 0).toFixed(2)}</b></span>
            <span>Saques concluídos: <b>${stats.completed_count || 0}</b></span>
        `;
    }

    if (!BOT_DOM.rebalanceHistoryBody) return;

    if (!history || history.length === 0) {
        BOT_DOM.rebalanceHistoryBody.innerHTML =
            '<tr><td colspan="7" class="history-empty">Nenhum rebalanceamento realizado</td></tr>';
        return;
    }

    const statusColors = { completed: 'var(--color-up)', failed: 'var(--color-down)', canceled: 'var(--text-muted)', pending: '#ffaa00', executing: '#2196f3' };
    const statusLabels = { completed: '✅ Concluído', failed: '❌ Falhou', canceled: '🚫 Cancelado', pending: '⏳ Pendente', executing: '🚀 Executando' };

    BOT_DOM.rebalanceHistoryBody.innerHTML = history.map(r => {
        const when = timeAgo(r.initiated_at);
        const color = statusColors[r.status] || 'inherit';
        const label = statusLabels[r.status] || r.status;
        const txShort = r.tx_hash ? r.tx_hash.substring(0, 10) + '...' : '—';
        return `
            <tr>
                <td style="font-size:0.85rem;color:var(--text-muted)">${when}</td>
                <td><b>${r.source_exchange}</b> → <b>${r.dest_exchange}</b></td>
                <td>$${Number(r.amount_usd).toFixed(2)}</td>
                <td>${r.network}</td>
                <td style="color:#ffaa00">$${Number(r.fee_usd || 0).toFixed(2)}</td>
                <td style="color:${color};font-weight:600">${label}</td>
                <td style="font-family:monospace;font-size:0.8rem" title="${r.tx_hash || ''}">${txShort}</td>
            </tr>
        `;
    }).join('');
}

/**
 * Fetch bot status via REST API.
 */
async function fetchBotStatus() {
    if (!SERVER_MODE) return;
    try {
        const res = await fetch(`${SERVER_URL}/api/bot/status`);
        const status = await res.json();
        updateBotUI(status);
    } catch (e) {
        console.warn('Erro ao buscar status do bot:', e.message);
    }
}

/**
 * Fetch arbitrage operation history.
 */
async function fetchArbHistory() {
    if (!SERVER_MODE) return;
    try {
        const mode = BOT_DOM.botModeSelect?.value || 'demo';
        const res = await fetch(`${SERVER_URL}/api/arb/${mode}?limit=30`);
        const history = await res.json();
        renderArbHistory(history);
    } catch (e) {
        console.warn('Erro ao buscar histórico:', e.message);
    }
}

/**
 * Render arbitrage operation history table.
 */
function renderArbHistory(history) {
    if (!BOT_DOM.arbHistoryTbody) return;

    if (!history || history.length === 0) {
        BOT_DOM.arbHistoryTbody.innerHTML =
            '<tr><td colspan="7" class="history-empty">Nenhuma operação realizada pelo bot</td></tr>';
        return;
    }

    BOT_DOM.arbHistoryTbody.innerHTML = history.map(op => {
        const profitClass = op.net_profit_usd >= 0 ? 'profit-positive' : 'profit-negative';
        const profitSign = op.net_profit_usd >= 0 ? '+' : '';
        const when = timeAgo(op.timestamp);

        return `
            <tr>
                <td>
                    <div style="font-size: 0.85rem; color: var(--text-muted)">${when}</div>
                </td>
                <td><span style="font-weight: 500">${op.coin_symbol}</span></td>
                <td>
                    ${op.buy_exchange}<br>
                    <span style="color: var(--text-muted); font-size: 0.8rem">${formatCurrency(op.buy_price)}</span>
                </td>
                <td>
                    ${op.sell_exchange}<br>
                    <span style="color: var(--text-muted); font-size: 0.8rem">${formatCurrency(op.sell_price)}</span>
                </td>
                <td>${formatCurrency(op.amount_usd)}</td>
                <td style="color: #ffaa00">-$${op.total_fees_usd?.toFixed(4)}</td>
                <td class="${profitClass}" style="font-weight: 600">
                    ${profitSign}$${op.net_profit_usd?.toFixed(4)}<br>
                    <span style="font-size: 0.8rem">(${profitSign}${op.net_profit_pct?.toFixed(3)}%)</span>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Initialize bot control events.
 */
function initBotControls() {
    // Bot toggle
    BOT_DOM.botToggle?.addEventListener('change', async () => {
        if (!SERVER_MODE) {
            showToast('warning', 'Servidor Necessário', 'Inicie o servidor (npm start) para usar o bot.');
            BOT_DOM.botToggle.checked = false;
            return;
        }

        const action = BOT_DOM.botToggle.checked ? 'start' : 'stop';
        const mode = BOT_DOM.botModeSelect?.value || 'demo';

        try {
            const res = await fetch(`${SERVER_URL}/api/bot/${action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode })
            });
            const status = await res.json();
            updateBotUI(status);
        } catch (e) {
            showToast('error', 'Erro', 'Não foi possível conectar ao servidor.');
            BOT_DOM.botToggle.checked = false;
        }
    });

    // Save config
    BOT_DOM.btnSaveConfig?.addEventListener('click', async () => {
        if (!SERVER_MODE) {
            showToast('warning', 'Servidor Necessário', 'Inicie o servidor para salvar configurações.');
            return;
        }

        const settings = {
            mode: BOT_DOM.botModeSelect.value,
            amountUsd: parseFloat(BOT_DOM.botAmount.value),
            minProfitPct: parseFloat(BOT_DOM.botMinProfit.value),
            customDemoFeePct: parseFloat(BOT_DOM.demoFeePct.value)
        };

        try {
            const res = await fetch(`${SERVER_URL}/api/bot/settings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings)
            });
            const status = await res.json();
            updateBotUI(status);
            showToast('success', 'Salvo!', 'Configurações do bot atualizadas.');
        } catch (e) {
            showToast('error', 'Erro', 'Não foi possível salvar as configurações.');
        }
    });

    // Refresh history
    BOT_DOM.btnRefreshHistory?.addEventListener('click', () => {
        fetchArbHistory();
        fetchBotStatus();
        showToast('info', 'Atualizado', 'Histórico e estatísticas atualizados.');
    });

    // Refresh rebalance history
    BOT_DOM.btnRefreshRebalance?.addEventListener('click', () => {
        fetchRebalanceHistory();
        showToast('info', 'Atualizado', 'Histórico de rebalanceamentos atualizado.');
    });

    // Mode change → refresh history for that mode
    BOT_DOM.botModeSelect?.addEventListener('change', () => {
        fetchArbHistory();
    });

    // Preset: Conservative
    BOT_DOM.btnPresetConservative?.addEventListener('click', async () => {
        if (!SERVER_MODE) {
            showToast('warning', 'Servidor Necessário', 'Inicie o servidor para usar presets.');
            return;
        }
        try {
            const res = await fetch(`${SERVER_URL}/api/settings/preset`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ preset: 'conservative' })
            });
            const result = await res.json();
            showToast('success', '📦 Preset Conservador', `Moedas ativas: ${result.coins?.join(', ') || 'BTC, ETH, BNB'}. Binance WS reconectado.`);
        } catch (e) {
            showToast('error', 'Erro', 'Não foi possível aplicar o preset.');
        }
    });

    // Preset: Aggressive
    BOT_DOM.btnPresetAggressive?.addEventListener('click', async () => {
        if (!SERVER_MODE) {
            showToast('warning', 'Servidor Necessário', 'Inicie o servidor para usar presets.');
            return;
        }
        try {
            const res = await fetch(`${SERVER_URL}/api/settings/preset`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ preset: 'aggressive' })
            });
            const result = await res.json();
            showToast('success', '🚀 Preset Agressivo', `Moedas ativas: ${result.coins?.join(', ') || 'PEPE, WIF, INJ...'}. Binance WS reconectado.`);
        } catch (e) {
            showToast('error', 'Erro', 'Não foi possível aplicar o preset.');
        }
    });
}

// ============================================
// INICIALIZAÇÃO DO MÓDULO SERVER
// ============================================

// Initialize bot controls
initBotControls();

// If running on server, connect and use server-side WS
if (SERVER_MODE) {
    connectServerWs();
    fetchBotStatus();
    fetchArbHistory();
    fetchRebalanceHistory();

    // Refresh stats every 30s
    setInterval(fetchBotStatus, 30000);
    // Refresh rebalance history every 60s
    setInterval(fetchRebalanceHistory, 60000);
}
