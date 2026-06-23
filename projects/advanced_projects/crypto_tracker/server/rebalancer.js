/**
 * ============================================
 * CryptoArb — Auto-Rebalancer (Suggestion 5+9)
 * ============================================
 * Automatically rebalances USDT across exchanges
 * using withdrawal-only API keys with 6 security layers:
 *
 *  Layer 1: IP Whitelist on exchange (manual setup)
 *  Layer 2: Address Whitelist on exchange (manual setup)
 *  Layer 3: ALLOWED_DESTINATIONS in .env (code validation)
 *  Layer 4: Max $20/tx + $100/hour caps
 *  Layer 5: 10-minute cooldown per exchange pair
 *  Layer 6: 60-second cancel window before execution
 * ============================================
 */

const fs = require('fs');
const path = require('path');
const db = require('./database');
const exchangeConnector = require('./exchangeConnector');

const WITHDRAWAL_LOG = path.join(__dirname, 'withdrawals.log');

// ============================================
// CONFIGURATION (loaded from environment)
// ============================================

const CONFIG = {
    enabled: process.env.REBALANCE_ENABLED === 'true',
    maxPerTxUsd: parseFloat(process.env.MAX_REBALANCE_USD) || 20,
    maxPerHourUsd: parseFloat(process.env.MAX_REBALANCE_PER_HOUR_USD) || 100,
    cooldownMs: parseInt(process.env.REBALANCE_COOLDOWN_MS) || 600000,       // 10 minutes
    confirmWindowMs: parseInt(process.env.REBALANCE_CONFIRM_WINDOW_MS) || 60000, // 60 seconds
    preferredNetwork: process.env.PREFERRED_REBALANCE_NETWORK || 'TRC20',
    usdtCriticalThreshold: 5,   // Match arbBot.js REBALANCE_THRESHOLDS.usdtCritical
    usdtLowThreshold: 10        // Match arbBot.js REBALANCE_THRESHOLDS.usdtLow
};

/**
 * Load allowed destination addresses from environment variables.
 * Format: REBALANCE_DEST_BINANCE=T..., REBALANCE_DEST_BYBIT=T..., etc.
 */
function loadAllowedDestinations() {
    const destinations = {};
    for (const [key, value] of Object.entries(process.env)) {
        if (key.startsWith('REBALANCE_DEST_') && value) {
            const exchangeName = key.replace('REBALANCE_DEST_', '').toLowerCase();
            destinations[exchangeName] = value.trim();
        }
    }
    return destinations;
}

// ============================================
// STATE
// ============================================

/** Pending withdrawals awaiting 60s confirmation: { id -> { data, timer } } */
const pendingWithdrawals = {};

/** Cooldowns per exchange pair: { 'binance→bybit' -> expiresAt } */
const withdrawalCooldowns = {};

/** Hourly rate tracking */
let totalWithdrawnThisHour = 0;
let hourWindowStart = Date.now();

/** WebSocket notification function (injected at init) */
let wsNotify = null;

// ============================================
// INIT
// ============================================

function initRebalancer(wsNotifyFn) {
    wsNotify = wsNotifyFn;

    const destinations = loadAllowedDestinations();
    const withdrawEnabled = exchangeConnector.getWithdrawEnabledExchanges();

    if (!CONFIG.enabled) {
        console.log('ℹ️  [REBALANCE] Auto-rebalanceamento DESATIVADO (REBALANCE_ENABLED não é true)');
        return;
    }

    if (Object.keys(destinations).length === 0) {
        console.warn('⚠️  [REBALANCE] Nenhum endereço de destino configurado (REBALANCE_DEST_*)');
        return;
    }

    console.log(`✅ [REBALANCE] Auto-rebalanceamento ATIVADO`);
    console.log(`   Limite por TX: $${CONFIG.maxPerTxUsd} | Limite/hora: $${CONFIG.maxPerHourUsd}`);
    console.log(`   Rede preferida: ${CONFIG.preferredNetwork} | Cooldown: ${CONFIG.cooldownMs / 60000}min`);
    console.log(`   Janela de cancelamento: ${CONFIG.confirmWindowMs / 1000}s`);
    console.log(`   Destinos autorizados: ${Object.keys(destinations).join(', ')}`);
    console.log(`   Exchanges com chave de saque: ${withdrawEnabled.join(', ') || 'nenhuma'}`);
}

// ============================================
// MAIN: CHECK AND REBALANCE
// ============================================

/**
 * Called by arbBot.checkBalances() when a deficit is detected.
 * Decides whether to initiate a withdrawal based on all safety checks.
 *
 * @param {Object} exchangeBalances - { exchangeName: { usdt, coins, lastUpdate } }
 */
async function checkAndRebalance(exchangeBalances) {
    if (!CONFIG.enabled) return;

    const destinations = loadAllowedDestinations();
    if (Object.keys(destinations).length === 0) return;

    // Reset hourly window if needed
    const now = Date.now();
    if (now - hourWindowStart > 3600000) {
        totalWithdrawnThisHour = 0;
        hourWindowStart = now;
    }

    // Check hourly cap
    if (totalWithdrawnThisHour >= CONFIG.maxPerHourUsd) {
        console.log(`[REBALANCE] Limite horário atingido ($${totalWithdrawnThisHour}/$${CONFIG.maxPerHourUsd}). Aguardando próxima janela.`);
        return;
    }

    const exchanges = Object.entries(exchangeBalances);
    if (exchanges.length < 2) return;

    const avgUsdt = exchanges.reduce((sum, [, b]) => sum + (b.usdt || 0), 0) / exchanges.length;

    // Find deficit and excess exchanges
    const deficits = exchanges
        .filter(([, b]) => (b.usdt || 0) < CONFIG.usdtLowThreshold)
        .sort((a, b) => (a[1].usdt || 0) - (b[1].usdt || 0)); // Worst first

    const excesses = exchanges
        .filter(([, b]) => (b.usdt || 0) > avgUsdt * 1.3)
        .sort((a, b) => (b[1].usdt || 0) - (a[1].usdt || 0)); // Richest first

    if (deficits.length === 0 || excesses.length === 0) return;

    for (const [deficitEx, deficitBal] of deficits) {
        for (const [excessEx, excessBal] of excesses) {
            if (deficitEx === excessEx) continue;

            // Check cooldown for this pair
            const pairKey = `${excessEx}→${deficitEx}`;
            if (withdrawalCooldowns[pairKey] && Date.now() < withdrawalCooldowns[pairKey]) {
                const remainingSec = Math.ceil((withdrawalCooldowns[pairKey] - Date.now()) / 1000);
                console.log(`[REBALANCE] Cooldown ativo para ${pairKey} (${remainingSec}s restantes)`);
                continue;
            }

            // Check if source has withdrawal key
            if (!exchangeConnector.getWithdrawExchange(excessEx)) {
                console.log(`[REBALANCE] ${excessEx} não tem chave de saque configurada. Pulando.`);
                continue;
            }

            // Check if destination address is authorized
            if (!destinations[deficitEx]) {
                console.log(`[REBALANCE] Endereço de destino para ${deficitEx} não configurado em REBALANCE_DEST_*. Pulando.`);
                continue;
            }

            // Calculate transfer amount
            const needed = avgUsdt - (deficitBal.usdt || 0);
            const available = (excessBal.usdt || 0) - avgUsdt;
            const rawAmount = Math.min(needed, available, CONFIG.maxPerTxUsd, CONFIG.maxPerHourUsd - totalWithdrawnThisHour);
            const amount = Math.round(rawAmount * 100) / 100;

            if (amount < 2) {
                console.log(`[REBALANCE] Valor calculado ($${amount}) < $2. Não vale a taxa de rede.`);
                continue;
            }

            // Initiate transfer with 60s cancel window
            await initiateWithdrawal({
                from: excessEx,
                to: deficitEx,
                amount,
                destAddress: destinations[deficitEx],
                network: CONFIG.preferredNetwork
            });

            return; // Process one rebalance at a time per check cycle
        }
    }
}

// ============================================
// WITHDRAWAL INITIATION (60s cancel window)
// ============================================

async function initiateWithdrawal({ from, to, amount, destAddress, network }) {
    const id = `rb_${Date.now()}_${from}_${to}`;
    const cancelBefore = Date.now() + CONFIG.confirmWindowMs;

    // Estimate network fee
    const feeMap = { TRC20: 1.00, BEP20: 0.30, MATIC: 0.01, ERC20: 15.00 };
    const estimatedFee = feeMap[network] || 1.00;

    console.log(`\n🔄 [REBALANCE] Iniciando saque: $${amount} USDT de ${from} → ${to} (${network})`);
    console.log(`   Endereço destino: ${destAddress.substring(0, 8)}...${destAddress.substring(destAddress.length - 6)}`);
    console.log(`   Taxa estimada: $${estimatedFee} | Cancelar em: ${CONFIG.confirmWindowMs / 1000}s`);

    // Insert pending record in DB
    db.insertWithdrawal({
        id, sourceExchange: from, destExchange: to,
        amountUsd: amount, network, feeUsd: estimatedFee,
        initiatedAt: Date.now()
    });

    // Broadcast to frontend — triggers 60s countdown toast
    if (wsNotify) {
        wsNotify('rebalance_pending', {
            id, from, to, amount, network,
            estimatedFee, destAddress: `${destAddress.substring(0, 8)}...`,
            cancelBefore, timestamp: Date.now()
        });
    }

    // Schedule execution after 60s
    const timer = setTimeout(async () => {
        if (pendingWithdrawals[id]) {
            delete pendingWithdrawals[id];
            await executeWithdrawal(id, from, to, amount, destAddress, network, estimatedFee);
        }
    }, CONFIG.confirmWindowMs);

    pendingWithdrawals[id] = { from, to, amount, destAddress, network, cancelBefore, timer };
}

// ============================================
// WITHDRAWAL EXECUTION
// ============================================

async function executeWithdrawal(id, from, to, amount, destAddress, network, estimatedFee) {
    console.log(`\n🚀 [REBALANCE] Executando saque #${id}...`);

    db.updateWithdrawalStatus(id, 'executing', { confirmedAt: Date.now() });

    // Final security validation before calling exchange API
    const destinations = loadAllowedDestinations();
    if (!destinations[to] || destinations[to] !== destAddress) {
        const errMsg = 'UNAUTHORIZED_DESTINATION: endereço não corresponde ao cadastrado';
        console.error(`🚨 [REBALANCE] ${errMsg}`);
        db.updateWithdrawalStatus(id, 'failed', { errorMessage: errMsg });
        appendWithdrawalLog(id, from, to, amount, network, estimatedFee, 'FAILED', null, errMsg);
        return;
    }

    try {
        const result = await exchangeConnector.performWithdrawal(from, amount, destAddress, network);
        const actualFee = result.fee || estimatedFee;

        // Update DB
        db.updateWithdrawalStatus(id, 'completed', {
            confirmedAt: Date.now(),
            completedAt: Date.now(),
            txHash: result.txId,
            feeUsd: actualFee
        });

        // Update hourly tracking
        totalWithdrawnThisHour += amount;

        // Set cooldown for this exchange pair
        const pairKey = `${from}→${to}`;
        withdrawalCooldowns[pairKey] = Date.now() + CONFIG.cooldownMs;

        console.log(`✅ [REBALANCE] Saque #${id} concluído! TX: ${result.txId} | Taxa real: $${actualFee}`);

        appendWithdrawalLog(id, from, to, amount, network, actualFee, 'COMPLETED', result.txId, null);

        if (wsNotify) {
            wsNotify('rebalance_executed', {
                id, from, to, amount, network,
                txHash: result.txId, feeUsd: actualFee,
                timestamp: Date.now()
            });
        }
    } catch (err) {
        console.error(`❌ [REBALANCE] Falha no saque #${id}: ${err.message}`);
        db.updateWithdrawalStatus(id, 'failed', { errorMessage: err.message });
        appendWithdrawalLog(id, from, to, amount, network, estimatedFee, 'FAILED', null, err.message);

        if (wsNotify) {
            wsNotify('rebalance_failed', { id, from, to, amount, error: err.message });
        }
    }
}

// ============================================
// CANCEL
// ============================================

/**
 * Cancel a pending withdrawal within the 60s window.
 * @param {string} id - Withdrawal ID
 * @returns {boolean} true if canceled successfully
 */
function cancelWithdrawal(id) {
    const pending = pendingWithdrawals[id];
    if (!pending) return false;

    clearTimeout(pending.timer);
    delete pendingWithdrawals[id];

    db.updateWithdrawalStatus(id, 'canceled', { errorMessage: 'Cancelado pelo usuário' });
    appendWithdrawalLog(id, pending.from, pending.to, pending.amount, pending.network, 0, 'CANCELED', null, 'Cancelado pelo usuário');

    console.log(`🚫 [REBALANCE] Saque #${id} cancelado pelo usuário.`);

    if (wsNotify) {
        wsNotify('rebalance_canceled', { id, reason: 'Cancelado pelo usuário' });
    }

    return true;
}

/**
 * Get list of currently pending withdrawals (awaiting 60s confirmation).
 */
function getPendingWithdrawals() {
    return Object.entries(pendingWithdrawals).map(([id, data]) => ({
        id,
        from: data.from,
        to: data.to,
        amount: data.amount,
        network: data.network,
        cancelBefore: data.cancelBefore,
        secondsRemaining: Math.max(0, Math.ceil((data.cancelBefore - Date.now()) / 1000))
    }));
}

// ============================================
// AUDIT LOG
// ============================================

function appendWithdrawalLog(id, from, to, amount, network, fee, status, txHash, errorMessage) {
    const entry = `[${new Date().toISOString()}] ${id} | ${from}→${to} | $${amount} | ${network} | Fee:$${fee} | ${status} | TX:${txHash || 'N/A'} | ${errorMessage || ''}\n`;
    try {
        fs.appendFileSync(WITHDRAWAL_LOG, entry);
    } catch (err) {
        console.error(`⚠️ [REBALANCE] Falha ao gravar withdrawal log: ${err.message}`);
    }
}

module.exports = {
    initRebalancer,
    checkAndRebalance,
    cancelWithdrawal,
    getPendingWithdrawals
};
