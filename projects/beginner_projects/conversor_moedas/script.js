/**
 * Currency Converter Application
 * Using Frankfurter API (https://www.frankfurter.app)
 */

class CurrencyConverter {
    constructor() {
        // API Configuration
        this.apiBase = 'https://api.frankfurter.app';

        // DOM Elements
        this.amountInput = document.getElementById('amount');
        this.fromSelect = document.getElementById('from-currency');
        this.toSelect = document.getElementById('to-currency');
        this.swapBtn = document.getElementById('swap-btn');
        this.resultValue = document.getElementById('result-value');
        this.resultFrom = document.getElementById('from-display');
        this.resultTo = document.getElementById('to-display');
        this.exchangeRateText = document.getElementById('exchange-rate');
        this.lastUpdateText = document.getElementById('last-update');
        this.loadingOverlay = document.getElementById('loading');
        this.resultContent = document.getElementById('result-content');
        this.toast = document.getElementById('toast');
        this.toastMessage = document.getElementById('toast-message');

        // State
        this.currencies = {};
        this.rates = {};
        this.isLoading = false;

        // Initialize
        this.init();
    }

    async init() {
        // Load initial data
        await this.fetchCurrencies();
        this.loadSettings();

        // Event Listeners
        this.amountInput.addEventListener('input', () => this.handleInput());
        this.fromSelect.addEventListener('change', () => this.handleConversion());
        this.toSelect.addEventListener('change', () => this.handleConversion());
        this.swapBtn.addEventListener('click', () => this.swapCurrencies());

        // Initial Conversion
        this.handleConversion();
    }

    /**
     * Fetch list of supported currencies from API
     */
    async fetchCurrencies() {
        try {
            this.setLoading(true);
            const response = await fetch(`${this.apiBase}/currencies`);
            if (!response.ok) throw new Error('Falha ao carregar moedas');

            this.currencies = await response.ok ? await response.json() : {};
            this.populateSelects();
        } catch (error) {
            console.error('Error fetching currencies:', error);
            this.showToast('Erro ao carregar lista de moedas. Tente novamente.');
        } finally {
            this.setLoading(false);
        }
    }

    /**
     * Populate the select elements with currency options
     */
    populateSelects() {
        const sortedCurrencies = Object.keys(this.currencies).sort();

        const createOptions = (select) => {
            select.innerHTML = '';
            sortedCurrencies.forEach(code => {
                const option = document.createElement('option');
                option.value = code;
                option.textContent = `${code} - ${this.currencies[code]}`;
                select.appendChild(option);
            });
        };

        createOptions(this.fromSelect);
        createOptions(this.toSelect);

        // Default selections if no settings found
        this.fromSelect.value = 'USD';
        this.toSelect.value = 'BRL';
    }

    /**
     * Handle amount input with a small debounce
     */
    handleInput() {
        if (this.debounceTimeout) clearTimeout(this.debounceTimeout);
        this.debounceTimeout = setTimeout(() => {
            this.handleConversion();
        }, 300);
    }

    /**
     * Main conversion logic
     */
    async handleConversion() {
        const amount = parseFloat(this.amountInput.value);
        const from = this.fromSelect.value;
        const to = this.toSelect.value;

        if (isNaN(amount) || amount <= 0) {
            this.updateUI(0, 0);
            return;
        }

        if (from === to) {
            this.updateUI(amount, 1);
            return;
        }

        try {
            this.setLoading(true);
            const response = await fetch(`${this.apiBase}/latest?amount=${amount}&from=${from}&to=${to}`);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Erro na conversão');
            }

            const data = await response.json();
            const convertedValue = data.rates[to];
            const rate = convertedValue / amount;

            this.updateUI(convertedValue, rate);
            this.saveSettings();
        } catch (error) {
            console.error('Conversion error:', error);
            this.showToast('Ocorreu um erro ao realizar a conversão.');
        } finally {
            this.setLoading(false);
        }
    }

    /**
     * Swap the "from" and "to" currencies
     */
    swapCurrencies() {
        const temp = this.fromSelect.value;
        this.fromSelect.value = this.toSelect.value;
        this.toSelect.value = temp;

        // Trigger conversion with animation
        this.resultContent.style.animation = 'none';
        this.resultContent.offsetHeight; // Reflow
        this.resultContent.style.animation = 'fadeIn 0.4s ease';

        this.handleConversion();
    }

    /**
     * Update the UI results
     */
    updateUI(value, rate) {
        const amount = this.amountInput.value || 0;
        const from = this.fromSelect.value;
        const to = this.toSelect.value;

        // Animate counting value if it's a valid conversion
        this.resultValue.textContent = value.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        this.resultFrom.textContent = `${amount} ${from} =`;
        this.resultTo.textContent = to;

        this.exchangeRateText.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;

        const now = new Date();
        this.lastUpdateText.textContent = `Última atualização: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }

    /**
     * Manage loading state
     */
    setLoading(loading) {
        this.isLoading = loading;
        if (loading) {
            this.loadingOverlay.classList.remove('hidden');
            this.resultContent.classList.add('hidden');
        } else {
            this.loadingOverlay.classList.add('hidden');
            this.resultContent.classList.remove('hidden');
        }
    }

    /**
     * Persistence logic
     */
    saveSettings() {
        const settings = {
            from: this.fromSelect.value,
            to: this.toSelect.value
        };
        localStorage.setItem('currencySettings', JSON.stringify(settings));
    }

    loadSettings() {
        const saved = localStorage.getItem('currencySettings');
        if (saved) {
            const settings = JSON.parse(saved);
            if (this.currencies[settings.from]) this.fromSelect.value = settings.from;
            if (this.currencies[settings.to]) this.toSelect.value = settings.to;
        }
    }

    /**
     * Display a toast notification
     */
    showToast(message) {
        this.toastMessage.textContent = message;
        this.toast.classList.add('show');
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    new CurrencyConverter();
    console.log('💰 Currency Converter initialized!');
});
