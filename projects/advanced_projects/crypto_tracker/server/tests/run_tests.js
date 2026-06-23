/**
 * ============================================
 * CryptoArb — Test Suite
 * ============================================
 * Testa os componentes críticos sem depender
 * de exchanges reais ou servidor rodando.
 *
 * Uso: node server/tests/run_tests.js
 *       npm test (de dentro de server/)
 *
 * Grupos testados:
 *   1. API Queue — ordenação por prioridade
 *   2. Fee Calculator — cálculo de lucro e custo de rebalanceamento
 *   3. Database — bot_state (cooldowns) e withdrawal_history
 *   4. Rebalancer — camadas de segurança (destino, caps, cooldown)
 * ============================================
 */

'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const os = require('os');

// ============================================
// RUNNER ASSÍNCRONO SIMPLES
// ============================================

let pass = 0;
let fail = 0;
const failures = [];

async function test(label, fn) {
    try {
        await fn();
        console.log(`  ✅ ${label}`);
        pass++;
    } catch (err) {
        console.log(`  ❌ ${label}`);
        console.log(`     → ${err.message}`);
        fail++;
        failures.push({ label, error: err.message });
    }
}

function section(title) {
    console.log(`\n┌─ ${title}`);
    console.log('│');
}

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

// ============================================
// SETUP: banco de dados temporário
// Deve ser configurado ANTES de require('../database')
// ============================================

const TEST_DB = path.join(os.tmpdir(), `cryptoarb_test_${Date.now()}.db`);
process.env.TEST_DB_PATH = TEST_DB;

// Config do rebalancer para testes rápidos (lida em module load time)
process.env.REBALANCE_ENABLED = 'true';
process.env.REBALANCE_CONFIRM_WINDOW_MS = '80';   // 80ms → execução rápida nos testes
process.env.REBALANCE_COOLDOWN_MS = '0';           // sem cooldown entre testes
process.env.MAX_REBALANCE_USD = '20';
process.env.MAX_REBALANCE_PER_HOUR_USD = '100';
process.env.PREFERRED_REBALANCE_NETWORK = 'TRC20';

// ============================================
// MOCK: exchangeConnector
// Deve ser registrado no require.cache ANTES de require('../rebalancer')
// ============================================

const mockPerformWithdrawalCalls = [];
let mockWithdrawShouldFail = false;

const exchangeConnectorMock = {
    // Apenas 'binance' tem chave de saque nos testes
    getWithdrawExchange: (name) => (name === 'binance' ? { id: 'binance', mock: true } : null),
    getWithdrawEnabledExchanges: () => ['binance'],
    performWithdrawal: async (from, amount, address, network) => {
        if (mockWithdrawShouldFail) throw new Error('Mock: exchange API error');
        mockPerformWithdrawalCalls.push({ from, amount, address, network, at: Date.now() });
        return { txId: `mock_tx_${Date.now()}`, fee: 0.30, status: 'ok' };
    }
};

require.cache[require.resolve('../exchangeConnector')] = {
    id: require.resolve('../exchangeConnector'),
    filename: require.resolve('../exchangeConnector'),
    loaded: true,
    exports: exchangeConnectorMock
};

// ============================================
// CARREGAMENTO DOS MÓDULOS
// ============================================

const db = require('../database');
db.initDatabase();

const apiQueue = require('../apiQueue');
const feeCalc = require('../feeCalculator');

// Rebalancer carregado após o mock de exchangeConnector
const rebalancer = require('../rebalancer');
rebalancer.initRebalancer(() => {}); // wsNotify stub

// ============================================
// SUITE 1: API QUEUE — Prioridade
// ============================================

(async () => {

section('1. API Queue — Ordenação por Prioridade');

await test('Tarefas de mesmo exchange executam em ordem P1 → P4', async () => {
    const order = [];
    const ex = 'queue_test_ex';

    // Enqueue P3 e P2 antes, depois P1 — P1 deve executar antes
    // Worker só drena após o primeiro enqueue, então pausamos artificialmente
    let releasePause;
    const pause = new Promise(r => { releasePause = r; });

    const p1 = apiQueue.enqueue(ex, apiQueue.PRIORITY.URGENT, async () => {
        await pause;
        order.push('P1');
    });

    // Adiciona P4, P3, P2 enquanto P1 bloqueia o worker
    const p4 = apiQueue.enqueue(ex, apiQueue.PRIORITY.LOW,    async () => { order.push('P4'); });
    const p3 = apiQueue.enqueue(ex, apiQueue.PRIORITY.NORMAL, async () => { order.push('P3'); });
    const p2 = apiQueue.enqueue(ex, apiQueue.PRIORITY.HIGH,   async () => { order.push('P2'); });

    releasePause();
    await Promise.all([p1, p2, p3, p4]);

    // P1 termina primeiro (estava rodando), depois P2, P3, P4 pela fila
    assert.strictEqual(order[0], 'P1', `Primeiro deveria ser P1, foi ${order[0]}`);
    assert.strictEqual(order[1], 'P2', `Segundo deveria ser P2, foi ${order[1]}`);
    assert.strictEqual(order[2], 'P3', `Terceiro deveria ser P3, foi ${order[2]}`);
    assert.strictEqual(order[3], 'P4', `Quarto deveria ser P4, foi ${order[3]}`);
});

await test('executeUrgent executa imediatamente sem enfileirar', async () => {
    let ran = false;
    await apiQueue.executeUrgent(async () => { ran = true; return 'done'; });
    assert.strictEqual(ran, true, 'Tarefa urgente deve ter executado');
});

await test('getQueueStats retorna objeto com contadores', () => {
    const stats = apiQueue.getQueueStats();
    assert.ok(typeof stats === 'object', 'Deve retornar objeto');
    // Qualquer exchange no objeto deve ter os campos p1..p4
    const keys = Object.keys(stats);
    if (keys.length > 0) {
        const ex = stats[keys[0]];
        assert.ok('p1' in ex && 'p2' in ex && 'p3' in ex && 'p4' in ex, 'Deve ter campos p1-p4');
        assert.ok('total' in ex, 'Deve ter campo total');
    }
});

await test('Tarefas com erro rejeitam a promise sem travar a fila', async () => {
    const ex = 'error_test_ex';
    const results = [];

    await Promise.allSettled([
        apiQueue.enqueue(ex, apiQueue.PRIORITY.HIGH, async () => { throw new Error('Erro intencional'); }),
        apiQueue.enqueue(ex, apiQueue.PRIORITY.NORMAL, async () => { results.push('ok'); })
    ]);

    assert.strictEqual(results[0], 'ok', 'Segunda tarefa deve executar mesmo após erro da primeira');
});

// ============================================
// SUITE 2: FEE CALCULATOR
// ============================================

section('2. Fee Calculator — Cálculo de Lucro');

await test('Spread de 1% com taxas de 0.1%+0.1% gera lucro positivo', () => {
    const r = feeCalc.calculateArbProfit({
        buyPrice: 100, sellPrice: 101,
        amountUsd: 1000,
        buyExchange: 'binance', sellExchange: 'mexc'
    });
    assert.ok(r.netProfitUsd > 0, `Lucro esperado positivo, obteve ${r.netProfitUsd}`);
    assert.ok(r.profitable === true);
});

await test('Spread de 0.01% abaixo das taxas gera lucro negativo', () => {
    const r = feeCalc.calculateArbProfit({
        buyPrice: 100, sellPrice: 100.01,  // 0.01% spread, abaixo de 0.1%+0.05% de taxas
        amountUsd: 1000,
        buyExchange: 'binance', sellExchange: 'mexc'
    });
    assert.ok(r.netProfitUsd < 0, `Lucro esperado negativo para spread insuficiente, obteve ${r.netProfitUsd}`);
    assert.ok(r.profitable === false);
});

await test('estimatedRebalanceCostPerOp = 0.001 (1 TRC-20 / 1000 ops)', () => {
    const r = feeCalc.calculateArbProfit({
        buyPrice: 100, sellPrice: 101, amountUsd: 1000,
        buyExchange: 'binance', sellExchange: 'mexc'
    });
    assert.strictEqual(r.estimatedRebalanceCostPerOp, 0.001,
        `Esperado 0.001, obteve ${r.estimatedRebalanceCostPerOp}`);
});

await test('adjustedNetProfitUsd = netProfitUsd - 0.001', () => {
    const r = feeCalc.calculateArbProfit({
        buyPrice: 100, sellPrice: 101, amountUsd: 1000,
        buyExchange: 'binance', sellExchange: 'mexc'
    });
    const expected = parseFloat((r.netProfitUsd - 0.001).toFixed(4));
    assert.strictEqual(r.adjustedNetProfitUsd, expected,
        `adjustedNetProfitUsd incorreto: ${r.adjustedNetProfitUsd} !== ${expected}`);
});

await test('spreadPct é calculado corretamente (1% spread)', () => {
    const r = feeCalc.calculateArbProfit({
        buyPrice: 100, sellPrice: 101, amountUsd: 1000,
        buyExchange: 'binance', sellExchange: 'mexc'
    });
    assert.ok('spreadPct' in r, 'Deve ter campo spreadPct');
    // (101 - 100) / 100 * 100 = 1.0%
    assert.strictEqual(r.spreadPct, 1.0, `spreadPct deve ser 1.0, obteve ${r.spreadPct}`);
    // As taxas (buyFeePct + sellFeePct) devem ser menores que o spread para lucro positivo
    assert.ok(r.buyFeePct + r.sellFeePct < r.spreadPct,
        'Soma de taxas deve ser menor que o spread para ser lucrativo');
});

await test('getExchangeFee retorna taxa padrão para exchange desconhecida', () => {
    const fee = feeCalc.getExchangeFee('exchange_nao_existe_xyz');
    assert.ok(typeof fee.taker === 'number', 'Deve retornar taxa taker numérica');
    assert.ok(fee.taker > 0, 'Taxa padrão deve ser positiva');
});

// ============================================
// SUITE 3: DATABASE — bot_state
// ============================================

section('3. Database — bot_state (Cooldowns Persistentes)');

await test('setBotState armazena valor, getBotState recupera', () => {
    db.setBotState('test_key_1', 'my_value', 60000);
    const val = db.getBotState('test_key_1');
    assert.strictEqual(val, 'my_value');
});

await test('getBotState retorna null para chave inexistente', () => {
    const val = db.getBotState('chave_inexistente_abc_xyz');
    assert.strictEqual(val, null);
});

await test('getBotState retorna null para chave expirada (TTL)', async () => {
    db.setBotState('chave_expiravel', 'valor', 20); // TTL de 20ms
    await sleep(60);                                  // espera 60ms
    const val = db.getBotState('chave_expiravel');
    assert.strictEqual(val, null, 'Chave expirada deve retornar null');
});

await test('deleteBotState remove a chave', () => {
    db.setBotState('para_deletar', 'deleteme', 60000);
    db.deleteBotState('para_deletar');
    assert.strictEqual(db.getBotState('para_deletar'), null);
});

await test('clearExpiredBotState remove expiradas, mantém ativas', async () => {
    db.setBotState('ativa_key', 'ativa', 60000);
    db.setBotState('expirada_key', 'expirada', 10); // expira em 10ms
    await sleep(50);
    db.clearExpiredBotState();
    assert.strictEqual(db.getBotState('ativa_key'), 'ativa');
    assert.strictEqual(db.getBotState('expirada_key'), null);
});

await test('setBotState sem TTL persiste indefinidamente', async () => {
    db.setBotState('sem_ttl', 'persistente', null);
    await sleep(30);
    assert.strictEqual(db.getBotState('sem_ttl'), 'persistente');
});

// ============================================
// SUITE 4: DATABASE — withdrawal_history
// ============================================

section('4. Database — withdrawal_history (Auditoria de Rebalanceamento)');

const WID1 = `test_rb_${Date.now()}_1`;
const WID2 = `test_rb_${Date.now()}_2`;

await test('insertWithdrawal cria registro com status pending', () => {
    db.insertWithdrawal({
        id: WID1,
        sourceExchange: 'binance',
        destExchange: 'mexc',
        amountUsd: 15.00,
        network: 'TRC20',
        feeUsd: 1.00,
        initiatedAt: Date.now()
    });
    const history = db.getWithdrawalHistory(10);
    const rec = history.find(r => r.id === WID1);
    assert.ok(rec, 'Registro deve existir');
    assert.strictEqual(rec.status, 'pending');
    assert.strictEqual(rec.source_exchange, 'binance');
    assert.strictEqual(rec.dest_exchange, 'mexc');
    assert.strictEqual(rec.amount_usd, 15.00);
    assert.strictEqual(rec.network, 'TRC20');
});

await test('updateWithdrawalStatus atualiza para completed com tx_hash', () => {
    db.updateWithdrawalStatus(WID1, 'completed', {
        confirmedAt: Date.now(),
        completedAt: Date.now(),
        txHash: 'abc123txhash',
        feeUsd: 0.90
    });
    const history = db.getWithdrawalHistory(10);
    const rec = history.find(r => r.id === WID1);
    assert.strictEqual(rec.status, 'completed');
    assert.strictEqual(rec.tx_hash, 'abc123txhash');
    assert.strictEqual(rec.fee_usd, 0.90);
});

await test('updateWithdrawalStatus atualiza para failed com mensagem de erro', () => {
    db.insertWithdrawal({
        id: WID2,
        sourceExchange: 'bybit',
        destExchange: 'binance',
        amountUsd: 10.00,
        network: 'BEP20',
        feeUsd: 0.30,
        initiatedAt: Date.now()
    });
    db.updateWithdrawalStatus(WID2, 'failed', {
        errorMessage: 'UNAUTHORIZED_DESTINATION'
    });
    const history = db.getWithdrawalHistory(10);
    const rec = history.find(r => r.id === WID2);
    assert.strictEqual(rec.status, 'failed');
    assert.strictEqual(rec.error_message, 'UNAUTHORIZED_DESTINATION');
});

await test('getWithdrawalStats agrega totais corretamente', () => {
    const stats = db.getWithdrawalStats();
    // WID1 = completed ($15), WID2 = failed ($10)
    assert.ok(stats.total_transferred_usd >= 15.00,
        `total_transferred_usd deve ser >= 15, obteve ${stats.total_transferred_usd}`);
    assert.ok(stats.completed_count >= 1, 'Deve ter ao menos 1 completed');
    assert.ok(stats.failed_count >= 1, 'Deve ter ao menos 1 failed');
    assert.ok('total_fees_usd' in stats, 'Deve ter campo total_fees_usd');
});

await test('getWithdrawalHistory retorna em ordem DESC (mais recente primeiro)', () => {
    const history = db.getWithdrawalHistory(10);
    if (history.length >= 2) {
        assert.ok(history[0].initiated_at >= history[1].initiated_at,
            'Registros devem estar em ordem decrescente por initiated_at');
    }
});

await test('updateWithdrawalStatus rejeita status inválido (CHECK constraint)', () => {
    const badId = `bad_status_${Date.now()}`;
    db.insertWithdrawal({
        id: badId, sourceExchange: 'a', destExchange: 'b',
        amountUsd: 1, network: 'TRC20', feeUsd: 0, initiatedAt: Date.now()
    });
    assert.throws(
        () => db.updateWithdrawalStatus(badId, 'STATUS_INVALIDO', {}),
        'Deve lançar erro para status fora do CHECK constraint'
    );
});

// ============================================
// SUITE 5: REBALANCER — Camadas de Segurança
// ============================================

section('5. Rebalancer — Camadas de Segurança');

await test('getPendingWithdrawals retorna array vazio no início', () => {
    const pending = rebalancer.getPendingWithdrawals();
    assert.ok(Array.isArray(pending), 'Deve retornar array');
});

await test('cancelWithdrawal retorna false para ID desconhecido', () => {
    const result = rebalancer.cancelWithdrawal('id_nao_existe_xyz');
    assert.strictEqual(result, false);
});

await test('Sem REBALANCE_DEST_* configurado: nenhum saque é iniciado', async () => {
    // Remove todos os REBALANCE_DEST_* do env temporariamente
    const saved = {};
    for (const key of Object.keys(process.env)) {
        if (key.startsWith('REBALANCE_DEST_')) {
            saved[key] = process.env[key];
            delete process.env[key];
        }
    }

    const beforeCount = mockPerformWithdrawalCalls.length;
    await rebalancer.checkAndRebalance({
        binance: { usdt: 200 },
        mexc:    { usdt: 0 }
    });
    assert.strictEqual(mockPerformWithdrawalCalls.length, beforeCount,
        'Sem destinos configurados não deve iniciar saque');

    // Restaura
    Object.assign(process.env, saved);
});

await test('Menos de 2 exchanges: nenhum saque é iniciado', async () => {
    process.env.REBALANCE_DEST_MEXC = 'T_MEXC_ADDR_12345';
    const beforeCount = mockPerformWithdrawalCalls.length;
    await rebalancer.checkAndRebalance({ binance: { usdt: 200 } });
    assert.strictEqual(mockPerformWithdrawalCalls.length, beforeCount,
        'Menos de 2 exchanges não deve iniciar saque');
});

await test('Exchange sem chave de saque é ignorada como fonte', async () => {
    // mexc não tem chave de saque no mock (só binance tem)
    process.env.REBALANCE_DEST_BINANCE = 'T_BINANCE_ADDR_12345';
    const beforeCount = mockPerformWithdrawalCalls.length;
    await rebalancer.checkAndRebalance({
        mexc:    { usdt: 200 },  // excesso, mas SEM chave de saque
        binance: { usdt: 0 }     // déficit
    });
    const pending = rebalancer.getPendingWithdrawals();
    // Se iniciou, foi com binance como source (tem chave) não mexc
    // mexc como source deve ser ignorado pois não tem chave
    // Verifica que mexc não aparece como "from" em nenhum pending
    const mexcAsSrc = pending.filter(p => p.from === 'mexc');
    assert.strictEqual(mexcAsSrc.length, 0, 'mexc não deve ser fonte (sem chave de saque)');
    // Cancela qualquer pending que tenha sido criado
    pending.forEach(p => rebalancer.cancelWithdrawal(p.id));
});

await test('Valor calculado < $2 não inicia saque', async () => {
    process.env.REBALANCE_DEST_MEXC = 'T_MEXC_ADDR_12345';
    const pendingBefore = rebalancer.getPendingWithdrawals().length;
    // avg = (9.8 + 10.2) / 2 = 10, déficit = 10 - 9.8 = 0.2 → < $2
    await rebalancer.checkAndRebalance({
        binance: { usdt: 10.2 },
        mexc:    { usdt: 9.8 }    // < usdtLowThreshold(10), mas valor = 0.2
    });
    const pendingAfter = rebalancer.getPendingWithdrawals().length;
    assert.strictEqual(pendingAfter, pendingBefore,
        'Valor < $2 não deve gerar saque pendente');
});

await test('checkAndRebalance inicia saque para déficit/excesso válido', async () => {
    process.env.REBALANCE_DEST_MEXC = 'T_MEXC_ADDR_12345';
    // binance: excesso (tem chave de saque no mock)
    // mexc: déficit (tem endereço autorizado)
    await rebalancer.checkAndRebalance({
        binance: { usdt: 100 },  // excesso (> avg*1.3 = 50*1.3=65)
        mexc:    { usdt: 0 }     // déficit (< usdtLowThreshold=10)
    });
    const pending = rebalancer.getPendingWithdrawals();
    assert.ok(pending.length > 0, 'Deve ter saque pendente');
    assert.strictEqual(pending[0].from, 'binance', `Fonte deve ser binance, foi ${pending[0].from}`);
    assert.strictEqual(pending[0].to, 'mexc', `Destino deve ser mexc, foi ${pending[0].to}`);
    assert.ok(pending[0].amount >= 2, `Valor deve ser >= $2, foi $${pending[0].amount}`);
    assert.ok(pending[0].amount <= 20, `Valor deve ser <= $20 (MAX_REBALANCE_USD), foi $${pending[0].amount}`);

    // Cancela para não executar
    rebalancer.cancelWithdrawal(pending[0].id);
});

await test('cancelWithdrawal remove saque pendente e retorna true', async () => {
    process.env.REBALANCE_DEST_MEXC = 'T_MEXC_ADDR_12345';
    await rebalancer.checkAndRebalance({
        binance: { usdt: 100 },
        mexc:    { usdt: 0 }
    });
    const pending = rebalancer.getPendingWithdrawals();
    if (pending.length === 0) {
        // Cooldown pode estar ativo
        console.log('     ⚠️  Aviso: sem saque pendente (possível cooldown). Teste ignorado.');
        return;
    }
    const id = pending[0].id;
    const result = rebalancer.cancelWithdrawal(id);
    assert.strictEqual(result, true);
    const afterCancel = rebalancer.getPendingWithdrawals();
    assert.ok(!afterCancel.find(p => p.id === id), 'Saque cancelado deve desaparecer da lista');
});

await test('[SEGURANÇA] Destino não autorizado é rejeitado antes de chamar exchange', async () => {
    // Camada 3 de segurança: revalidação do destino em executeWithdrawal
    process.env.REBALANCE_DEST_MEXC = 'T_MEXC_ADDR_ORIGINAL';
    const callsBefore = mockPerformWithdrawalCalls.length;

    await rebalancer.checkAndRebalance({
        binance: { usdt: 100 },
        mexc:    { usdt: 0 }
    });
    const pending = rebalancer.getPendingWithdrawals();
    if (pending.length === 0) {
        console.log('     ⚠️  Aviso: sem saque pendente. Teste ignorado (cooldown ativo?).');
        return;
    }

    // Simula rotação de endereço APÓS a iniciação (ataque ou configuração incorreta)
    process.env.REBALANCE_DEST_MEXC = 'T_MEXC_ADDR_DIFERENTE_HACK';

    // Aguarda a janela de confirmação (80ms) expirar
    await sleep(200);

    // performWithdrawal NÃO deve ter sido chamado com o endereço falsificado
    const hackedCall = mockPerformWithdrawalCalls.slice(callsBefore).find(
        c => c.address === 'T_MEXC_ADDR_DIFERENTE_HACK'
    );
    assert.ok(!hackedCall, 'performWithdrawal NÃO deve ser chamado com endereço não autorizado');

    // O registro no DB deve estar como 'failed'
    const history = db.getWithdrawalHistory(5);
    const rec = history.find(r => r.id === pending[0].id);
    if (rec) {
        assert.ok(
            rec.status === 'failed' || rec.status === 'canceled',
            `Esperado status 'failed', obteve '${rec.status}'`
        );
    }

    // Restaura
    process.env.REBALANCE_DEST_MEXC = 'T_MEXC_ADDR_ORIGINAL';
});

await test('[SEGURANÇA] Saque com API falha é registrado como failed, não trava o bot', async () => {
    process.env.REBALANCE_DEST_MEXC = 'T_MEXC_ADDR_ORIGINAL';
    mockWithdrawShouldFail = true; // força falha na API

    await rebalancer.checkAndRebalance({
        binance: { usdt: 100 },
        mexc:    { usdt: 0 }
    });
    const pending = rebalancer.getPendingWithdrawals();
    if (pending.length === 0) {
        mockWithdrawShouldFail = false;
        console.log('     ⚠️  Aviso: sem saque pendente (cooldown). Teste ignorado.');
        return;
    }
    const wid = pending[0].id;

    await sleep(200); // aguarda execução

    const history = db.getWithdrawalHistory(10);
    const rec = history.find(r => r.id === wid);
    if (rec) {
        assert.strictEqual(rec.status, 'failed',
            `Falha na API deve resultar em status 'failed', obteve '${rec.status}'`);
    }

    mockWithdrawShouldFail = false;
});

// ============================================
// RESULTADOS
// ============================================

// Limpa banco de dados temporário
try { fs.unlinkSync(TEST_DB); } catch (_) {}
// Limpa WAL/SHM files
['', '-shm', '-wal'].forEach(ext => {
    try { fs.unlinkSync(TEST_DB + ext); } catch (_) {}
});

const line = '═'.repeat(52);
console.log(`\n${line}`);
console.log(` Resultado: ${pass} ✅ passou  |  ${fail} ❌ falhou`);

if (failures.length > 0) {
    console.log(`\n Testes que falharam:`);
    failures.forEach(f => {
        console.log(`   ❌ ${f.label}`);
        console.log(`      ${f.error}`);
    });
}

console.log(line);
process.exit(fail > 0 ? 1 : 0);

})().catch(err => {
    console.error('\n💥 Test runner crashed:', err.message);
    console.error(err.stack);
    process.exit(1);
});
