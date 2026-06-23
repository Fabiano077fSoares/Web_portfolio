/**
 * ============================================
 * CryptoArb — Fee Calculator Module
 * ============================================
 * Calculates real exchange fees and determines
 * arbitrage profitability after all costs.
 * ============================================
 */

/**
 * Real exchange spot trading fees (taker fees).
 * Source: Official exchange fee pages (Feb 2025).
 * These are BASE TIER (VIP 0 / non-VIP) fees.
 * The bot uses TAKER fees since arb trades need
 * immediate execution (market orders).
 */
const EXCHANGE_FEES = {
    // Exchange name (lowercase) -> { maker%, taker%, label }
    // Updated Feb 2026 — Base tier (VIP 0) taker fees for spot market orders
    'binance': { maker: 0.10, taker: 0.10, label: 'Binance' },
    'bybit': { maker: 0.10, taker: 0.10, label: 'Bybit' },
    'kraken': { maker: 0.16, taker: 0.26, label: 'Kraken' },
    'gate': { maker: 0.10, taker: 0.10, label: 'Gate.io' },
    'gate.io': { maker: 0.10, taker: 0.10, label: 'Gate.io' },
    'gateio': { maker: 0.10, taker: 0.10, label: 'Gate.io' },
    'kucoin': { maker: 0.10, taker: 0.10, label: 'KuCoin' },
    'mexc': { maker: 0.00, taker: 0.05, label: 'MEXC' },
    'okx': { maker: 0.08, taker: 0.10, label: 'OKX' },
    'bitmart': { maker: 0.25, taker: 0.25, label: 'BitMart' },
    'bitget': { maker: 0.10, taker: 0.10, label: 'Bitget' },
    'htx': { maker: 0.20, taker: 0.20, label: 'HTX (Huobi)' },
    'huobi': { maker: 0.20, taker: 0.20, label: 'HTX (Huobi)' },
    'coinbase': { maker: 0.40, taker: 0.60, label: 'Coinbase' },
    'bitstamp': { maker: 0.30, taker: 0.40, label: 'Bitstamp' },
    'poloniex': { maker: 0.00, taker: 0.00, label: 'Poloniex' },
    'bitfinex': { maker: 0.10, taker: 0.20, label: 'Bitfinex' },
    'btcc': { maker: 0.10, taker: 0.10, label: 'BTCC' },
    'biconomy.com': { maker: 0.10, taker: 0.10, label: 'Biconomy' },
    'pionex': { maker: 0.05, taker: 0.05, label: 'Pionex' },
    'coinw': { maker: 0.10, taker: 0.10, label: 'CoinW' },
    'azbit': { maker: 0.10, taker: 0.10, label: 'Azbit' },
    'websea': { maker: 0.10, taker: 0.10, label: 'Websea' },
    'fameex': { maker: 0.10, taker: 0.10, label: 'FameEX' },
    'kcex': { maker: 0.10, taker: 0.10, label: 'KCEX' },
    'coinstore': { maker: 0.10, taker: 0.10, label: 'Coinstore' },
    'coinup.io': { maker: 0.10, taker: 0.10, label: 'CoinUp.io' },
    // Previously missing exchanges (now supported)
    'whitebit': { maker: 0.10, taker: 0.10, label: 'WhiteBit' },
    'xt': { maker: 0.20, taker: 0.20, label: 'XT.com' },
    'bitrue': { maker: 0.098, taker: 0.098, label: 'Bitrue' },
    'digifinex': { maker: 0.15, taker: 0.20, label: 'DigiFinex' },
    'lbank': { maker: 0.10, taker: 0.10, label: 'LBank' },
    // Default fallback for unknown exchanges
    '_default': { maker: 0.20, taker: 0.20, label: 'Desconhecida' }
};

/**
 * Get fee for a specific exchange.
 * Tries to match the exchange name (case-insensitive, stripped).
 * @param {string} exchangeName - Name of the exchange
 * @returns {{ maker: number, taker: number, label: string }}
 */
function getExchangeFee(exchangeName) {
    const key = exchangeName.toLowerCase().trim().replace(/\s+/g, '');
    return EXCHANGE_FEES[key] || EXCHANGE_FEES['_default'];
}

/**
 * Calculate arbitrage profitability.
 *
 * @param {Object} params
 * @param {string} params.buyExchange - Exchange where we buy (cheapest)
 * @param {string} params.sellExchange - Exchange where we sell (most expensive)
 * @param {number} params.buyPrice - Price on buy exchange
 * @param {number} params.sellPrice - Price on sell exchange
 * @param {number} params.amountUsd - Amount in USD to trade
 * @param {number} [params.customFeePct] - Custom fee % for demo mode (overrides real fees)
 * @returns {Object} Profit calculation result
 */
function calculateArbProfit({ buyExchange, sellExchange, buyPrice, sellPrice, amountUsd, customFeePct }) {
    // Get fees
    let buyFeePct, sellFeePct;

    if (customFeePct !== undefined && customFeePct !== null) {
        // Demo mode with custom fee
        buyFeePct = customFeePct;
        sellFeePct = customFeePct;
    } else {
        // Real fees from exchange tables
        buyFeePct = getExchangeFee(buyExchange).taker;
        sellFeePct = getExchangeFee(sellExchange).taker;
    }

    // Calculate quantities
    const buyFeeUsd = amountUsd * (buyFeePct / 100);
    const effectiveBuyUsd = amountUsd - buyFeeUsd;           // USD used after buy fee
    const quantityBought = effectiveBuyUsd / buyPrice;        // Crypto quantity bought

    // Sell the same quantity at the higher price
    const grossSellUsd = quantityBought * sellPrice;
    const sellFeeUsd = grossSellUsd * (sellFeePct / 100);
    const netSellUsd = grossSellUsd - sellFeeUsd;           // Net USD received after sell fee

    // Profit calculations
    const totalFeesUsd = buyFeeUsd + sellFeeUsd;
    const grossProfitUsd = grossSellUsd - amountUsd;          // Before fees
    const netProfitUsd = netSellUsd - amountUsd;              // After fees
    const netProfitPct = (netProfitUsd / amountUsd) * 100;
    const spreadPct = ((sellPrice - buyPrice) / buyPrice) * 100;

    // Rebalancing cost amortization:
    // Assumes 1 on-chain transfer per 1000 operations at ~$1.00 (TRC-20)
    // This is the "true" long-term cost to keep the bot operational
    const estimatedRebalanceCostPerOp = 1.00 / 1000; // $0.001 per operation
    const adjustedNetProfitUsd = netProfitUsd - estimatedRebalanceCostPerOp;

    return {
        profitable: netProfitUsd > 0,
        spreadPct: parseFloat(spreadPct.toFixed(4)),
        buyPrice,
        sellPrice,
        amountUsd,
        quantityBought: parseFloat(quantityBought.toFixed(8)),
        buyFeePct,
        sellFeePct,
        buyFeeUsd: parseFloat(buyFeeUsd.toFixed(4)),
        sellFeeUsd: parseFloat(sellFeeUsd.toFixed(4)),
        totalFeesUsd: parseFloat(totalFeesUsd.toFixed(4)),
        grossProfitUsd: parseFloat(grossProfitUsd.toFixed(4)),
        netProfitUsd: parseFloat(netProfitUsd.toFixed(4)),
        netProfitPct: parseFloat(netProfitPct.toFixed(4)),
        estimatedRebalanceCostPerOp: parseFloat(estimatedRebalanceCostPerOp.toFixed(4)),
        adjustedNetProfitUsd: parseFloat(adjustedNetProfitUsd.toFixed(4)),
        buyExchange,
        sellExchange
    };
}

/**
 * Get the fee table for display
 */
function getFeeTable() {
    const table = {};
    for (const [key, val] of Object.entries(EXCHANGE_FEES)) {
        if (key === '_default') continue;
        table[key] = { ...val };
    }
    return table;
}

module.exports = {
    EXCHANGE_FEES,
    getExchangeFee,
    calculateArbProfit,
    getFeeTable
};
