/**
 * ============================================
 * CryptoArb — Database Module (SQLite)
 * ============================================
 * Single-user database for trades, arbitrage
 * operations, and bot configuration.
 * ============================================
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.TEST_DB_PATH || path.join(__dirname, 'cryptoarb.db');
let db;

/** Initialize database and create tables */
function initDatabase() {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL'); // Better concurrent performance
    db.pragma('foreign_keys = ON');

    db.exec(`
        -- Bot/User settings
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        -- Individual trades (both demo and real)
        CREATE TABLE IF NOT EXISTS trades (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mode TEXT NOT NULL CHECK(mode IN ('demo', 'real')),
            coin_id TEXT NOT NULL,
            coin_symbol TEXT NOT NULL,
            side TEXT NOT NULL CHECK(side IN ('buy', 'sell')),
            exchange TEXT NOT NULL,
            price REAL NOT NULL,
            amount_usd REAL NOT NULL,
            quantity REAL NOT NULL,
            fee_pct REAL NOT NULL DEFAULT 0,
            fee_usd REAL NOT NULL DEFAULT 0,
            timestamp INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000)
        );

        -- Arbitrage operations (buy + sell pair)
        CREATE TABLE IF NOT EXISTS arb_operations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mode TEXT NOT NULL CHECK(mode IN ('demo', 'real')),
            coin_id TEXT NOT NULL,
            coin_symbol TEXT NOT NULL,
            buy_exchange TEXT NOT NULL,
            buy_price REAL NOT NULL,
            sell_exchange TEXT NOT NULL,
            sell_price REAL NOT NULL,
            amount_usd REAL NOT NULL,
            buy_fee_pct REAL NOT NULL DEFAULT 0,
            sell_fee_pct REAL NOT NULL DEFAULT 0,
            total_fees_usd REAL NOT NULL DEFAULT 0,
            gross_profit_usd REAL NOT NULL DEFAULT 0,
            net_profit_usd REAL NOT NULL DEFAULT 0,
            net_profit_pct REAL NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'completed' CHECK(status IN ('completed', 'failed', 'partial')),
            buy_trade_id INTEGER REFERENCES trades(id),
            sell_trade_id INTEGER REFERENCES trades(id),
            timestamp INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000)
        );

        -- Demo balance tracking
        CREATE TABLE IF NOT EXISTS demo_balance (
            id INTEGER PRIMARY KEY DEFAULT 1 CHECK(id = 1),
            balance_usd REAL NOT NULL DEFAULT 10000.00
        );

        -- Bot critical state (cooldowns, locks) — persists across restarts
        CREATE TABLE IF NOT EXISTS bot_state (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            expires_at INTEGER
        );

        -- Withdrawal history for auto-rebalancing audit trail
        CREATE TABLE IF NOT EXISTS withdrawal_history (
            id TEXT PRIMARY KEY,
            source_exchange TEXT NOT NULL,
            dest_exchange TEXT NOT NULL,
            amount_usd REAL NOT NULL,
            network TEXT NOT NULL,
            fee_usd REAL NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','executing','completed','canceled','failed')),
            initiated_at INTEGER NOT NULL,
            confirmed_at INTEGER,
            completed_at INTEGER,
            tx_hash TEXT,
            error_message TEXT
        );
    `);

    // Initialize demo balance if not exists
    const balanceRow = db.prepare('SELECT balance_usd FROM demo_balance WHERE id = 1').get();
    if (!balanceRow) {
        db.prepare('INSERT INTO demo_balance (id, balance_usd) VALUES (1, 10000.00)').run();
    }

    // Set default settings
    const defaults = {
        bot_enabled: 'true',
        bot_mode: 'demo',
        bot_amount_usd: process.env.BOT_DEFAULT_AMOUNT_USD || '100',
        bot_max_ops_per_hour: process.env.BOT_MAX_OPERATIONS_PER_HOUR || '10',
        bot_min_profit_pct: process.env.BOT_MIN_PROFIT_PCT || '0.3',
        bot_active_coins: 'bitcoin,ethereum,binancecoin,solana,ripple,cardano,dogecoin,polkadot,chainlink,pepe,dogwifcoin,injective-protocol,render-token,arbitrum,optimism,hedera-hashgraph,ethena,thorchain,aptos,sui',
        demo_fee_pct: '0.1',
        spread_threshold: '0.1'
    };

    const insertSetting = db.prepare(
        'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
    );
    for (const [key, value] of Object.entries(defaults)) {
        insertSetting.run(key, value);
    }

    console.log('✅ Database initialized');
    return db;
}

/** Get the database instance */
function getDb() {
    if (!db) initDatabase();
    return db;
}

// ============================================
// SETTINGS
// ============================================

function getSetting(key) {
    const row = getDb().prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? row.value : null;
}

function setSetting(key, value) {
    getDb().prepare(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?'
    ).run(key, String(value), String(value));
}

function getAllSettings() {
    const rows = getDb().prepare('SELECT key, value FROM settings').all();
    const settings = {};
    rows.forEach(r => { settings[r.key] = r.value; });
    return settings;
}

// ============================================
// TRADES
// ============================================

function insertTrade(trade) {
    const stmt = getDb().prepare(`
        INSERT INTO trades (mode, coin_id, coin_symbol, side, exchange, price, amount_usd, quantity, fee_pct, fee_usd, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
        trade.mode, trade.coinId, trade.coinSymbol, trade.side, trade.exchange,
        trade.price, trade.amountUsd, trade.quantity, trade.feePct, trade.feeUsd,
        trade.timestamp || Date.now()
    );
    return result.lastInsertRowid;
}

function getTradeHistory(mode, limit = 50) {
    return getDb().prepare(
        'SELECT * FROM trades WHERE mode = ? ORDER BY timestamp DESC LIMIT ?'
    ).all(mode, limit);
}

// ============================================
// ARBITRAGE OPERATIONS
// ============================================

function insertArbOperation(op) {
    const stmt = getDb().prepare(`
        INSERT INTO arb_operations (
            mode, coin_id, coin_symbol, buy_exchange, buy_price, sell_exchange, sell_price,
            amount_usd, buy_fee_pct, sell_fee_pct, total_fees_usd,
            gross_profit_usd, net_profit_usd, net_profit_pct,
            status, buy_trade_id, sell_trade_id, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
        op.mode, op.coinId, op.coinSymbol, op.buyExchange, op.buyPrice,
        op.sellExchange, op.sellPrice, op.amountUsd,
        op.buyFeePct, op.sellFeePct, op.totalFeesUsd,
        op.grossProfitUsd, op.netProfitUsd, op.netProfitPct,
        op.status || 'completed', op.buyTradeId || null, op.sellTradeId || null,
        op.timestamp || Date.now()
    );
    return result.lastInsertRowid;
}

function getArbHistory(mode, limit = 50) {
    return getDb().prepare(
        'SELECT * FROM arb_operations WHERE mode = ? ORDER BY timestamp DESC LIMIT ?'
    ).all(mode, limit);
}

function getArbStats(mode) {
    const row = getDb().prepare(`
        SELECT
            COUNT(*) as total_ops,
            COALESCE(SUM(net_profit_usd), 0) as total_profit,
            COALESCE(AVG(net_profit_pct), 0) as avg_profit_pct,
            COUNT(CASE WHEN net_profit_usd > 0 THEN 1 END) as profitable_ops,
            COUNT(CASE WHEN net_profit_usd <= 0 THEN 1 END) as unprofitable_ops
        FROM arb_operations WHERE mode = ? AND status = 'completed'
    `).get(mode);
    return row;
}

function getOpsLastHour(mode) {
    const oneHourAgo = Date.now() - 3600000;
    const row = getDb().prepare(
        'SELECT COUNT(*) as count FROM arb_operations WHERE mode = ? AND timestamp > ?'
    ).get(mode, oneHourAgo);
    return row.count;
}

// ============================================
// DEMO BALANCE
// ============================================

function getDemoBalance() {
    const row = getDb().prepare('SELECT balance_usd FROM demo_balance WHERE id = 1').get();
    return row ? row.balance_usd : 10000.00;
}

function updateDemoBalance(newBalance) {
    getDb().prepare('UPDATE demo_balance SET balance_usd = ? WHERE id = 1').run(newBalance);
}

function resetDemoBalance() {
    updateDemoBalance(10000.00);
    getDb().prepare("DELETE FROM trades WHERE mode = 'demo'").run();
    getDb().prepare("DELETE FROM arb_operations WHERE mode = 'demo'").run();
}

// ============================================
// CLOSE
// ============================================

// ============================================
// BOT STATE (cooldowns persistence)
// ============================================

function setBotState(key, value, ttlMs) {
    const expiresAt = ttlMs ? Date.now() + ttlMs : null;
    getDb().prepare(
        'INSERT INTO bot_state (key, value, expires_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = ?, expires_at = ?'
    ).run(key, String(value), expiresAt, String(value), expiresAt);
}

function getBotState(key) {
    const row = getDb().prepare('SELECT value, expires_at FROM bot_state WHERE key = ?').get(key);
    if (!row) return null;
    if (row.expires_at && Date.now() > row.expires_at) {
        getDb().prepare('DELETE FROM bot_state WHERE key = ?').run(key);
        return null;
    }
    return row.value;
}

function deleteBotState(key) {
    getDb().prepare('DELETE FROM bot_state WHERE key = ?').run(key);
}

function clearExpiredBotState() {
    const result = getDb().prepare('DELETE FROM bot_state WHERE expires_at IS NOT NULL AND expires_at < ?').run(Date.now());
    if (result.changes > 0) {
        console.log(`🗑️ Bot state: ${result.changes} entradas expiradas removidas.`);
    }
}

// ============================================
// WITHDRAWAL HISTORY (auto-rebalancing audit)
// ============================================

function insertWithdrawal(data) {
    getDb().prepare(`
        INSERT INTO withdrawal_history (id, source_exchange, dest_exchange, amount_usd, network, fee_usd, status, initiated_at)
        VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)
    `).run(data.id, data.sourceExchange, data.destExchange, data.amountUsd, data.network, data.feeUsd || 0, data.initiatedAt || Date.now());
}

function updateWithdrawalStatus(id, status, extra = {}) {
    const now = Date.now();
    const updates = ['status = ?'];
    const values = [status];

    if (status === 'executing' || status === 'completed') {
        updates.push('confirmed_at = ?');
        values.push(extra.confirmedAt || now);
    }
    if (status === 'completed') {
        updates.push('completed_at = ?', 'tx_hash = ?', 'fee_usd = ?');
        values.push(extra.completedAt || now, extra.txHash || null, extra.feeUsd || 0);
    }
    if (status === 'failed' || status === 'canceled') {
        updates.push('error_message = ?');
        values.push(extra.errorMessage || null);
    }

    values.push(id);
    getDb().prepare(`UPDATE withdrawal_history SET ${updates.join(', ')} WHERE id = ?`).run(...values);
}

function getWithdrawalHistory(limit = 50) {
    return getDb().prepare(
        'SELECT * FROM withdrawal_history ORDER BY initiated_at DESC LIMIT ?'
    ).all(limit);
}

function getWithdrawalStats() {
    return getDb().prepare(`
        SELECT
            COUNT(*) as total_count,
            COALESCE(SUM(CASE WHEN status = 'completed' THEN amount_usd ELSE 0 END), 0) as total_transferred_usd,
            COALESCE(SUM(CASE WHEN status = 'completed' THEN fee_usd ELSE 0 END), 0) as total_fees_usd,
            COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_count,
            COUNT(CASE WHEN status = 'canceled' THEN 1 END) as canceled_count,
            COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_count
        FROM withdrawal_history
    `).get();
}

function closeDatabase() {
    if (db) {
        db.close();
        console.log('Database closed.');
    }
}

/**
 * Cleanup old operations keeping only the most recent N records.
 * Helps prevent DB bloat over time.
 * @param {number} keep - Number of recent records to keep (default 10000)
 */
function cleanupOldOperations(keep = 10000) {
    const arbCount = db.prepare('SELECT COUNT(*) as c FROM arb_operations').get().c;
    const tradeCount = db.prepare('SELECT COUNT(*) as c FROM trades').get().c;

    let arbDeleted = 0, tradeDeleted = 0;

    if (arbCount > keep) {
        const result = db.prepare(`
            DELETE FROM arb_operations WHERE id NOT IN (
                SELECT id FROM arb_operations ORDER BY timestamp DESC LIMIT ?
            )
        `).run(keep);
        arbDeleted = result.changes;
    }

    if (tradeCount > keep) {
        const result = db.prepare(`
            DELETE FROM trades WHERE id NOT IN (
                SELECT id FROM trades ORDER BY timestamp DESC LIMIT ?
            )
        `).run(keep);
        tradeDeleted = result.changes;
    }

    if (arbDeleted > 0 || tradeDeleted > 0) {
        db.pragma('wal_checkpoint(TRUNCATE)');
        console.log(`🗑️ DB Cleanup: ${arbDeleted} arb ops + ${tradeDeleted} trades removidos (mantendo últimos ${keep})`);
    }

    return { arbDeleted, tradeDeleted, arbTotal: arbCount - arbDeleted, tradeTotal: tradeCount - tradeDeleted };
}

module.exports = {
    initDatabase,
    getDb,
    getSetting,
    setSetting,
    getAllSettings,
    insertTrade,
    getTradeHistory,
    insertArbOperation,
    getArbHistory,
    getArbStats,
    getOpsLastHour,
    getDemoBalance,
    updateDemoBalance,
    resetDemoBalance,
    setBotState,
    getBotState,
    deleteBotState,
    clearExpiredBotState,
    insertWithdrawal,
    updateWithdrawalStatus,
    getWithdrawalHistory,
    getWithdrawalStats,
    closeDatabase,
    cleanupOldOperations
};
