/**
 * ============================================
 * CryptoArb — Exchange Connector (CCXT)
 * ============================================
 * Unified interface for connecting to multiple
 * cryptocurrency exchanges via the CCXT library.
 * ============================================
 */

const ccxt = require('ccxt');
const ccxtpro = ccxt.pro;
const apiQueue = require('./apiQueue');

/**
 * Stores initialized CCXT instances (REST) — spot trading only.
 * Key: Exchange Name (e.g., 'Binance', 'Bybit')
 */
const REST_INSTANCES = {};

/**
 * Stores initialized CCXT Pro instances (WebSocket).
 * Key: Exchange Name
 */
const WS_INSTANCES = {};

/**
 * Stores initialized CCXT instances for WITHDRAWAL only.
 * These use separate API keys with withdraw permission only.
 * Key: Exchange Name
 */
const WITHDRAW_INSTANCES = {};

/** Supported exchanges and their CCXT class names */
const SUPPORTED_EXCHANGES = {
    binance: 'binance',
    bybit: 'bybit',
    kraken: 'kraken',
    okx: 'okx',
    kucoin: 'kucoin',
    gate: 'gateio',
    mexc: 'mexc',
    bitget: 'bitget',
    htx: 'htx',
    whitebit: 'whitebit',
    xt: 'xt',
    bitrue: 'bitrue',
    digifinex: 'digifinex',
    lbank: 'lbank',
    poloniex: 'poloniex'
};

/** COIN_MAP: maps CoinGecko IDs to trading symbols */
const COIN_SYMBOLS = {
    bitcoin: 'BTC/USDT',
    ethereum: 'ETH/USDT',
    binancecoin: 'BNB/USDT',
    solana: 'SOL/USDT',
    ripple: 'XRP/USDT',
    cardano: 'ADA/USDT',
    dogecoin: 'DOGE/USDT',
    polkadot: 'DOT/USDT'
};

/**
 * Initialize an exchange connection.
 * @param {string} name - Exchange name (lowercase)
 * @param {string} apiKey - API key
 * @param {string} secret - API secret
 * @param {string} [password] - Passphrase (for OKX, KuCoin)
 * @returns {Object} CCXT exchange instance
 */
function initExchange(name, apiKey, secret, password) {
    const exchangeId = name.toLowerCase();
    const ccxtName = SUPPORTED_EXCHANGES[exchangeId];
    if (!ccxtName) {
        throw new Error(`Exchange "${name}" não suportada. Suportadas: ${Object.keys(SUPPORTED_EXCHANGES).join(', ')}`);
    }

    const config = {
        enableRateLimit: true,
        timeout: 30000, // 30 second timeout for all REST API calls
        options: {
            defaultType: 'spot',
            adjustForTimeDifference: true
        }
    };

    if (apiKey && secret) {
        config.apiKey = apiKey;
        config.secret = secret;
    }

    if (password) {
        config.password = password;
    }

    // Disable CCXT referral codes
    config.options.builderFee = false;

    const ExchangeClass = ccxt[ccxtName];
    if (!ExchangeClass) {
        throw new Error(`Classe CCXT "${ccxtName}" não encontrada`);
    }

    // Initialize REST instance
    REST_INSTANCES[exchangeId] = new ExchangeClass(config);

    // Initialize WebSocket instance if available in ccxt.pro
    if (ccxtpro[ccxtName]) {
        const WsExchangeClass = ccxtpro[ccxtName];
        WS_INSTANCES[exchangeId] = new WsExchangeClass(config);
        console.log(`✅ Exchange ${name} inicializada (REST + WS)`);
    } else {
        console.log(`✅ Exchange ${name} inicializada (Apenas REST)`);
    }

    return REST_INSTANCES[exchangeId];
}

/**
 * Initialize a withdrawal-only exchange instance.
 * Uses separate API keys with withdraw permission only.
 * @param {string} name - Exchange name (lowercase)
 * @param {string} withdrawKey - Withdrawal-only API key
 * @param {string} withdrawSecret - Withdrawal-only API secret
 */
function initWithdrawExchange(name, withdrawKey, withdrawSecret) {
    const exchangeId = name.toLowerCase();
    const ccxtName = SUPPORTED_EXCHANGES[exchangeId];
    if (!ccxtName) throw new Error(`Exchange "${name}" não suportada para saque`);

    const ExchangeClass = ccxt[ccxtName];
    if (!ExchangeClass) throw new Error(`Classe CCXT "${ccxtName}" não encontrada`);

    WITHDRAW_INSTANCES[exchangeId] = new ExchangeClass({
        apiKey: withdrawKey,
        secret: withdrawSecret,
        enableRateLimit: true,
        timeout: 30000,
        options: { defaultType: 'spot' }
    });

    console.log(`✅ Exchange ${name} inicializada para SAQUE (chave separada)`);
    return WITHDRAW_INSTANCES[exchangeId];
}

/**
 * Initialize all withdrawal instances from environment variables.
 * Looks for *_WITHDRAW_KEY and *_WITHDRAW_SECRET pairs.
 */
function initAllWithdrawFromEnv() {
    const envMapping = {
        binance: { key: 'BINANCE_WITHDRAW_KEY', secret: 'BINANCE_WITHDRAW_SECRET' },
        bybit:   { key: 'BYBIT_WITHDRAW_KEY',   secret: 'BYBIT_WITHDRAW_SECRET' },
        kraken:  { key: 'KRAKEN_WITHDRAW_KEY',  secret: 'KRAKEN_WITHDRAW_SECRET' },
        okx:     { key: 'OKX_WITHDRAW_KEY',     secret: 'OKX_WITHDRAW_SECRET' },
        kucoin:  { key: 'KUCOIN_WITHDRAW_KEY',  secret: 'KUCOIN_WITHDRAW_SECRET' },
        gate:    { key: 'GATEIO_WITHDRAW_KEY',  secret: 'GATEIO_WITHDRAW_SECRET' },
        mexc:    { key: 'MEXC_WITHDRAW_KEY',    secret: 'MEXC_WITHDRAW_SECRET' },
        bitget:  { key: 'BITGET_WITHDRAW_KEY',  secret: 'BITGET_WITHDRAW_SECRET' },
        htx:     { key: 'HTX_WITHDRAW_KEY',     secret: 'HTX_WITHDRAW_SECRET' },
        whitebit:{ key: 'WHITEBIT_WITHDRAW_KEY',secret: 'WHITEBIT_WITHDRAW_SECRET' },
        poloniex:{ key: 'POLONIEX_WITHDRAW_KEY',secret: 'POLONIEX_WITHDRAW_SECRET' }
    };

    const initialized = [];
    for (const [name, env] of Object.entries(envMapping)) {
        const key = process.env[env.key];
        const secret = process.env[env.secret];
        if (key && secret) {
            try {
                initWithdrawExchange(name, key, secret);
                initialized.push(name);
            } catch (e) {
                console.error(`❌ Erro ao inicializar saque ${name}: ${e.message}`);
            }
        }
    }

    if (initialized.length > 0) {
        console.log(`✅ Exchanges com saque configurado: ${initialized.join(', ')}`);
    }
    return initialized;
}

/**
 * Get withdrawal-capable exchange instance.
 */
function getWithdrawExchange(name) {
    return WITHDRAW_INSTANCES[name.toLowerCase()] || null;
}

/**
 * Get list of exchanges that have withdrawal keys configured.
 */
function getWithdrawEnabledExchanges() {
    return Object.keys(WITHDRAW_INSTANCES);
}

/**
 * Perform a USDT withdrawal to a pre-whitelisted address.
 * Security: destination must be in ALLOWED_DESTINATIONS (validated by caller in rebalancer.js).
 *
 * @param {string} exchangeName
 * @param {number} amount - USD amount to withdraw
 * @param {string} destAddress - Pre-whitelisted destination address
 * @param {string} network - e.g. 'TRC20', 'BEP20', 'MATIC'
 * @returns {Promise<{txId, fee, status}>}
 */
async function performWithdrawal(exchangeName, amount, destAddress, network) {
    const exchange = getWithdrawExchange(exchangeName);
    if (!exchange) throw new Error(`Exchange ${exchangeName} não tem chave de saque configurada`);

    try {
        const result = await exchange.withdraw('USDT', amount, destAddress, undefined, { network });
        return {
            txId: result.id || result.txid || null,
            fee: result.fee?.cost || 0,
            status: result.status || 'pending'
        };
    } catch (e) {
        throw new Error(`Erro ao sacar de ${exchangeName}: ${e.message}`);
    }
}

/**
 * Initialize all exchanges from environment variables.
 */
function initAllFromEnv() {
    const envMapping = {
        binance: { key: 'BINANCE_API_KEY', secret: 'BINANCE_API_SECRET' },
        bybit: { key: 'BYBIT_API_KEY', secret: 'BYBIT_API_SECRET' },
        kraken: { key: 'KRAKEN_API_KEY', secret: 'KRAKEN_API_SECRET' },
        okx: { key: 'OKX_API_KEY', secret: 'OKX_API_SECRET', pass: 'OKX_PASSPHRASE' },
        kucoin: { key: 'KUCOIN_API_KEY', secret: 'KUCOIN_API_SECRET', pass: 'KUCOIN_PASSPHRASE' },
        gate: { key: 'GATEIO_API_KEY', secret: 'GATEIO_API_SECRET' },
        mexc: { key: 'MEXC_API_KEY', secret: 'MEXC_API_SECRET' },
        bitget: { key: 'BITGET_API_KEY', secret: 'BITGET_API_SECRET', pass: 'BITGET_PASSPHRASE' },
        htx: { key: 'HTX_API_KEY', secret: 'HTX_API_SECRET' },
        whitebit: { key: 'WHITEBIT_API_KEY', secret: 'WHITEBIT_API_SECRET' },
        xt: { key: 'XT_API_KEY', secret: 'XT_API_SECRET' },
        bitrue: { key: 'BITRUE_API_KEY', secret: 'BITRUE_API_SECRET' },
        digifinex: { key: 'DIGIFINEX_API_KEY', secret: 'DIGIFINEX_API_SECRET' },
        lbank: { key: 'LBANK_API_KEY', secret: 'LBANK_API_SECRET' },
        poloniex: { key: 'POLONIEX_API_KEY', secret: 'POLONIEX_API_SECRET' }
    };

    const initialized = [];

    for (const [name, env] of Object.entries(envMapping)) {
        const apiKey = process.env[env.key];
        const apiSecret = process.env[env.secret];
        const passphrase = env.pass ? process.env[env.pass] : undefined;

        if (apiKey && apiSecret) {
            try {
                initExchange(name, apiKey, apiSecret, passphrase);
                initialized.push(name);
            } catch (e) {
                console.error(`❌ Erro ao inicializar ${name}:`, e.message);
            }
        }
    }

    if (initialized.length === 0) {
        console.log('ℹ️ Nenhuma exchange configurada com chaves API. Use o modo Demo ou configure o .env');
    } else {
        console.log(`✅ Exchanges ativas: ${initialized.join(', ')}`);
    }

    return initialized;
}

/**
 * Pre-load markets for all connected exchanges.
 * Must be called before any private API call (fetchBalance, createOrder).
 */
async function preloadMarkets() {
    const connected = Object.keys(REST_INSTANCES);
    console.log(`📦 Pré-carregando mercados para ${connected.length} exchanges...`);

    for (const name of connected) {
        try {
            await REST_INSTANCES[name].loadMarkets();
            console.log(`   ✅ ${name}: mercados carregados`);
        } catch (e) {
            console.warn(`   ⚠️ ${name}: falha ao carregar mercados: ${e.message}`);
        }
    }
    console.log(`📦 Pré-carregamento concluído.`);
}

/**
 * Get REST exchange instance.
 */
function getExchange(name) {
    return REST_INSTANCES[name.toLowerCase()] || null;
}

/**
 * Get list of connected exchanges.
 */
function getConnectedExchanges() {
    return Object.keys(REST_INSTANCES);
}

/**
 * Gets the WS instance for a given exchange name.
 */
function getWsExchange(exchangeName) {
    return WS_INSTANCES[exchangeName.toLowerCase()] || null;
}

/**
 * Get real balance from an exchange.
 * @param {string} exchangeName
 * @returns {Promise<Object>} Balance info { free, used, total } for USDT
 */
async function getBalance(exchangeName) {
    const exchange = getExchange(exchangeName);
    if (!exchange) throw new Error(`Exchange ${exchangeName} não conectada`);

    try {
        // Race against a 30s timeout to avoid hanging forever
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`Timeout ao buscar saldo de ${exchangeName} (30s)`)), 30000)
        );
        const balance = await Promise.race([
            exchange.fetchBalance(),
            timeoutPromise
        ]);
        return {
            usdt: {
                free: balance.free?.USDT || 0,
                used: balance.used?.USDT || 0,
                total: balance.total?.USDT || 0
            },
            all: balance.total
        };
    } catch (e) {
        throw new Error(`Erro ao buscar saldo de ${exchangeName}: ${e.message}`);
    }
}

/**
 * Create a market order on an exchange.
 * @param {string} exchangeName
 * @param {string} symbol - Trading symbol (e.g. 'BTC/USDT')
 * @param {string} type - Order type (e.g., 'market', 'limit')
 * @param {string} side - 'buy' or 'sell'
 * @param {number} amount - Base currency amount
 * @param {number} [price] - Price for limit orders
 * @returns {Promise<Object>} Order result
 */
async function createOrder(exchangeName, symbol, type, side, amount, price = undefined) {
    const exchange = getExchange(exchangeName);
    if (!exchange) throw new Error(`Exchange ${exchangeName} não conectada`);

    try {
        let order;
        if (type === 'market') {
            if (side === 'buy') {
                // Some exchanges (Bitget, OKX) require a price param for market buys
                // to calculate the total cost to spend (amount * price).
                // We fetch the current ask price and pass it as the price parameter.
                if (exchange.id === 'bitget' || exchange.id === 'okx') {
                    const ticker = await exchange.fetchTicker(symbol);
                    const askPrice = ticker.ask || ticker.last;
                    order = await exchange.createMarketBuyOrder(symbol, amount, askPrice);
                } else {
                    order = await exchange.createMarketBuyOrder(symbol, amount);
                }
            } else {
                order = await exchange.createMarketSellOrder(symbol, amount);
            }
        } else if (type === 'limit') {
            if (!price) throw new Error('Preço é obrigatório para ordens limit');
            order = await exchange.createLimitOrder(symbol, side, amount, price);
        } else {
            throw new Error(`Tipo de ordem ${type} não suportado`);
        }

        return {
            orderId: order.id,
            exchange: exchangeName,
            symbol,
            side,
            price: order.average || order.price || price,
            quantity: order.filled || order.amount,
            cost: order.cost || (order.filled * (order.average || price)),
            fee: order.fee || { cost: 0, currency: 'USDT' },
            status: order.status,
            timestamp: order.timestamp || Date.now()
        };
    } catch (e) {
        throw new Error(`Erro ao criar ordem ${side} em ${exchangeName}: ${e.message}`);
    }
}

/**
 * Create an IOC (Immediate-or-Cancel) order.
 * Executes immediately against available liquidity; cancels any unfilled remainder.
 * Falls back to createLimitOrderWithTimeout (2s) if exchange doesn't support IOC.
 *
 * @param {string} exchangeName
 * @param {string} symbol - Trading symbol (e.g. 'BTC/USDT')
 * @param {string} side - 'buy' or 'sell'
 * @param {number} amount - Base currency amount
 * @param {number} limitPrice - Max price for buy / min price for sell
 * @returns {Promise<Object>} Order result
 */
async function createIocOrder(exchangeName, symbol, side, amount, limitPrice) {
    return apiQueue.enqueue(exchangeName, apiQueue.PRIORITY.HIGH, async () => {
        const exchange = getExchange(exchangeName);
        if (!exchange) throw new Error(`Exchange ${exchangeName} não conectada`);

        try {
            // Attempt IOC order
            const order = await exchange.createOrder(symbol, 'limit', side, amount, limitPrice, {
                timeInForce: 'IOC'
            });

            const filled = order.filled || 0;
            if (filled === 0) {
                throw new Error(`IOC não preenchida (sem liquidez ao preço ${limitPrice})`);
            }

            return {
                orderId: order.id,
                exchange: exchangeName,
                symbol,
                side,
                price: order.average || order.price || limitPrice,
                quantity: order.filled || order.amount,
                cost: order.cost || (order.filled * (order.average || limitPrice)),
                fee: order.fee || { cost: 0, currency: 'USDT' },
                status: filled < amount ? 'partial' : 'closed',
                timestamp: order.timestamp || Date.now()
            };
        } catch (iocErr) {
            // If IOC not supported by this exchange, fall back to 2s limit order
            if (iocErr.message.includes('not supported') || iocErr.message.includes('IOC') ||
                iocErr.message.includes('timeInForce') || iocErr.message.includes('InvalidOrder')) {
                console.warn(`[IOC] ${exchangeName} não suporta IOC — fallback para limit (2s): ${iocErr.message}`);
                return createLimitOrderWithTimeout(exchangeName, symbol, side, amount, limitPrice, 2000);
            }
            throw iocErr;
        }
    });
}

/**
 * Create a LIMIT order with automatic timeout and cancellation.
 * Places a limit order at the specified price and waits for it to fill.
 * If not filled within timeoutMs, the order is cancelled.
 *
 * @param {string} exchangeName
 * @param {string} symbol - Trading symbol (e.g. 'BTC/USDT')
 * @param {string} side - 'buy' or 'sell'
 * @param {number} amount - Base currency amount
 * @param {number} limitPrice - Maximum price for buy, minimum price for sell
 * @param {number} [timeoutMs=5000] - Time to wait for fill before cancelling
 * @returns {Promise<Object>} Order result (same format as createOrder)
 * @throws {Error} If order is not filled within timeout or fails
 */
async function createLimitOrderWithTimeout(exchangeName, symbol, side, amount, limitPrice, timeoutMs = 5000) {
    const exchange = getExchange(exchangeName);
    if (!exchange) throw new Error(`Exchange ${exchangeName} não conectada`);

    let order;
    try {
        order = await exchange.createLimitOrder(symbol, side, amount, limitPrice);
    } catch (e) {
        throw new Error(`Erro ao criar ordem limit ${side} em ${exchangeName}: ${e.message}`);
    }

    const orderId = order.id;
    const startTime = Date.now();
    const pollIntervalMs = 800; // Check every 800ms

    // Poll for order fill status
    while (Date.now() - startTime < timeoutMs) {
        await new Promise(resolve => setTimeout(resolve, pollIntervalMs));

        try {
            const status = await exchange.fetchOrder(orderId, symbol);

            if (status.status === 'closed') {
                // Order fully filled
                return {
                    orderId: status.id,
                    exchange: exchangeName,
                    symbol,
                    side,
                    price: status.average || status.price || limitPrice,
                    quantity: status.filled || status.amount,
                    cost: status.cost || (status.filled * (status.average || limitPrice)),
                    fee: status.fee || { cost: 0, currency: 'USDT' },
                    status: 'closed',
                    timestamp: status.timestamp || Date.now()
                };
            }

            if (status.status === 'canceled' || status.status === 'cancelled' || status.status === 'rejected' || status.status === 'expired') {
                throw new Error(`Ordem limit ${side} em ${exchangeName} foi ${status.status} pela exchange`);
            }

            // If partially filled and timeout is near, accept partial fill
            if (status.filled > 0 && (Date.now() - startTime) > timeoutMs * 0.8) {
                // Cancel remainder and accept partial
                try { await exchange.cancelOrder(orderId, symbol); } catch (_) { /* ignore */ }
                return {
                    orderId: status.id,
                    exchange: exchangeName,
                    symbol,
                    side,
                    price: status.average || status.price || limitPrice,
                    quantity: status.filled,
                    cost: status.cost || (status.filled * (status.average || limitPrice)),
                    fee: status.fee || { cost: 0, currency: 'USDT' },
                    status: 'partial',
                    timestamp: status.timestamp || Date.now()
                };
            }

            // Still open, keep polling...
        } catch (fetchErr) {
            // If fetchOrder fails (some exchanges don't support it well),
            // wait a bit more and try again
            if (Date.now() - startTime >= timeoutMs) break;
        }
    }

    // Timeout reached — cancel the order
    try {
        await exchange.cancelOrder(orderId, symbol);
    } catch (cancelErr) {
        // Check if it was filled in the meantime
        try {
            const finalStatus = await exchange.fetchOrder(orderId, symbol);
            if (finalStatus.status === 'closed') {
                return {
                    orderId: finalStatus.id,
                    exchange: exchangeName,
                    symbol,
                    side,
                    price: finalStatus.average || finalStatus.price || limitPrice,
                    quantity: finalStatus.filled || finalStatus.amount,
                    cost: finalStatus.cost || (finalStatus.filled * (finalStatus.average || limitPrice)),
                    fee: finalStatus.fee || { cost: 0, currency: 'USDT' },
                    status: 'closed',
                    timestamp: finalStatus.timestamp || Date.now()
                };
            }
        } catch (_) { /* ignore */ }
    }

    throw new Error(`Ordem limit ${side} em ${exchangeName} não preenchida em ${timeoutMs / 1000}s — cancelada (preço limite: $${limitPrice.toFixed(6)})`);
}

/**
 * Fetch real fees from an exchange via CCXT.
 * @param {string} exchangeName
 * @param {string} symbol - Trading symbol (e.g. 'BTC/USDT')
 * @returns {Promise<Object>} { maker, taker }
 */
async function getExchangeFees(exchangeName, symbol) {
    const exchange = getExchange(exchangeName);
    if (!exchange) return null;

    try {
        await exchange.loadMarkets();
        const market = exchange.market(symbol);
        return {
            maker: (market.maker || 0.001) * 100, // Convert to percentage
            taker: (market.taker || 0.001) * 100
        };
    } catch (e) {
        return null;
    }
}

module.exports = {
    SUPPORTED_EXCHANGES,
    COIN_SYMBOLS,
    initExchange,
    initAllFromEnv,
    initWithdrawExchange,
    initAllWithdrawFromEnv,
    preloadMarkets,
    getExchange,
    getConnectedExchanges,
    getWsExchange,
    getWithdrawExchange,
    getWithdrawEnabledExchanges,
    getBalance,
    createOrder,
    createIocOrder,
    createLimitOrderWithTimeout,
    performWithdrawal,
    getExchangeFees
};
