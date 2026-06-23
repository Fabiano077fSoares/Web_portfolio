/**
 * ============================================
 * CryptoArb — Arbitrage Bot Engine
 * ============================================
 * Automated arbitrage bot that monitors price
 * opportunities, calculates real profitability
 * after fees, and auto-executes trades.
 * ============================================
 */

const { calculateArbProfit, getExchangeFee } = require('./feeCalculator');
const exchangeConnector = require('./exchangeConnector');
const { getConnectedExchanges } = exchangeConnector;
const db = require('./database');
const fs = require('fs');
const path = require('path');

// Lazy-loaded to avoid circular dependency (rebalancer requires arbBot exports)
let rebalancer = null;
function getRebalancer() {
    if (!rebalancer) rebalancer = require('./rebalancer');
    return rebalancer;
}

/** Real-trade audit log path */
const REAL_TRADE_LOG = path.join(__dirname, 'real_trades.log');

/** Execution locks per coin: prevents concurrent trades for the same asset (in-memory, intentional — sub-second lifetime) */
const executionLocks = {};

/** Session loss circuit breaker — configurable via BOT_MAX_SESSION_LOSS_USD env var */
const MAX_SESSION_LOSS_USD = parseFloat(process.env.BOT_MAX_SESSION_LOSS_USD) || 5.00;
let sessionRealLoss = 0;

/** Max trade size cap — prevents dynamic sizing from using too much capital */
const MAX_TRADE_AMOUNT_USD = parseFloat(process.env.BOT_MAX_AMOUNT_USD) || 50;

/**
 * Adaptive profit threshold based on UTC time.
 * During peak market hours (Asia + US), lowers the threshold to capture
 * more opportunities. During slow hours, keeps the configured threshold.
 *
 * UTC schedule:
 *   00–08h → Asian markets peak  (Brasília 21h–05h)
 *   08–13h → European markets    (Brasília 05h–10h)
 *   13–21h → US markets peak     (Brasília 10h–18h)
 *   21–24h → Slow global hours   (Brasília 18h–21h)
 */
function getAdaptiveMinProfit() {
    const configured = botState.minProfitPct;
    const hour = new Date().getUTCHours();
    if ((hour >= 0 && hour < 8) || (hour >= 13 && hour < 21)) {
        return Math.max(0.05, configured * 0.5); // Peak: 50% of configured
    }
    if (hour >= 8 && hour < 13) {
        return Math.max(0.05, configured * 0.7); // European: 70% of configured
    }
    return configured; // Slow hours: full threshold
}

/**
 * Dynamic trade size based on spread size.
 * Larger spreads represent clearer opportunities — use more capital on them.
 * Capped at MAX_TRADE_AMOUNT_USD and order book liquidity (safeAmountUsd).
 */
function getDynamicTradeAmount(spreadPct, baseAmount) {
    if (spreadPct >= 0.5)  return Math.min(baseAmount * 2.5, MAX_TRADE_AMOUNT_USD);
    if (spreadPct >= 0.35) return Math.min(baseAmount * 2.0, MAX_TRADE_AMOUNT_USD);
    if (spreadPct >= 0.25) return Math.min(baseAmount * 1.5, MAX_TRADE_AMOUNT_USD);
    return baseAmount;
}

/** Map CoinGecko IDs to CCXT trading symbols */
const COIN_SYMBOL_MAP = {
    bitcoin: 'BTC/USDT',
    ethereum: 'ETH/USDT',
    binancecoin: 'BNB/USDT',
    solana: 'SOL/USDT',
    ripple: 'XRP/USDT',
    cardano: 'ADA/USDT',
    dogecoin: 'DOGE/USDT',
    polkadot: 'DOT/USDT',
    chainlink: 'LINK/USDT',
    pepe: 'PEPE/USDT',
    dogwifcoin: 'WIF/USDT',
    'injective-protocol': 'INJ/USDT',
    'render-token': 'RENDER/USDT',
    arbitrum: 'ARB/USDT',
    optimism: 'OP/USDT',
    'hedera-hashgraph': 'HBAR/USDT',
    ethena: 'ENA/USDT',
    thorchain: 'RUNE/USDT',
    aptos: 'APT/USDT',
    sui: 'SUI/USDT',
    polygon: 'POL/USDT'
};

/** ============================================
 *  SMART REBALANCING SYSTEM
 *  ============================================ */

/** Cached exchange balances: { exchangeName: { usdt: number, coins: { BTC: number, ... }, lastUpdate: timestamp } } */
const exchangeBalances = {};

/** Rebalancing thresholds */
const REBALANCE_THRESHOLDS = {
    usdtLow: 10,        // Below $10 USDT triggers alert
    usdtCritical: 5,    // Below $5 USDT triggers critical alert
    cryptoLowPct: 25,    // Below 25% of initial allocation triggers alert
    checkIntervalMs: 5 * 60 * 1000  // Check every 5 minutes
};

let balanceMonitorInterval = null;

/** Bot state */
const botState = {
    running: false,
    mode: 'demo',            // 'demo' | 'real'
    strategy: 'spatial',     // Only spatial arbitrage (triangular removed)
    amountUsd: 100,          // Amount per operation
    minProfitPct: 0.3,      // Minimum net profit % to execute
    maxOpsPerHour: 50,       // Max operations per hour (safety)
    activeCoins: ['bitcoin', 'ethereum', 'binancecoin'],
    customDemoFeePct: 0.1,   // Custom fee for demo mode
    lastPrices: {},          // Latest exchange prices
    operationCount: 0,       // Current hour operations
    opsHourStart: Date.now(),// Hour window start for rate limiting
    totalProfit: 0,          // Session total profit
    wsNotify: null           // Function to send WS messages
};

/**
 * Initialize bot with saved settings from DB.
 */
function initBot(wsNotifyFn) {
    botState.wsNotify = wsNotifyFn;

    // Load settings from database
    const settings = db.getAllSettings();

    // SAFETY: Force bot to start STOPPED and in DEMO mode, regardless of DB
    botState.running = false;
    botState.mode = 'demo';

    // Safety sync to database to overwrite any rogue 'real' or 'running' states
    db.setSetting('bot_enabled', 'false');
    db.setSetting('bot_mode', 'demo');

    botState.strategy = 'spatial'; // Triangular removed
    botState.amountUsd = parseFloat(settings.bot_amount_usd) || 100;
    botState.minProfitPct = parseFloat(settings.bot_min_profit_pct) || 0.01;
    botState.maxOpsPerHour = parseInt(process.env.BOT_MAX_OPERATIONS_PER_HOUR) || 50;
    botState.customDemoFeePct = parseFloat(settings.demo_fee_pct) || 0.1;

    if (settings.bot_active_coins) {
        botState.activeCoins = settings.bot_active_coins.split(',');
    }

    // Load session stats
    const stats = db.getArbStats(botState.mode);
    botState.totalProfit = stats.total_profit || 0;

    console.log(`🤖 Bot inicializado [${botState.mode.toUpperCase()}] [${botState.strategy.toUpperCase()}] | Enabled: ${botState.running} | Amount: $${botState.amountUsd} | Min Profit: ${botState.minProfitPct}%`);
}

/**
 * Start the bot.
 */
function startBot(mode) {
    if (mode) {
        botState.mode = mode;
        db.setSetting('bot_mode', mode);
    }
    botState.running = true;
    db.setSetting('bot_enabled', 'true');

    notify('bot_status', {
        running: true,
        mode: botState.mode,
        message: `🤖 Bot de arbitragem ativado [${botState.mode.toUpperCase()}]`
    });

    console.log(`🟢 Bot ATIVADO [${botState.mode.toUpperCase()}]`);
}

/**
 * Stop the bot.
 */
function stopBot() {
    botState.running = false;
    db.setSetting('bot_enabled', 'false');

    notify('bot_status', {
        running: false,
        mode: botState.mode,
        message: '🔴 Bot de arbitragem desativado'
    });

    console.log('🔴 Bot DESATIVADO');
}

/**
 * Update bot settings.
 */
function updateSettings(settings) {
    if (settings.amountUsd !== undefined) {
        botState.amountUsd = parseFloat(settings.amountUsd);
        db.setSetting('bot_amount_usd', botState.amountUsd);
    }
    if (settings.minProfitPct !== undefined) {
        botState.minProfitPct = parseFloat(settings.minProfitPct);
        db.setSetting('bot_min_profit_pct', botState.minProfitPct);
    }
    if (settings.customDemoFeePct !== undefined) {
        botState.customDemoFeePct = parseFloat(settings.customDemoFeePct);
        db.setSetting('demo_fee_pct', botState.customDemoFeePct);
    }
    if (settings.mode !== undefined) {
        botState.mode = settings.mode;
        db.setSetting('bot_mode', settings.mode);
    }
    // Strategy is always 'spatial' (triangular removed)
    if (settings.activeCoins !== undefined) {
        botState.activeCoins = settings.activeCoins;
        db.setSetting('bot_active_coins', settings.activeCoins.join(','));
    }
}

/**
 * Get current bot status for frontend.
 */
function getStatus() {
    const stats = db.getArbStats(botState.mode);

    // Calculate balance based on mode
    let balance, balanceLabel;
    if (botState.mode === 'real') {
        // Sum USDT across all connected exchanges from cached balances
        let totalUsdt = 0;
        for (const [, bal] of Object.entries(exchangeBalances)) {
            totalUsdt += bal.usdt || 0;
        }
        balance = totalUsdt;
        balanceLabel = 'Saldo Real (USDT)';
    } else {
        balance = db.getDemoBalance();
        balanceLabel = 'Saldo Demo';
    }

    const withdrawStats = db.getWithdrawalStats();

    return {
        running: botState.running,
        mode: botState.mode,
        strategy: botState.strategy,
        amountUsd: botState.amountUsd,
        minProfitPct: botState.minProfitPct,
        customDemoFeePct: botState.customDemoFeePct,
        activeCoins: botState.activeCoins,
        circuitBreaker: {
            maxSessionLossUsd: MAX_SESSION_LOSS_USD,
            sessionRealLoss: parseFloat(sessionRealLoss.toFixed(4)),
            triggered: sessionRealLoss >= MAX_SESSION_LOSS_USD
        },
        stats: {
            totalOps: stats.total_ops,
            totalProfit: parseFloat((stats.total_profit || 0).toFixed(4)),
            avgProfitPct: parseFloat((stats.avg_profit_pct || 0).toFixed(4)),
            profitableOps: stats.profitable_ops,
            unprofitableOps: stats.unprofitable_ops,
            estimatedRebalanceCost: parseFloat(((stats.total_ops || 0) * 0.0001).toFixed(4))
        },
        rebalanceStats: {
            totalTransferred: parseFloat((withdrawStats.total_transferred_usd || 0).toFixed(2)),
            totalFees: parseFloat((withdrawStats.total_fees_usd || 0).toFixed(4)),
            completedCount: withdrawStats.completed_count || 0,
            canceledCount: withdrawStats.canceled_count || 0
        },
        balance,
        balanceLabel,
        demoBalance: db.getDemoBalance(),
        connectedExchanges: getConnectedExchanges()
    };
}

/**
 * Process an arbitrage opportunity.
 * Called when the server detects a price difference.
 *
 * @param {Object} opportunity
 * @param {string} opportunity.coinId
 * @param {string} opportunity.coinSymbol
 * @param {string} opportunity.buyExchange
 * @param {number} opportunity.buyPrice
 * @param {string} opportunity.sellExchange
 * @param {number} opportunity.sellPrice
 */
async function processOpportunity(opportunity) {
    if (!botState.running) return null;

    // Check if the coin is active (enabled in dashboard)
    if (!botState.activeCoins.includes(opportunity.coinId)) {
        return null;
    }

    // ============================================
    // EXECUTION LOCK: Prevent concurrent trades for the same coin
    // ============================================
    if (executionLocks[opportunity.coinId]) {
        return null; // Another trade for this coin is in progress
    }
    executionLocks[opportunity.coinId] = true;

    try {
        return await _processOpportunityLocked(opportunity);
    } finally {
        executionLocks[opportunity.coinId] = false;
    }
}

/** Internal locked implementation of processOpportunity */
async function _processOpportunityLocked(opportunity) {
    // SESSION LOSS CIRCUIT BREAKER
    if (botState.mode === 'real' && sessionRealLoss >= MAX_SESSION_LOSS_USD) {
        console.error(`🚨 CIRCUIT BREAKER: Perda de sessão ($${sessionRealLoss.toFixed(4)}) excedeu limite ($${MAX_SESSION_LOSS_USD}). Bot parado.`);
        botState.running = false;
        notify('bot_status', { running: false, mode: botState.mode, message: `🚨 Bot parado automaticamente: perda de sessão atingiu $${sessionRealLoss.toFixed(4)}` });
        return null;
    }

    // Rate limiter: max operations per hour (safety net)
    const now = Date.now();
    if (now - botState.opsHourStart > 3600000) {
        botState.operationCount = 0;
        botState.opsHourStart = now;
    }
    if (botState.operationCount >= botState.maxOpsPerHour) {
        console.warn(`⛔ Rate limit atingido: ${botState.operationCount}/${botState.maxOpsPerHour} ops/hora`);
        return null;
    }

    const { coinId, coinSymbol, buyExchange, buyPrice, sellExchange, sellPrice, safeAmountUsd } = opportunity;

    // Priority 2: Adaptive threshold — reduces minProfitPct during peak market hours
    const adaptiveThreshold = getAdaptiveMinProfit();

    // Priority 3: Dynamic trade size — scales amount based on raw spread magnitude
    const rawSpreadPct = ((sellPrice - buyPrice) / buyPrice) * 100;
    const dynamicAmount = getDynamicTradeAmount(rawSpreadPct, botState.amountUsd);

    // B2: Clamp to order book safe amount if it's tighter than dynamic size
    const tradeAmount = (safeAmountUsd && safeAmountUsd < dynamicAmount) ? safeAmountUsd : dynamicAmount;

    // Calculate profitability
    const useCustomFee = botState.mode === 'demo' ? botState.customDemoFeePct : undefined;
    const calc = calculateArbProfit({
        buyExchange,
        sellExchange,
        buyPrice,
        sellPrice,
        amountUsd: tradeAmount,
        customFeePct: useCustomFee
    });

    // Check if profitable enough (using adaptive threshold)
    if (!calc.profitable || calc.netProfitPct < adaptiveThreshold) {
        return null;
    }

    // Smart Route Prioritization: add rebalance bonus in real mode
    if (botState.mode === 'real') {
        const rebalanceBonus = getRebalanceScore(buyExchange, sellExchange);
        if (rebalanceBonus !== 0) {
            calc._rebalanceBonus = rebalanceBonus;
            calc._adjustedProfitPct = calc.netProfitPct + rebalanceBonus;
            console.log(`   🔄 Rebalance bonus: ${rebalanceBonus > 0 ? '+' : ''}${rebalanceBonus.toFixed(3)}% para rota ${buyExchange}→${sellExchange}`);
        }
    }

    console.log(`\n⚡ OPORTUNIDADE LUCRATIVA DETECTADA:`);
    console.log(`   ${coinSymbol}: Comprar em ${buyExchange} ($${buyPrice}) → Vender em ${sellExchange} ($${sellPrice})`);
    console.log(`   Spread: ${calc.spreadPct}% | Valor: $${tradeAmount} | Taxas: $${calc.totalFeesUsd} | Lucro líq: $${calc.netProfitUsd} (${calc.netProfitPct}%)`);

    // Execute the trade
    try {
        let result;
        if (botState.mode === 'demo') {
            result = await executeDemoTrade(opportunity, calc, tradeAmount);
        } else {
            result = await executeRealTrade(opportunity, calc, tradeAmount);
        }
        return result;
    } catch (error) {
        console.error(`❌ Erro ao executar operação: ${error.message}`);

        // Record failed operation
        db.insertArbOperation({
            mode: botState.mode,
            coinId,
            coinSymbol,
            buyExchange,
            buyPrice,
            sellExchange,
            sellPrice,
            amountUsd: botState.amountUsd,
            buyFeePct: calc.buyFeePct,
            sellFeePct: calc.sellFeePct,
            totalFeesUsd: calc.totalFeesUsd,
            grossProfitUsd: calc.grossProfitUsd,
            netProfitUsd: 0,
            netProfitPct: 0,
            status: 'failed'
        });

        notify('bot_trade', {
            type: 'error',
            message: `❌ Falha na operação: ${error.message}`,
            opportunity,
            calc
        });

        return null;
    }
}

/**
 * Execute a demo trade (simulated).
 */
async function executeDemoTrade(opportunity, calc, tradeAmount) {
    const { coinId, coinSymbol, buyExchange, buyPrice, sellExchange, sellPrice } = opportunity;
    const now = Date.now();

    // Check demo balance
    const balance = db.getDemoBalance();
    if (balance < tradeAmount) {
        console.log(`💰 Saldo demo insuficiente: $${balance.toFixed(2)} < $${tradeAmount}`);
        return null;
    }

    // Record buy trade
    const buyTradeId = db.insertTrade({
        mode: 'demo',
        coinId,
        coinSymbol,
        side: 'buy',
        exchange: buyExchange,
        price: buyPrice,
        amountUsd: tradeAmount,
        quantity: calc.quantityBought,
        feePct: calc.buyFeePct,
        feeUsd: calc.buyFeeUsd,
        timestamp: now
    });

    // Record sell trade
    const sellTradeId = db.insertTrade({
        mode: 'demo',
        coinId,
        coinSymbol,
        side: 'sell',
        exchange: sellExchange,
        price: sellPrice,
        amountUsd: tradeAmount + calc.netProfitUsd,
        quantity: calc.quantityBought,
        feePct: calc.sellFeePct,
        feeUsd: calc.sellFeeUsd,
        timestamp: now + 1
    });

    // Record arbitrage operation
    const opId = db.insertArbOperation({
        mode: 'demo',
        coinId,
        coinSymbol,
        buyExchange,
        buyPrice,
        sellExchange,
        sellPrice,
        amountUsd: tradeAmount,
        buyFeePct: calc.buyFeePct,
        sellFeePct: calc.sellFeePct,
        totalFeesUsd: calc.totalFeesUsd,
        grossProfitUsd: calc.grossProfitUsd,
        netProfitUsd: calc.netProfitUsd,
        netProfitPct: calc.netProfitPct,
        status: 'completed',
        buyTradeId,
        sellTradeId,
        timestamp: now
    });

    // Update demo balance
    const newBalance = balance + calc.netProfitUsd;
    db.updateDemoBalance(newBalance);

    const tradeResult = {
        operationId: opId,
        mode: 'demo',
        coinSymbol,
        buyExchange,
        buyPrice,
        sellExchange,
        sellPrice,
        amountUsd: tradeAmount,
        fees: {
            buyFeePct: calc.buyFeePct,
            sellFeePct: calc.sellFeePct,
            totalFeesUsd: calc.totalFeesUsd
        },
        grossProfitUsd: calc.grossProfitUsd,
        netProfitUsd: calc.netProfitUsd,
        netProfitPct: calc.netProfitPct,
        newBalance,
        timestamp: now
    };

    console.log(`✅ DEMO Trade #${opId} executado! Lucro: $${calc.netProfitUsd.toFixed(4)} (${calc.netProfitPct.toFixed(4)}%) | Saldo: $${newBalance.toFixed(2)}`);

    notify('bot_trade', {
        type: 'success',
        message: `✅ Operação #${opId} executada [DEMO] | Lucro: $${calc.netProfitUsd.toFixed(4)}`,
        ...tradeResult
    });

    return tradeResult;
}

/**
 * Execute a real trade using CCXT.
 */
async function executeRealTrade(opportunity, calc, tradeAmount) {
    const { coinId, coinSymbol, buyExchange, buyPrice, sellExchange, sellPrice } = opportunity;
    const now = Date.now();

    // Resolve the CCXT trading symbol (e.g. 'BTC/USDT') from coinId
    const tradingSymbol = COIN_SYMBOL_MAP[coinId];
    if (!tradingSymbol) {
        throw new Error(`Moeda "${coinId}" não possui símbolo de trading mapeado.`);
    }
    const baseCurrency = tradingSymbol.split('/')[0]; // e.g. 'BTC'

    // Verify exchanges are connected
    const connected = getConnectedExchanges();
    if (!connected.includes(buyExchange.toLowerCase()) || !connected.includes(sellExchange.toLowerCase())) {
        throw new Error(`Exchange(s) não conectada(s): precisa de ${buyExchange} e ${sellExchange}`);
    }

    // ============================================
    // DUAL INVENTORY VALIDATION (Market Neutral)
    // ============================================
    console.log(`🔎 Verificando Inventário Duplo para ${coinSymbol} (${tradingSymbol})...`);

    // Fetch balances concurrently (using cache if fresh)
    const now_time = Date.now();
    const CACHE_TTL = 2000; // 2 seconds (HFT needs fresh data)

    const getBalanceSafe = async (ex) => {
        const cached = exchangeBalances[ex.toLowerCase()];
        if (cached && (now_time - cached.lastUpdate < CACHE_TTL)) {
            return cached.data; // Return the full balance object from cache
        }
        const fresh = await exchangeConnector.getBalance(ex.toLowerCase());
        exchangeBalances[ex.toLowerCase()] = {
            data: fresh,
            usdt: fresh.usdt?.free || 0,
            lastUpdate: Date.now()
        };
        return fresh;
    };

    const [buyExBalance, sellExBalance] = await Promise.all([
        getBalanceSafe(buyExchange),
        getBalanceSafe(sellExchange)
    ]);

    // Validate quote currency available to buy (USDT)
    const quoteAvailable = buyExBalance.usdt?.free || 0;
    if (quoteAvailable < tradeAmount) {
        throw new Error(`Inventário insuficiente: Falta USDT em ${buyExchange} (Tem $${quoteAvailable.toFixed(2)}, precisa $${tradeAmount})`);
    }

    // Validate base currency available to sell (e.g. BTC)
    const baseAvailable = (sellExBalance.all && sellExBalance.all[baseCurrency]) || 0;
    const requiredBase = botState.amountUsd / sellPrice;
    if (baseAvailable < requiredBase) {
        throw new Error(`Inventário insuficiente: Falta ${baseCurrency} em ${sellExchange} (Tem ${baseAvailable.toFixed(6)}, precisa ${requiredBase.toFixed(6)})`);
    }

    console.log(`✅ Inventário Duplo Validado! USDT: $${quoteAvailable.toFixed(2)} | ${baseCurrency}: ${baseAvailable.toFixed(6)}`);

    // ============================================
    // PANIC REVERT COOLDOWN CHECK (persisted in SQLite — survives restarts)
    // ============================================
    const cooldownKey = `${coinId}:${buyExchange}:${sellExchange}`;
    if (db.getBotState('cooldown_' + cooldownKey)) {
        throw new Error(`Cooldown ativo para ${cooldownKey}. Panic Revert recente (persisted).`);
    }

    // Calculate the base quantity to trade
    const buyQuantity = tradeAmount / buyPrice;
    const sellQuantity = requiredBase;

    // ============================================
    // SLIPPAGE-PROTECTED LIMIT ORDERS
    // Uses limit orders instead of market orders to guarantee max price.
    // Buy: max price = VWAP + 0.3% (won't pay more than this)
    // Sell: min price = VWAP - 0.3% (won't sell for less than this)
    // Orders auto-cancel after 5 seconds if not filled.
    // ============================================
    const MAX_SLIPPAGE_PCT = 0.3; // Maximum 0.3% slippage tolerance
    const LIMIT_TIMEOUT_MS = 5000; // 5 seconds to fill

    const maxBuyPrice = buyPrice * (1 + MAX_SLIPPAGE_PCT / 100);
    const minSellPrice = sellPrice * (1 - MAX_SLIPPAGE_PCT / 100);

    console.log(`⚡ Executando ordens IOC SEQUENCIAIS: COMPRA em ${buyExchange} (máx $${maxBuyPrice.toFixed(6)}) → VENDA em ${sellExchange} (mín $${minSellPrice.toFixed(6)})...`);

    let buyOrder, sellOrder;
    try {
        // Step 1: Buy first with price ceiling via IOC (immediate or cancel)
        buyOrder = await exchangeConnector.createIocOrder(
            buyExchange.toLowerCase(), tradingSymbol, 'buy', buyQuantity, maxBuyPrice
        );
        console.log(`   ✅ Compra IOC executada em ${buyExchange}: ${buyOrder.quantity} @ $${buyOrder.price} (limite: $${maxBuyPrice.toFixed(6)})`);
    } catch (buyError) {
        console.warn(`⏹️ Compra IOC não preenchida em ${buyExchange}: ${buyError.message}`);
        console.log(`   ℹ️ Nenhum dinheiro perdido — ordem cancelada automaticamente.`);
        db.setBotState('cooldown_' + cooldownKey, Date.now(), 30000);
        throw new Error(`Compra IOC não preenchida: ${buyError.message}`);
    }

    try {
        // Step 2: Sell only after buy succeeded, with price floor via IOC
        sellOrder = await exchangeConnector.createIocOrder(
            sellExchange.toLowerCase(), tradingSymbol, 'sell', buyOrder.quantity || sellQuantity, minSellPrice
        );
        console.log(`   ✅ Venda IOC executada em ${sellExchange}: ${sellOrder.quantity} @ $${sellOrder.price} (limite: $${minSellPrice.toFixed(6)})`);
    } catch (sellError) {
        console.error(`🚨 Compra OK mas venda IOC não preenchida em ${sellExchange}: ${sellError.message}`);
        // Panic Revert: reverse the buy — use executeUrgent to bypass queue (P1 priority)
        try {
            const { executeUrgent } = require('./apiQueue');
            console.warn(`🛡️ Revertendo compra: vendendo ${buyOrder.quantity} ${baseCurrency} em ${buyExchange} (urgente)...`);
            await executeUrgent(() =>
                exchangeConnector.createOrder(buyExchange.toLowerCase(), tradingSymbol, 'market', 'sell', buyOrder.quantity || buyQuantity)
            );
            console.log(`✅ Reversão (Panic Sell) concluída em ${buyExchange}.`);
        } catch (hedgeError) {
            console.error(`🚨 FATAL: Falha na reversão: ${hedgeError.message}`);
        }
        db.setBotState('cooldown_' + cooldownKey, Date.now(), 30000);
        console.warn(`🕐 Cooldown de 30s ativado para rota ${cooldownKey} (persistido no banco)`);
        throw new Error(`Venda IOC não preenchida após compra: ${sellError.message}`);
    }

    // Calculate actual profit from real order fills
    const actualBuyFee = buyOrder.fee?.cost || calc.buyFeeUsd;
    const actualSellFee = sellOrder.fee?.cost || calc.sellFeeUsd;
    const actualTotalFees = actualBuyFee + actualSellFee;
    const actualGrossProfit = (sellOrder.cost || tradeAmount) - tradeAmount;
    const actualNetProfit = actualGrossProfit - actualTotalFees;
    const actualNetProfitPct = (actualNetProfit / tradeAmount) * 100;

    // ============================================
    // POST-EXECUTION SLIPPAGE VERIFICATION
    // ============================================
    const MAX_ALLOWED_SLIPPAGE_PCT = 0.5; // Maximum 0.5% slippage tolerance
    const buySlippage = buyOrder.price ? ((buyOrder.price - buyPrice) / buyPrice * 100) : 0;
    const sellSlippage = sellOrder.price ? ((sellPrice - sellOrder.price) / sellPrice * 100) : 0;
    if (Math.abs(buySlippage) > MAX_ALLOWED_SLIPPAGE_PCT || Math.abs(sellSlippage) > MAX_ALLOWED_SLIPPAGE_PCT) {
        console.error(`🚨 SLIPPAGE EXCESSIVO: Compra ${buySlippage.toFixed(4)}% | Venda ${sellSlippage.toFixed(4)}% (limite: ${MAX_ALLOWED_SLIPPAGE_PCT}%)`);
        console.error(`🚨 CIRCUIT BREAKER ATIVADO — Bot parado para evitar mais perdas!`);
        botState.running = false;
        notify('bot_status', { running: false, mode: botState.mode, message: `🚨 Bot parado: slippage excessivo detectado (${Math.max(Math.abs(buySlippage), Math.abs(sellSlippage)).toFixed(2)}%)` });
    } else if (Math.abs(buySlippage) > 0.1 || Math.abs(sellSlippage) > 0.1) {
        console.warn(`⚠️ SLIPPAGE DETECTADO: Compra ${buySlippage.toFixed(4)}% | Venda ${sellSlippage.toFixed(4)}%`);
    }

    // Record buy trade
    const buyTradeId = db.insertTrade({
        mode: 'real',
        coinId,
        coinSymbol,
        side: 'buy',
        exchange: buyExchange,
        price: buyOrder.price,
        amountUsd: buyOrder.cost || tradeAmount,
        quantity: buyOrder.quantity,
        feePct: calc.buyFeePct,
        feeUsd: actualBuyFee,
        timestamp: now
    });

    // Record sell trade
    const sellTradeId = db.insertTrade({
        mode: 'real',
        coinId,
        coinSymbol,
        side: 'sell',
        exchange: sellExchange,
        price: sellOrder.price,
        amountUsd: sellOrder.cost || botState.amountUsd,
        quantity: sellOrder.quantity,
        feePct: calc.sellFeePct,
        feeUsd: actualSellFee,
        timestamp: now + 1
    });

    // Record arbitrage operation
    const opId = db.insertArbOperation({
        mode: 'real',
        coinId,
        coinSymbol,
        buyExchange,
        buyPrice: buyOrder.price,
        sellExchange,
        sellPrice: sellOrder.price,
        amountUsd: tradeAmount,
        buyFeePct: calc.buyFeePct,
        sellFeePct: calc.sellFeePct,
        totalFeesUsd: actualTotalFees,
        grossProfitUsd: actualGrossProfit,
        netProfitUsd: actualNetProfit,
        netProfitPct: actualNetProfitPct,
        status: 'completed',
        buyTradeId,
        sellTradeId,
        timestamp: now
    });

    const tradeResult = {
        operationId: opId,
        mode: 'real',
        coinSymbol,
        buyExchange,
        buyPrice: buyOrder.price,
        sellExchange,
        sellPrice: sellOrder.price,
        amountUsd: tradeAmount,
        fees: {
            buyFeeUsd: actualBuyFee,
            sellFeeUsd: actualSellFee,
            totalFeesUsd: actualTotalFees
        },
        grossProfitUsd: actualGrossProfit,
        netProfitUsd: actualNetProfit,
        netProfitPct: actualNetProfitPct,
        timestamp: now
    };

    // Increment operation counter for rate limiter
    botState.operationCount++;

    // Track session losses for circuit breaker
    if (actualNetProfit < 0) {
        sessionRealLoss += Math.abs(actualNetProfit);
        console.warn(`⚠️ Operação com prejuízo. Perda acumulada na sessão: $${sessionRealLoss.toFixed(4)} / $${MAX_SESSION_LOSS_USD}`);
    }

    console.log(`✅ REAL Trade #${opId} executado! Lucro: $${actualNetProfit.toFixed(4)} (${actualNetProfitPct.toFixed(4)}%) | Ops/hora: ${botState.operationCount}/${botState.maxOpsPerHour}`);

    // ============================================
    // REAL-TRADE AUDIT LOG
    // ============================================
    const auditEntry = `[${new Date(now).toISOString()}] OP#${opId} | ${coinSymbol} | BUY ${buyExchange} @$${(buyOrder.price || buyPrice).toFixed(6)} (exp: $${buyPrice.toFixed(6)}, slip: ${buySlippage.toFixed(4)}%) | SELL ${sellExchange} @$${(sellOrder.price || sellPrice).toFixed(6)} (exp: $${sellPrice.toFixed(6)}, slip: ${sellSlippage.toFixed(4)}%) | Fees: $${actualTotalFees.toFixed(4)} | Net: $${actualNetProfit.toFixed(4)} (${actualNetProfitPct.toFixed(4)}%)\n`;
    try {
        fs.appendFileSync(REAL_TRADE_LOG, auditEntry);
    } catch (logErr) {
        console.error(`⚠️ Falha ao gravar log de auditoria: ${logErr.message}`);
    }
    notify('bot_trade', {
        ...tradeResult
    });

    // ============================================
    // UPDATE CACHE IMMEDIATELY (Smart Rebalancing Sync)
    // ============================================
    if (exchangeBalances[buyExchange.toLowerCase()]) {
        exchangeBalances[buyExchange.toLowerCase()].usdt -= (buyOrder.cost || tradeAmount);
        exchangeBalances[buyExchange.toLowerCase()].lastUpdate = Date.now();
    }
    if (exchangeBalances[sellExchange.toLowerCase()]) {
        exchangeBalances[sellExchange.toLowerCase()].usdt += (sellOrder.cost || tradeAmount) - actualTotalFees;
        exchangeBalances[sellExchange.toLowerCase()].lastUpdate = Date.now();
    }

    return tradeResult;
}

// Triangular arbitrage has been removed from the bot.

/**
 * Send notification to frontend via WebSocket.
 */
function notify(type, data) {
    if (botState.wsNotify) {
        botState.wsNotify(type, data);
    }
}

/**
 * Get bot state (for external access).
 */
function getBotState() {
    return { ...botState, wsNotify: undefined };
}

// ============================================
// SMART REBALANCING SYSTEM — FUNCTIONS
// ============================================

/**
 * Check balances on all connected exchanges.
 * Detects imbalances and sends alerts via WebSocket.
 */
async function checkBalances() {
    if (botState.mode !== 'real') return; // Only in real mode

    const connected = getConnectedExchanges();
    if (!connected.length) return;

    console.log(`\n🔄 [REBALANCE] Verificando saldos em ${connected.length} exchanges...`);

    const alerts = [];
    const CACHE_TTL = 30000; // 30s — reuse cached balance if fresh enough

    for (const exchangeName of connected) {
        try {
            // Reuse cached balance if updated recently (e.g. by a trade)
            const cached = exchangeBalances[exchangeName];
            let balance, usdtFree;
            if (cached && cached.lastUpdate && (Date.now() - cached.lastUpdate < CACHE_TTL)) {
                usdtFree = cached.usdt || 0;
                balance = null; // skip fetch
            } else {
                balance = await exchangeConnector.getBalance(exchangeName);
                usdtFree = balance?.usdt?.free || 0;
            }

            // Extract coin balances
            const coins = {};
            if (balance.all) {
                for (const [coin, amount] of Object.entries(balance.all)) {
                    if (coin !== 'USDT' && amount > 0) {
                        coins[coin] = amount;
                    }
                }
            }

            // Cache the balance
            exchangeBalances[exchangeName] = {
                usdt: usdtFree,
                coins,
                lastUpdate: Date.now()
            };

            console.log(`   ${exchangeName}: $${usdtFree.toFixed(2)} USDT | Coins: ${Object.keys(coins).join(', ') || 'nenhuma'}`);

            // Check USDT thresholds
            if (usdtFree < REBALANCE_THRESHOLDS.usdtCritical) {
                alerts.push({
                    level: 'critical',
                    exchange: exchangeName,
                    asset: 'USDT',
                    available: usdtFree,
                    message: `🚨 CRÍTICO: ${exchangeName} com apenas $${usdtFree.toFixed(2)} USDT. Necessário rebalancear urgentemente!`
                });
            } else if (usdtFree < REBALANCE_THRESHOLDS.usdtLow) {
                alerts.push({
                    level: 'warning',
                    exchange: exchangeName,
                    asset: 'USDT',
                    available: usdtFree,
                    message: `⚠️ AVISO: ${exchangeName} com apenas $${usdtFree.toFixed(2)} USDT. Considere rebalancear.`
                });
            }
        } catch (err) {
            console.warn(`   ⚠️ Falha ao consultar ${exchangeName}: ${err.message}`);
        }
    }

    // Generate rebalance instructions and trigger auto-rebalancer if enabled
    if (alerts.length > 0) {
        const instructions = getRebalanceInstructions();
        console.log(`\n🔔 [REBALANCE] ${alerts.length} alerta(s) de saldo detectado(s)!`);

        notify('rebalance_alert', {
            alerts,
            instructions,
            balances: { ...exchangeBalances },
            timestamp: Date.now()
        });

        // Trigger auto-rebalancer (only acts if REBALANCE_ENABLED=true in .env)
        try {
            await getRebalancer().checkAndRebalance(exchangeBalances);
        } catch (rErr) {
            console.warn(`[REBALANCE] Erro no auto-rebalanceamento: ${rErr.message}`);
        }
    } else {
        console.log(`   ✅ Todos os saldos dentro dos limites.`);
    }

    return { balances: exchangeBalances, alerts };
}

/**
 * Generate human-readable rebalance instructions.
 * Analyzes all exchange balances and suggests optimal transfers.
 */
function getRebalanceInstructions() {
    const instructions = [];
    const exchanges = Object.entries(exchangeBalances);

    if (exchanges.length < 2) return instructions;

    // Find exchanges with excess USDT and those that need USDT
    const avgUsdt = exchanges.reduce((sum, [, b]) => sum + b.usdt, 0) / exchanges.length;

    const excessExchanges = exchanges.filter(([, b]) => b.usdt > avgUsdt * 1.3).sort((a, b) => b[1].usdt - a[1].usdt);
    const deficitExchanges = exchanges.filter(([, b]) => b.usdt < REBALANCE_THRESHOLDS.usdtLow).sort((a, b) => a[1].usdt - b[1].usdt);

    for (const [deficitEx, deficitBal] of deficitExchanges) {
        if (excessExchanges.length === 0) break;

        const [excessEx, excessBal] = excessExchanges[0];
        const transferAmount = Math.min(
            excessBal.usdt - avgUsdt,     // Don't take more than excess
            avgUsdt - deficitBal.usdt      // Don't give more than needed
        );

        if (transferAmount > 2) { // Only suggest if > $2 (worth the fee)
            instructions.push({
                from: excessEx,
                to: deficitEx,
                asset: 'USDT',
                amount: Math.round(transferAmount * 100) / 100,
                network: 'BEP-20 (BSC)',
                estimatedFee: 0.10,
                message: `Transferir $${transferAmount.toFixed(2)} USDT de ${excessEx} → ${deficitEx} (rede BEP-20, taxa ~$0.10)`
            });
        }
    }

    return instructions;
}

/**
 * Score an opportunity based on how much it helps rebalance.
 * Higher score = this trade helps rebalance depleted exchanges.
 * Returns a bonus (0 to 0.05%) to add to the profit calculation for prioritization.
 */
function getRebalanceScore(buyExchange, sellExchange) {
    if (Object.keys(exchangeBalances).length < 2) return 0;

    const buyBal = exchangeBalances[buyExchange.toLowerCase()];
    const sellBal = exchangeBalances[sellExchange.toLowerCase()];

    if (!buyBal || !sellBal) return 0;

    let score = 0;

    // If the buy exchange has lots of USDT → good (we're using it)
    if (buyBal.usdt > REBALANCE_THRESHOLDS.usdtLow * 2) {
        score += 0.01;
    }

    // If the sell exchange has low USDT → good (selling gives it USDT)
    if (sellBal.usdt < REBALANCE_THRESHOLDS.usdtLow) {
        score += 0.03; // Strong preference: this trade rebalances!
    }

    // If the buy exchange has low USDT → bad (we'd deplete it further)
    if (buyBal.usdt < REBALANCE_THRESHOLDS.usdtCritical) {
        score -= 0.02;
    }

    return score;
}

/**
 * Start the periodic balance monitoring.
 * Should be called once after bot initialization.
 */
function startBalanceMonitor() {
    if (balanceMonitorInterval) {
        clearInterval(balanceMonitorInterval);
    }

    // Initial check after 30 seconds (give exchanges time to connect)
    setTimeout(() => {
        checkBalances().catch(err => console.error(`[REBALANCE] Erro na verificação inicial: ${err.message}`));
    }, 30000);

    // Periodic check every 5 minutes
    balanceMonitorInterval = setInterval(() => {
        checkBalances().catch(err => console.error(`[REBALANCE] Erro na verificação periódica: ${err.message}`));
    }, REBALANCE_THRESHOLDS.checkIntervalMs);

    console.log(`🔄 [REBALANCE] Monitor de saldos ativado (intervalo: ${REBALANCE_THRESHOLDS.checkIntervalMs / 1000}s)`);
}

/**
 * Get current cached balances for the dashboard.
 */
function getExchangeBalances() {
    return { ...exchangeBalances };
}

module.exports = {
    initBot,
    startBot,
    stopBot,
    updateSettings,
    getStatus,
    processOpportunity,
    getBotState,
    startBalanceMonitor,
    checkBalances,
    getExchangeBalances,
    getRebalanceInstructions
};

