/**
 * ============================================
 * CryptoArb — Main Server
 * ============================================
 * Express + WebSocket server that relays real-time
 * price data, runs the arbitrage bot, and provides
 * REST API for the frontend.
 * ============================================
 */

require('dotenv').config();

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');

// Internal modules
const db = require('./database');
const exchangeConnector = require('./exchangeConnector');
const feeCalculator = require('./feeCalculator');
const arbBot = require('./arbBot');
const rebalancer = require('./rebalancer');

// ============================================
// SERVER SETUP
// ============================================

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(helmet({
    contentSecurityPolicy: false, // Allow inline scripts for our frontend
    crossOriginEmbedderPolicy: false
}));
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..')));

// ============================================
// WEBSOCKET: Real-time data relay
// ============================================

/** Connected frontend clients */
const clients = new Set();

wss.on('connection', (ws) => {
    clients.add(ws);
    console.log(`🌐 Cliente conectado (${clients.size} total)`);

    // Send initial state
    ws.send(JSON.stringify({
        type: 'init',
        data: {
            botStatus: arbBot.getStatus(),
            feeTable: feeCalculator.getFeeTable(),
            settings: db.getAllSettings()
        }
    }));

    ws.on('close', () => {
        clients.delete(ws);
        console.log(`🌐 Cliente desconectado (${clients.size} total)`);
    });

    ws.on('error', () => {
        clients.delete(ws);
    });
});

/** Broadcast message to all connected clients */
function broadcast(type, data) {
    const message = JSON.stringify({ type, data });
    clients.forEach(ws => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(message);
        }
    });
}

// ============================================
// EXTERNAL WEBSOCKET: Binance price feed
// ============================================

const COIN_MAP = {
    bitcoin: { symbol: 'BTC', wsSymbol: 'btcusdt' },
    ethereum: { symbol: 'ETH', wsSymbol: 'ethusdt' },
    binancecoin: { symbol: 'BNB', wsSymbol: 'bnbusdt' },
    solana: { symbol: 'SOL', wsSymbol: 'solusdt' },
    ripple: { symbol: 'XRP', wsSymbol: 'xrpusdt' },
    cardano: { symbol: 'ADA', wsSymbol: 'adausdt' },
    dogecoin: { symbol: 'DOGE', wsSymbol: 'dogeusdt' },
    polkadot: { symbol: 'DOT', wsSymbol: 'dotusdt' },

    // High-volatility Altcoins for HFT
    chainlink: { symbol: 'LINK', wsSymbol: 'linkusdt' },
    pepe: { symbol: 'PEPE', wsSymbol: 'pepeusdt' },
    dogwifcoin: { symbol: 'WIF', wsSymbol: 'wifusdt' },
    'injective-protocol': { symbol: 'INJ', wsSymbol: 'injusdt' },
    'render-token': { symbol: 'RENDER', wsSymbol: 'renderusdt' },
    arbitrum: { symbol: 'ARB', wsSymbol: 'arbusdt' },
    optimism: { symbol: 'OP', wsSymbol: 'opusdt' },
    'hedera-hashgraph': { symbol: 'HBAR', wsSymbol: 'hbarusdt' },
    ethena: { symbol: 'ENA', wsSymbol: 'enausdt' },
    thorchain: { symbol: 'RUNE', wsSymbol: 'runeusdt' },
    aptos: { symbol: 'APT', wsSymbol: 'aptusdt' },
    sui: { symbol: 'SUI', wsSymbol: 'suiusdt' },
    polygon: { symbol: 'POL', wsSymbol: 'polusdt' }
};

let binanceWs = null;
let binanceReconnectTimer = null;
let binancePingInterval = null;
let binanceWsId = 0; // Incremented on each new connection — stale events from old instances are ignored
const latestPrices = {};

function connectBinanceWs() {
    const activeCoins = (db.getSetting('bot_active_coins') || 'bitcoin,ethereum,binancecoin').split(',');
    const streams = activeCoins
        .map(id => COIN_MAP[id]?.wsSymbol)
        .filter(Boolean)
        .map(s => `${s}@ticker`)
        .join('/');

    if (!streams) return;

    // Close previous connection (its close event will be ignored via stale ID check)
    if (binanceWs) binanceWs.close();
    if (binanceReconnectTimer) clearTimeout(binanceReconnectTimer);
    if (binancePingInterval) clearInterval(binancePingInterval);

    const myId = ++binanceWsId;

    const url = streams.includes('/')
        ? `wss://stream.binance.com:9443/stream?streams=${streams}`
        : `wss://stream.binance.com:9443/ws/${streams}`;

    binanceWs = new WebSocket(url);

    binanceWs.on('open', () => {
        if (binanceWsId !== myId) return; // Stale connection
        console.log('✅ Binance WebSocket conectado (server-side)');
        broadcast('connection_status', { status: 'online' });
        // Keepalive: send ping every 3min to prevent silent closure
        binancePingInterval = setInterval(() => {
            if (binanceWs && binanceWs.readyState === WebSocket.OPEN) {
                binanceWs.ping();
            }
        }, 3 * 60 * 1000);
    });

    binanceWs.on('pong', () => { /* keepalive acknowledged */ });

    binanceWs.on('message', (data) => {
        if (binanceWsId !== myId) return; // Stale connection
        try {
            const raw = JSON.parse(data);
            const ticker = raw.data || raw;

            if (ticker.e === '24hrTicker') {
                const wsSymbol = ticker.s.toLowerCase();
                const coinId = Object.keys(COIN_MAP).find(id => COIN_MAP[id].wsSymbol === wsSymbol);

                if (coinId) {
                    latestPrices[coinId] = {
                        price: parseFloat(ticker.c),
                        change24h: parseFloat(ticker.P),
                        volume: parseFloat(ticker.q),
                        high24h: parseFloat(ticker.h),
                        low24h: parseFloat(ticker.l),
                        source: 'Binance',
                        timestamp: Date.now()
                    };

                    // Relay to frontend
                    broadcast('price_update', { coinId, ...latestPrices[coinId] });
                }
            }
        } catch (e) { /* ignore */ }
    });

    binanceWs.on('close', (code) => {
        if (binanceWsId !== myId) return; // Stale connection — ignore
        if (binancePingInterval) clearInterval(binancePingInterval);
        console.log(`🔌 Binance WS desconectado (code ${code}). Reconectando em 5s...`);
        broadcast('connection_status', { status: 'offline' });
        binanceReconnectTimer = setTimeout(connectBinanceWs, 5000);
    });

    binanceWs.on('error', (err) => {
        if (binanceWsId !== myId) return;
        console.warn(`[WS-ERR] Binance ticker: ${err.message}`);
    });
}

// ============================================
// COINGECKO PROXY: Kept only for specific frontend initial loads 
// if needed, but no longer the main driver for arbitrage.
// ============================================

// ... (keep fetchGeckoTickers unmodified as fallback for frontend comparison table)

let geckoCallCount = 0;
let geckoWindowStart = Date.now();

async function fetchGeckoTickers(coinId) {
    const now = Date.now();
    if (now - geckoWindowStart > 60000) {
        geckoCallCount = 0;
        geckoWindowStart = now;
    }
    if (geckoCallCount >= 20) return null;

    geckoCallCount++;

    try {
        const url = `https://api.coingecko.com/api/v3/coins/${coinId}/tickers?include_exchange_logo=true&depth=false&order=volume_desc`;
        const response = await fetch(url);

        if (!response.ok) return null;

        const data = await response.json();
        if (!data.tickers) return null;

        const stableTargets = ['USD', 'USDT', 'BUSD', 'USDC', 'FDUSD'];
        const allowedExchanges = [
            'Binance', 'Bybit', 'KuCoin', 'OKX', 'Kraken',
            'Gate.io', 'MEXC', 'Bitget', 'Coinbase Exchange', 'Bitstamp'
        ];

        const usdTickers = data.tickers.filter(t =>
            stableTargets.includes(t.target) &&
            t.converted_last?.usd > 0 &&
            allowedExchanges.includes(t.market?.name)
        );

        const exchangeMap = {};
        usdTickers.forEach(ticker => {
            const name = ticker.market?.name || 'Unknown';
            if (!exchangeMap[name] || ticker.volume > exchangeMap[name].volume) {
                exchangeMap[name] = {
                    exchange: name,
                    logo: ticker.market?.logo || '',
                    pair: `${ticker.base}/${ticker.target}`,
                    price: ticker.converted_last?.usd || 0,
                    volume: ticker.converted_volume?.usd || 0,
                    tradeUrl: ticker.trade_url || '#',
                    timestamp: Date.now()
                };
            }
        });

        return Object.values(exchangeMap).sort((a, b) => b.volume - a.volume).slice(0, 15);
    } catch (e) {
        console.warn('CoinGecko fetch error:', e.message);
        return null;
    }
}

// ============================================
// CCXT PRO WEBSOCKET: Real-time HFT Arbitrage Monitor 
// ============================================

/**
 * Global Real-time Orderbook/Ticker State
 * Structure: { coinId: { exchangeName: { price, timestamp } } }
 */
const realTimeTickers = {};

async function startCcxtProStreams() {
    const activeCoins = (db.getSetting('bot_active_coins') || 'bitcoin,ethereum,binancecoin').split(',');
    const symbolsToWatch = activeCoins.map(id => COIN_MAP[id]?.symbol + '/USDT').filter(Boolean);

    // Only USDT pairs (triangular mode removed — no more ALT/BTC or ALT/ETH pairs)
    if (!symbolsToWatch.includes('BTC/USDT')) symbolsToWatch.push('BTC/USDT');
    if (!symbolsToWatch.includes('ETH/USDT')) symbolsToWatch.push('ETH/USDT');

    const allSymbols = [...new Set(symbolsToWatch)];

    // Dynamic exchange list: only monitor exchanges with API keys for execution
    const exchangesToWatch = exchangeConnector.getConnectedExchanges();

    if (exchangesToWatch.length === 0) {
        console.warn('⚠️ [HFT] Nenhuma exchange com API Key configurada. O monitoramento HFT não será iniciado.');
        return;
    }

    console.log(`📡 HFT: Iniciando monitoramento para ${exchangesToWatch.length} exchanges: ${exchangesToWatch.join(', ')}`);
    console.log(`📡 HFT: ${allSymbols.length} pares USDT a monitorar`);

    // Pre-filter: check which symbols each exchange supports to avoid WS errors
    for (const exName of exchangesToWatch) {
        let wsExchange = exchangeConnector.getWsExchange(exName);

        if (!wsExchange) {
            try {
                exchangeConnector.initExchange(exName, '', ''); // empty keys
                wsExchange = exchangeConnector.getWsExchange(exName);
            } catch (e) {
                console.warn(`[WS] Não foi possível iniciar feed público para ${exName}`);
                continue;
            }
        }

        if (wsExchange) {
            console.log(`📡 HFT: Iniciando stream OrderBook CCXT Pro para ${exName.toUpperCase()}`);

            // Filter symbols supported by this exchange
            const supportedSymbols = allSymbols.filter(symbol => {
                if (wsExchange.markets && Object.keys(wsExchange.markets).length > 0) {
                    return symbol in wsExchange.markets;
                }
                return true; // If markets not loaded, try all
            });

            const skipped = allSymbols.length - supportedSymbols.length;
            if (skipped > 0) {
                console.log(`   ⏭️ ${exName}: ${skipped} pares não suportados filtrados`);
            }

            for (const symbol of supportedSymbols) {
                watchOrderBookStream(wsExchange, exName, symbol);
                await sleep(250); // 250ms staggered start per stream to reduce CPU spike during init
            }
        }
    }
}

/** Dedup set for WS errors — prevents log spam from unsupported pairs */
const wsErrorsSeen = new Set();

/** Track previous best ask per (coinId:exchange) to skip micro-movements (B3) */
const prevBestAsks = {};

/** Dedup set for watchdog warnings — prevents log spam for flash crashes (A3) */
const watchdogWarnsSeen = new Set();

async function watchOrderBookStream(wsExchange, exchangeName, symbol) {
    exchangeName = exchangeName.charAt(0).toUpperCase() + exchangeName.slice(1);

    while (true) {
        try {
            // Get best limit for this exchange (conflicting requirements: Kraken vs Bybit vs others)
            let limit = 20;
            if (exchangeName.toLowerCase() === 'kraken') limit = 25;
            if (exchangeName.toLowerCase() === 'bybit') limit = 50;
            if (exchangeName.toLowerCase() === 'binance') limit = 20;

            const orderbook = await wsExchange.watchOrderBook(symbol, limit);

            if (symbol.endsWith('/USDT')) {
                const coinId = Object.keys(COIN_MAP).find(id => COIN_MAP[id].symbol === symbol.split('/')[0]);
                if (coinId) {
                    // B3: Skip detection if best ask hasn't moved ≥ 0.05% (avoids micro-noise)
                    const currentBestAsk = orderbook.asks?.[0]?.[0];
                    if (currentBestAsk) {
                        const prevKey = `${coinId}:${exchangeName}`;
                        const prev = prevBestAsks[prevKey];
                        if (prev && Math.abs((currentBestAsk - prev) / prev * 100) < 0.05) {
                            continue; // price barely moved — skip this cycle
                        }
                        prevBestAsks[prevKey] = currentBestAsk;
                    }

                    if (!realTimeTickers[coinId]) realTimeTickers[coinId] = {};
                    realTimeTickers[coinId][exchangeName] = {
                        bids: orderbook.bids, // [ [price, amount], ...]
                        asks: orderbook.asks, // [ [price, amount], ...]
                        timestamp: Date.now()
                    };

                    if (!realTimeTickers[coinId].count) {
                        realTimeTickers[coinId].count = 1;
                        console.log(`[HFT-OK] Primeiro stream capturado para ${coinId} na ${exchangeName}`);
                    }

                    // Throttle detection to avoid CPU spikes on every ticker update
                    const now = Date.now();
                    if (!realTimeTickers[coinId].lastDetection || now - realTimeTickers[coinId].lastDetection > 300) {
                        realTimeTickers[coinId].lastDetection = now;
                        detectArbitrageReactively(coinId);
                    }
                }
            }
            // B3: sleep(100) removed — loop is now event-driven (watchOrderBook blocks until next update)
        } catch (e) {
            // Deduplicate WS errors: only log each exchange+symbol error ONCE
            const errKey = `${exchangeName}:${symbol}`;
            if (!wsErrorsSeen.has(errKey)) {
                wsErrorsSeen.add(errKey);
                if (!e.message.includes('not supported') && !e.message.includes('Authentication')) {
                    console.warn(`[WS-ERR] ${exchangeName} (${symbol}): ${e.message}`);
                }
            }
            await sleep(10000); // 10s backoff if exchange doesn't support pair or rate limits
        }
    }
}

/**
 * Validates Orderbook Depth and Calculates Volume Weighted Average Price
 * @param {Array} orderbookSide - Array of [price, amount]
 * @param {number} budgetQuote - The budget in the quote currency (e.g. 100 USDT)
 * @returns {number|null} - The average exact price to fill the order, or null if liquidity is insufficient
 */
function calculateVWAP(orderbookSide, budgetQuote) {
    if (!orderbookSide || !Array.isArray(orderbookSide) || orderbookSide.length === 0) return null;

    let remainingBudget = budgetQuote;
    let totalBaseAcquired = 0;

    for (let i = 0; i < orderbookSide.length; i++) {
        const level = orderbookSide[i];
        if (!level || level.length < 2) continue;

        const price = parseFloat(level[0]);
        const amount = parseFloat(level[1]);

        if (isNaN(price) || isNaN(amount) || price <= 0 || amount <= 0) continue;

        const levelCost = price * amount; // cost in quote currency

        if (remainingBudget <= levelCost) {
            totalBaseAcquired += remainingBudget / price;
            remainingBudget = 0;
            break;
        } else {
            totalBaseAcquired += amount;
            remainingBudget -= levelCost;
        }
    }

    if (remainingBudget > 0 || totalBaseAcquired <= 0) return null; // Not enough liquidity or invalid calculation
    return budgetQuote / totalBaseAcquired;
}

let lastArbBroadcastTimestamp = {};

async function detectArbitrageReactively(coinId) {
    const botStatus = arbBot.getStatus();
    if (!botStatus.running) return;

    const coinData = realTimeTickers[coinId];
    if (!coinData) return;

    const now = Date.now();
    // Only accept exchanges with fresh orderbooks
    const validExchanges = Object.keys(coinData).filter(ex => now - coinData[ex].timestamp < 10000 && coinData[ex].asks && coinData[ex].bids);

    if (validExchanges.length < 2) return;

    const amountUsd = botStatus.amountUsd || 100;

    let bestBuy = { exchange: null, price: Infinity };
    let bestSell = { exchange: null, price: 0 };

    for (const ex of validExchanges) {
        // Para comprar, avaliamos o VWAP das ofertas de venda (Asks)
        const buyVwap = calculateVWAP(coinData[ex].asks, amountUsd);
        // Para vender, avaliamos o VWAP das intenções de compra (Bids)
        const sellVwap = calculateVWAP(coinData[ex].bids, amountUsd);

        if (buyVwap && buyVwap < bestBuy.price) bestBuy = { exchange: ex, price: buyVwap };
        if (sellVwap && sellVwap > bestSell.price) bestSell = { exchange: ex, price: sellVwap };
    }

    if (!bestBuy.exchange || !bestSell.exchange || bestBuy.exchange === bestSell.exchange) return;

    const buyPrice = bestBuy.price;
    const sellPrice = bestSell.price;
    const spreadPct = ((sellPrice - buyPrice) / buyPrice) * 100;

    // ============================================
    // A3 — PRICE DRIFT WATCHDOG
    // Discard opportunity if any exchange deviates >2% from Binance reference feed.
    // Prevents flash crashes or bad data feeds from triggering phantom trades.
    // ============================================
    const binanceRef = latestPrices[coinId];
    if (binanceRef && (now - binanceRef.timestamp < 30000)) {
        const buyDeviation = Math.abs((buyPrice - binanceRef.price) / binanceRef.price * 100);
        const sellDeviation = Math.abs((sellPrice - binanceRef.price) / binanceRef.price * 100);

        if (buyDeviation > 2.0 || sellDeviation > 2.0) {
            const warnKey = `${coinId}:${bestBuy.exchange}:${bestSell.exchange}`;
            if (!watchdogWarnsSeen.has(warnKey)) {
                watchdogWarnsSeen.add(warnKey);
                console.warn(`[WATCHDOG] ${COIN_MAP[coinId]?.symbol}: feed suspeito detectado | Compra ${bestBuy.exchange} desviou ${buyDeviation.toFixed(2)}% | Venda ${bestSell.exchange} desviou ${sellDeviation.toFixed(2)}% vs Binance $${binanceRef.price.toFixed(4)} — oportunidade descartada`);
                setTimeout(() => watchdogWarnsSeen.delete(warnKey), 60000); // Reset dedup após 60s
            }
            return; // Discard this opportunity
        }
    }

    // DEBUG: Only log if we found a positive spread but it wasn't enough, just to see what the engine is discarding
    if (spreadPct > 0.00) {
        // Anti-spam info log (once per 10s per coin)
        if (!realTimeTickers[coinId].lastDebugLog || now - realTimeTickers[coinId].lastDebugLog > 10000) {
            console.log(`[VWAP-INFO] ${COIN_MAP[coinId]?.symbol}: Spread = ${spreadPct.toFixed(4)}% | Compra: ${bestBuy.exchange} ($${buyPrice.toFixed(2)}) | Venda: ${bestSell.exchange} ($${sellPrice.toFixed(2)})`);
            realTimeTickers[coinId].lastDebugLog = now;
        }
    }

    // Only broadcast/process if spread is theoretically interesting (>0.01%)
    if (spreadPct > 0.01) {

        // ============================================
        // B2 — DYNAMIC POSITION SIZING based on order book depth
        // Limits trade size to 20% of visible liquidity to prevent market impact.
        // ============================================
        const botStatus = arbBot.getStatus();
        const configuredAmount = botStatus.amountUsd || 100;

        // Calculate total available liquidity on buy side
        let buyLiquidity = 0;
        const buyAsks = coinData[bestBuy.exchange]?.asks || [];
        for (const [price, qty] of buyAsks) {
            if (price && qty) buyLiquidity += price * qty;
        }

        const maxTradeAmount = parseFloat(process.env.BOT_MAX_AMOUNT_USD) || configuredAmount;
        const safeAmount = buyLiquidity > 0
            ? Math.min(maxTradeAmount, buyLiquidity * 0.20)
            : maxTradeAmount;

        // If safe amount is < 10% of configured, liquidity is too thin — skip
        if (safeAmount < configuredAmount * 0.10) {
            console.log(`[SIZE] ${COIN_MAP[coinId]?.symbol}: Liquidez insuficiente ($${buyLiquidity.toFixed(0)}) — oportunidade descartada`);
            return;
        }

        if (safeAmount < configuredAmount * 0.99) {
            console.log(`[SIZE] ${COIN_MAP[coinId]?.symbol}: Tamanho ajustado $${configuredAmount} → $${safeAmount.toFixed(2)} (liquidez: $${buyLiquidity.toFixed(0)})`);
        }

        // Anti-spam broadcast to frontend (max 1 per second per coin)
        if (!lastArbBroadcastTimestamp[coinId] || now - lastArbBroadcastTimestamp[coinId] > 1000) {
            const coinSymbol = COIN_MAP[coinId]?.symbol || coinId.toUpperCase();

            broadcast('arb_opportunity', {
                coinId,
                coinSymbol,
                buyExchange: bestBuy.exchange,
                buyPrice,
                sellExchange: bestSell.exchange,
                sellPrice,
                spreadPct,
                safeAmountUsd: parseFloat(safeAmount.toFixed(2)),
                timestamp: now
            });
            lastArbBroadcastTimestamp[coinId] = now;
        }

        // HFT Bot execution pipeline (it handles internal throttles & fee checks)
        await arbBot.processOpportunity({
            coinId,
            coinSymbol: COIN_MAP[coinId]?.symbol,
            buyExchange: bestBuy.exchange,
            buyPrice,
            sellExchange: bestSell.exchange,
            sellPrice,
            safeAmountUsd: parseFloat(safeAmount.toFixed(2))
        });
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================
// REST API
// ============================================

// --- Bot Control ---

app.get('/api/bot/status', (req, res) => {
    res.json(arbBot.getStatus());
});

app.post('/api/bot/start', (req, res) => {
    const { mode } = req.body;
    arbBot.startBot(mode || 'demo');
    res.json(arbBot.getStatus());
});

app.post('/api/bot/stop', (req, res) => {
    arbBot.stopBot();
    res.json(arbBot.getStatus());
});

app.post('/api/bot/settings', (req, res) => {
    arbBot.updateSettings(req.body);
    res.json(arbBot.getStatus());
});

// --- Trade History ---

app.get('/api/trades/:mode', (req, res) => {
    const { mode } = req.params;
    const limit = parseInt(req.query.limit) || 50;
    res.json(db.getTradeHistory(mode, limit));
});

// --- Arbitrage History ---

app.get('/api/arb/:mode', (req, res) => {
    const { mode } = req.params;
    const limit = parseInt(req.query.limit) || 50;
    res.json(db.getArbHistory(mode, limit));
});

app.get('/api/arb/stats/:mode', (req, res) => {
    const { mode } = req.params;
    res.json(db.getArbStats(mode));
});

// --- Settings ---

app.get('/api/settings', (req, res) => {
    res.json(db.getAllSettings());
});

app.post('/api/settings', (req, res) => {
    for (const [key, value] of Object.entries(req.body)) {
        db.setSetting(key, value);
    }
    res.json(db.getAllSettings());
});

// --- Demo Balance ---

app.get('/api/demo/balance', (req, res) => {
    res.json({ balance: db.getDemoBalance() });
});

app.post('/api/demo/reset', (req, res) => {
    db.resetDemoBalance();
    res.json({ balance: db.getDemoBalance(), message: 'Saldo demo resetado para $10,000.00' });
});

// --- Fee Table ---

app.get('/api/fees', (req, res) => {
    res.json(feeCalculator.getFeeTable());
});

app.post('/api/fees/calculate', (req, res) => {
    const result = feeCalculator.calculateArbProfit(req.body);
    res.json(result);
});

// --- Exchange Info ---

app.get('/api/exchanges/connected', (req, res) => {
    res.json({ exchanges: exchangeConnector.getConnectedExchanges() });
});

// --- Health Check ---

app.get('/api/health', (req, res) => {
    const botStatus = arbBot.getStatus();
    res.json({
        status: 'ok',
        uptime: process.uptime(),
        timestamp: Date.now(),
        server: {
            port: PORT,
            clients: clients.size,
            memoryMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
        },
        bot: {
            running: botStatus.running,
            mode: botStatus.mode,
            strategy: botStatus.strategy,
            totalOps: botStatus.stats?.totalOps || 0
        },
        exchanges: {
            connected: exchangeConnector.getConnectedExchanges(),
            count: exchangeConnector.getConnectedExchanges().length
        },
        coins: {
            active: (db.getSetting('bot_active_coins') || '').split(',').filter(Boolean).length
        }
    });
});

// --- Settings Presets (C2) ---

const PRESETS = {
    conservative: 'bitcoin,ethereum,binancecoin',
    aggressive: 'solana,ripple,cardano,chainlink,polkadot,polygon'
};

app.post('/api/settings/preset', (req, res) => {
    const { preset } = req.body;
    if (!PRESETS[preset]) {
        return res.status(400).json({ error: `Preset inválido. Use: ${Object.keys(PRESETS).join(', ')}` });
    }
    db.setSetting('bot_active_coins', PRESETS[preset]);
    arbBot.updateSettings({ activeCoins: PRESETS[preset].split(',') });
    // Reconnect Binance WS with new coin set
    connectBinanceWs();
    res.json({ preset, activeCoins: PRESETS[preset].split(','), message: `Preset '${preset}' aplicado com sucesso` });
});

// --- Auto-Rebalance Endpoints (E4) ---

app.get('/api/rebalance/pending', (req, res) => {
    res.json(rebalancer.getPendingWithdrawals());
});

app.post('/api/rebalance/cancel/:id', (req, res) => {
    const success = rebalancer.cancelWithdrawal(req.params.id);
    if (success) {
        res.json({ success: true, message: `Saque ${req.params.id} cancelado.` });
    } else {
        res.status(404).json({ success: false, error: 'Saque não encontrado ou janela de cancelamento expirada.' });
    }
});

app.get('/api/rebalance/history', (req, res) => {
    const limit = parseInt(req.query.limit) || 50;
    res.json(db.getWithdrawalHistory(limit));
});

app.get('/api/rebalance/stats', (req, res) => {
    res.json(db.getWithdrawalStats());
});

// --- DB Cleanup ---

app.post('/api/db/cleanup', (req, res) => {
    const keep = parseInt(req.query.keep) || 10000;
    try {
        const result = db.cleanupOldOperations(keep);
        res.json({ success: true, ...result });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/exchanges/balance/:name', async (req, res) => {
    try {
        const balance = await exchangeConnector.getBalance(req.params.name);
        res.json(balance);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
});

// --- CoinGecko Proxy ---

app.get('/api/tickers/:coinId', async (req, res) => {
    const tickers = await fetchGeckoTickers(req.params.coinId);
    res.json(tickers || []);
});

// ============================================
// STARTUP
// ============================================

async function start() {
    // Initialize database
    db.initDatabase();

    // Initialize trading exchanges from .env
    exchangeConnector.initAllFromEnv();

    // Initialize withdrawal-only exchanges from .env (separate keys, suggestion 9)
    exchangeConnector.initAllWithdrawFromEnv();

    // Pre-load markets for authenticated exchanges (required for balance/order calls)
    await exchangeConnector.preloadMarkets();

    // Initialize bot
    arbBot.initBot(broadcast);

    // Initialize auto-rebalancer (suggestion 5+9)
    rebalancer.initRebalancer(broadcast);

    // Clear expired bot state entries on startup
    db.clearExpiredBotState();

    // Start smart rebalancing monitor (checks every 5 min in real mode)
    arbBot.startBalanceMonitor();

    // Start HTTP server FIRST (bind port before any WS streams)
    await new Promise((resolve, reject) => {
        server.listen(PORT, () => {
            console.log(`\n🚀 CryptoArb Server rodando em http://localhost:${PORT}`);
            console.log(`📊 Dashboard: http://localhost:${PORT}`);
            console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
            console.log('');
            resolve();
        });
        server.on('error', reject);
    });

    // Connect to Binance WebSocket (after server is up)
    connectBinanceWs();

    // Start CCXT Pro WebSockets for High Frequency Arbitrage (after server is up)
    startCcxtProStreams();
}

process.on('SIGINT', () => {
    console.log('\n⏹️ Encerrando servidor...');
    if (binanceWs) {
        binanceIntentionalClose = true;
        binanceWs.close();
    }
    // Note: CCXT Pro websockets automatically terminate when process exits.
    db.closeDatabase();
    process.exit(0);
});

start().catch(console.error);
