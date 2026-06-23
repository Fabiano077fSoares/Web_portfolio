/**
 * check_balances.js — Snapshot de saldos em todas as exchanges configuradas
 * Uso: node check_balances.js
 */

require('dotenv').config();
const ccxt = require('ccxt');

const EXCHANGES_CONFIG = [
    {
        name: 'Binance',
        key: process.env.BINANCE_API_KEY,
        secret: process.env.BINANCE_API_SECRET,
        create: (k, s) => new ccxt.binance({ apiKey: k, secret: s, enableRateLimit: true })
    },
    {
        name: 'MEXC',
        key: process.env.MEXC_API_KEY,
        secret: process.env.MEXC_API_SECRET,
        create: (k, s) => new ccxt.mexc({ apiKey: k, secret: s, enableRateLimit: true })
    },
    {
        name: 'Bitget',
        key: process.env.BITGET_API_KEY,
        secret: process.env.BITGET_API_SECRET,
        passphrase: process.env.BITGET_PASSPHRASE,
        create: (k, s, p) => new ccxt.bitget({ apiKey: k, secret: s, password: p, enableRateLimit: true })
    },
    {
        name: 'Bybit',
        key: process.env.BYBIT_API_KEY,
        secret: process.env.BYBIT_API_SECRET,
        create: (k, s) => new ccxt.bybit({ apiKey: k, secret: s, enableRateLimit: true })
    },
    {
        name: 'OKX',
        key: process.env.OKX_API_KEY,
        secret: process.env.OKX_API_SECRET,
        passphrase: process.env.OKX_PASSPHRASE,
        create: (k, s, p) => new ccxt.okx({ apiKey: k, secret: s, password: p, enableRateLimit: true })
    },
    {
        name: 'KuCoin',
        key: process.env.KUCOIN_API_KEY,
        secret: process.env.KUCOIN_API_SECRET,
        passphrase: process.env.KUCOIN_PASSPHRASE,
        create: (k, s, p) => new ccxt.kucoin({ apiKey: k, secret: s, password: p, enableRateLimit: true })
    },
    {
        name: 'Gate.io',
        key: process.env.GATEIO_API_KEY,
        secret: process.env.GATEIO_API_SECRET,
        create: (k, s) => new ccxt.gateio({ apiKey: k, secret: s, enableRateLimit: true })
    },
];

const STABLE_COINS = ['USDT', 'USDC', 'BUSD', 'FDUSD', 'DAI'];
const MIN_VALUE_USD = 0.50; // ignora saldos menores que $0.50

async function fetchBalance(config) {
    if (!config.key || !config.secret) {
        return { name: config.name, status: 'not_configured' };
    }

    try {
        const exchange = config.create(config.key, config.secret, config.passphrase);
        const balance = await exchange.fetchBalance();

        const holdings = {};
        let totalUsd = 0;

        for (const [asset, data] of Object.entries(balance.total)) {
            const amount = data || 0;
            if (amount < 0.000001) continue;

            let valueUsd = 0;
            if (STABLE_COINS.includes(asset)) {
                valueUsd = amount;
            } else {
                // Estimar valor em USD via ticker
                try {
                    const ticker = await exchange.fetchTicker(`${asset}/USDT`);
                    valueUsd = amount * (ticker.last || 0);
                } catch {
                    // Par não existe, tenta /USD ou ignora
                    try {
                        const ticker = await exchange.fetchTicker(`${asset}/USD`);
                        valueUsd = amount * (ticker.last || 0);
                    } catch {
                        valueUsd = 0;
                    }
                }
            }

            if (valueUsd >= MIN_VALUE_USD) {
                holdings[asset] = { amount, valueUsd };
                totalUsd += valueUsd;
            }
        }

        return { name: config.name, status: 'ok', holdings, totalUsd };
    } catch (err) {
        return { name: config.name, status: 'error', error: err.message };
    }
}

async function main() {
    console.log('\n════════════════════════════════════════════════════');
    console.log('   CryptoArb — Snapshot de Saldos');
    console.log(`   ${new Date().toLocaleString('pt-BR')}`);
    console.log('════════════════════════════════════════════════════\n');

    const results = await Promise.allSettled(
        EXCHANGES_CONFIG.map(cfg => fetchBalance(cfg))
    );

    let grandTotal = 0;
    const rows = [];

    for (const result of results) {
        const data = result.status === 'fulfilled' ? result.value : { name: '?', status: 'error', error: result.reason?.message };

        if (data.status === 'not_configured') {
            console.log(`  ${data.name.padEnd(10)} — não configurada (sem chaves no .env)\n`);
            continue;
        }

        if (data.status === 'error') {
            console.log(`  ${data.name.padEnd(10)} — ERRO: ${data.error}\n`);
            continue;
        }

        console.log(`  ┌─ ${data.name} — Total: $${data.totalUsd.toFixed(2)}`);
        for (const [asset, info] of Object.entries(data.holdings)) {
            const tag = STABLE_COINS.includes(asset) ? '(stablecoin)' : '';
            console.log(`  │  ${asset.padEnd(8)} ${info.amount.toFixed(6).padStart(14)}  ≈ $${info.valueUsd.toFixed(2)} ${tag}`);
        }
        console.log(`  └${'─'.repeat(48)}\n`);

        grandTotal += data.totalUsd;
        rows.push({ name: data.name, totalUsd: data.totalUsd, usdt: data.holdings['USDT']?.amount || 0 });
    }

    console.log('════════════════════════════════════════════════════');
    console.log(`  TOTAL GERAL: $${grandTotal.toFixed(2)}`);
    console.log('════════════════════════════════════════════════════\n');

    // Análise de balanceamento USDT
    const configured = rows.filter(r => r.usdt > 0 || r.totalUsd > 0);
    if (configured.length > 1) {
        const totalUsdt = configured.reduce((s, r) => s + r.usdt, 0);
        const avgUsdt = totalUsdt / configured.length;
        console.log('  Análise de USDT para rebalanceamento:');
        console.log(`  Média ideal por exchange: $${avgUsdt.toFixed(2)}\n`);
        for (const r of configured) {
            const diff = r.usdt - avgUsdt;
            const tag = diff > 5 ? '⬆ EXCESSO' : diff < -5 ? '⬇ DÉFICIT' : '  OK';
            console.log(`  ${r.name.padEnd(10)} USDT: $${r.usdt.toFixed(2).padStart(8)}  (${diff >= 0 ? '+' : ''}${diff.toFixed(2)})  ${tag}`);
        }
        console.log('');
    }
}

main().catch(console.error);
