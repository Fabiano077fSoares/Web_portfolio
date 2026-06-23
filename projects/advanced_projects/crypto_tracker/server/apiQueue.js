/**
 * ============================================
 * CryptoArb — API Priority Queue
 * ============================================
 * Ensures critical API calls (cancel/panic revert)
 * are always executed before lower-priority calls
 * (new orders, balance checks, market data).
 *
 * Priority levels:
 *   P1 (URGENT):  cancelOrder, panicRevert
 *   P2 (HIGH):    createOrder (trade execution)
 *   P3 (NORMAL):  fetchBalance
 *   P4 (LOW):     fetchTicker, market data
 * ============================================
 */

/** Per-exchange queues: { exchangeName: { p1: [], p2: [], p3: [], p4: [] } } */
const queues = {};

/** Whether the worker is running for each exchange */
const workers = {};

/**
 * Ensure a queue structure exists for an exchange.
 */
function ensureQueue(exchangeName) {
    const key = exchangeName.toLowerCase();
    if (!queues[key]) {
        queues[key] = { p1: [], p2: [], p3: [], p4: [] };
        workers[key] = false;
    }
    return key;
}

/**
 * Enqueue a task for a specific exchange.
 *
 * @param {string} exchangeName
 * @param {number} priority - 1 (urgent) to 4 (low)
 * @param {Function} task - async function to execute, must return a value
 * @returns {Promise} resolves with task result, rejects on task error
 */
function enqueue(exchangeName, priority, task) {
    const key = ensureQueue(exchangeName);
    const pKey = `p${Math.min(Math.max(priority, 1), 4)}`;

    return new Promise((resolve, reject) => {
        queues[key][pKey].push({ task, resolve, reject });
        drainQueue(key);
    });
}

/**
 * Bypass queue for P1 (urgent) — executes immediately regardless of queue state.
 * Used by Panic Revert to guarantee immediate execution.
 *
 * @param {Function} task
 * @returns {Promise}
 */
function executeUrgent(task) {
    return task();
}

/**
 * Drain the queue for an exchange, executing tasks in priority order.
 */
async function drainQueue(exchangeKey) {
    if (workers[exchangeKey]) return; // already running
    workers[exchangeKey] = true;

    try {
        while (true) {
            const item = dequeue(exchangeKey);
            if (!item) break;

            try {
                const result = await item.task();
                item.resolve(result);
            } catch (err) {
                item.reject(err);
            }
        }
    } finally {
        workers[exchangeKey] = false;
    }
}

/**
 * Get the next highest-priority task from the queue.
 */
function dequeue(exchangeKey) {
    const q = queues[exchangeKey];
    if (!q) return null;
    if (q.p1.length) return q.p1.shift();
    if (q.p2.length) return q.p2.shift();
    if (q.p3.length) return q.p3.shift();
    if (q.p4.length) return q.p4.shift();
    return null;
}

/**
 * Get current queue sizes for monitoring.
 */
function getQueueStats() {
    const stats = {};
    for (const [ex, q] of Object.entries(queues)) {
        stats[ex] = {
            p1: q.p1.length,
            p2: q.p2.length,
            p3: q.p3.length,
            p4: q.p4.length,
            total: q.p1.length + q.p2.length + q.p3.length + q.p4.length
        };
    }
    return stats;
}

module.exports = {
    enqueue,
    executeUrgent,
    getQueueStats,
    PRIORITY: { URGENT: 1, HIGH: 2, NORMAL: 3, LOW: 4 }
};
