// ===== Calculator Class =====
class Calculator {
    constructor() {
        // Display elements
        this.historyDisplay = document.getElementById('history');
        this.expressionDisplay = document.getElementById('expression');
        this.currentDisplay = document.getElementById('current');

        // Mode elements
        this.basicModeBtn = document.getElementById('basic-mode');
        this.scientificModeBtn = document.getElementById('scientific-mode');
        this.scientificButtons = document.getElementById('scientific-buttons');

        // History elements
        this.historyToggle = document.getElementById('history-toggle');
        this.historyPanel = document.getElementById('history-panel');
        this.historyList = document.getElementById('history-list');
        this.clearHistoryBtn = document.getElementById('clear-history');

        // Calculator state
        this.currentValue = '0';
        this.previousValue = '';
        this.operation = null;
        this.shouldResetDisplay = false;
        this.expression = '';
        this.calculationHistory = [];
        this.waitingForSecondOperand = false;

        // Load history from localStorage
        this.loadHistory();

        // Initialize
        this.init();
    }

    init() {
        // Basic button events
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', (e) => this.handleButtonClick(e));
        });

        // Mode toggle events
        this.basicModeBtn.addEventListener('click', () => this.setMode('basic'));
        this.scientificModeBtn.addEventListener('click', () => this.setMode('scientific'));

        // History toggle
        this.historyToggle.addEventListener('click', () => this.toggleHistory());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Update display
        this.updateDisplay();
    }

    handleButtonClick(e) {
        const button = e.currentTarget;
        const value = button.dataset.value;
        const action = button.dataset.action;

        // Add pressed animation
        button.classList.add('pressed');
        setTimeout(() => button.classList.remove('pressed'), 100);

        if (value !== undefined) {
            this.inputNumber(value);
        } else if (action) {
            this.handleAction(action);
        }
    }

    handleAction(action) {
        switch (action) {
            // Basic operations
            case 'add':
                this.setOperation('+');
                break;
            case 'subtract':
                this.setOperation('-');
                break;
            case 'multiply':
                this.setOperation('×');
                break;
            case 'divide':
                this.setOperation('÷');
                break;
            case 'percent':
                this.calculatePercent();
                break;
            case 'equals':
                this.calculate();
                break;
            case 'clear':
                this.clear();
                break;
            case 'backspace':
                this.backspace();
                break;
            case 'decimal':
                this.inputDecimal();
                break;
            case 'negate':
                this.negate();
                break;

            // Scientific operations
            case 'sin':
                this.applyFunction('sin');
                break;
            case 'cos':
                this.applyFunction('cos');
                break;
            case 'tan':
                this.applyFunction('tan');
                break;
            case 'log':
                this.applyFunction('log');
                break;
            case 'ln':
                this.applyFunction('ln');
                break;
            case 'sqrt':
                this.applyFunction('sqrt');
                break;
            case 'pow2':
                this.applyFunction('pow2');
                break;
            case 'pow3':
                this.applyFunction('pow3');
                break;
            case 'powY':
                this.setOperation('^');
                break;
            case 'factorial':
                this.applyFunction('factorial');
                break;
            case 'pi':
                this.inputConstant(Math.PI);
                break;
            case 'e':
                this.inputConstant(Math.E);
                break;
            case 'abs':
                this.applyFunction('abs');
                break;
            case 'inv':
                this.applyFunction('inv');
                break;
            case 'exp':
                this.setOperation('E');
                break;
            case 'mod':
                this.setOperation('mod');
                break;
        }
    }

    inputNumber(num) {
        if (this.shouldResetDisplay) {
            this.currentValue = num;
            this.shouldResetDisplay = false;
        } else {
            if (this.currentValue === '0' && num !== '.') {
                this.currentValue = num;
            } else {
                // Limit input length
                if (this.currentValue.length < 16) {
                    this.currentValue += num;
                }
            }
        }
        this.updateDisplay();
    }

    inputDecimal() {
        if (this.shouldResetDisplay) {
            this.currentValue = '0.';
            this.shouldResetDisplay = false;
        } else if (!this.currentValue.includes('.')) {
            this.currentValue += '.';
        }
        this.updateDisplay();
    }

    inputConstant(value) {
        this.currentValue = value.toString();
        this.shouldResetDisplay = true;
        this.updateDisplay();
    }

    negate() {
        if (this.currentValue !== '0') {
            if (this.currentValue.startsWith('-')) {
                this.currentValue = this.currentValue.slice(1);
            } else {
                this.currentValue = '-' + this.currentValue;
            }
            this.updateDisplay();
        }
    }

    setOperation(op) {
        if (this.operation && !this.shouldResetDisplay) {
            this.calculate(false);
        }

        this.previousValue = this.currentValue;
        this.operation = op;
        this.expression = `${this.formatNumber(parseFloat(this.previousValue))} ${this.getOperatorSymbol(op)}`;
        this.shouldResetDisplay = true;
        this.updateDisplay();
    }

    getOperatorSymbol(op) {
        const symbols = {
            '+': '+',
            '-': '−',
            '×': '×',
            '÷': '÷',
            '^': '^',
            'mod': 'mod',
            'E': 'E'
        };
        return symbols[op] || op;
    }

    calculate(addToHistory = true) {
        if (!this.operation || this.previousValue === '') return;

        const prev = parseFloat(this.previousValue);
        const current = parseFloat(this.currentValue);
        let result;

        switch (this.operation) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '×':
                result = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.showError('Erro: Divisão por zero');
                    return;
                }
                result = prev / current;
                break;
            case '^':
                result = Math.pow(prev, current);
                break;
            case 'mod':
                result = prev % current;
                break;
            case 'E':
                result = prev * Math.pow(10, current);
                break;
            default:
                return;
        }

        const fullExpression = `${this.formatNumber(prev)} ${this.getOperatorSymbol(this.operation)} ${this.formatNumber(current)}`;

        if (addToHistory) {
            this.addToHistory(fullExpression, result);
        }

        this.historyDisplay.textContent = fullExpression + ' =';
        this.currentValue = this.formatResult(result);
        this.expression = '';
        this.operation = null;
        this.previousValue = '';
        this.shouldResetDisplay = true;
        this.updateDisplay();
    }

    calculatePercent() {
        const current = parseFloat(this.currentValue);

        if (this.operation && this.previousValue !== '') {
            // Percent of previous value
            const prev = parseFloat(this.previousValue);
            this.currentValue = ((prev * current) / 100).toString();
        } else {
            // Just divide by 100
            this.currentValue = (current / 100).toString();
        }

        this.updateDisplay();
    }

    applyFunction(func) {
        const current = parseFloat(this.currentValue);
        let result;
        let funcName = func;

        switch (func) {
            case 'sin':
                result = Math.sin(current * Math.PI / 180); // Degrees
                break;
            case 'cos':
                result = Math.cos(current * Math.PI / 180);
                break;
            case 'tan':
                result = Math.tan(current * Math.PI / 180);
                break;
            case 'log':
                if (current <= 0) {
                    this.showError('Erro: Valor inválido');
                    return;
                }
                result = Math.log10(current);
                break;
            case 'ln':
                if (current <= 0) {
                    this.showError('Erro: Valor inválido');
                    return;
                }
                result = Math.log(current);
                break;
            case 'sqrt':
                if (current < 0) {
                    this.showError('Erro: Raiz de negativo');
                    return;
                }
                result = Math.sqrt(current);
                funcName = '√';
                break;
            case 'pow2':
                result = Math.pow(current, 2);
                funcName = '²';
                break;
            case 'pow3':
                result = Math.pow(current, 3);
                funcName = '³';
                break;
            case 'factorial':
                if (current < 0 || !Number.isInteger(current) || current > 170) {
                    this.showError('Erro: Valor inválido');
                    return;
                }
                result = this.factorial(current);
                funcName = '!';
                break;
            case 'abs':
                result = Math.abs(current);
                break;
            case 'inv':
                if (current === 0) {
                    this.showError('Erro: Divisão por zero');
                    return;
                }
                result = 1 / current;
                funcName = '1/x';
                break;
            default:
                return;
        }

        const expression = func === 'pow2' || func === 'pow3' || func === 'factorial'
            ? `${this.formatNumber(current)}${funcName}`
            : `${funcName}(${this.formatNumber(current)})`;

        this.addToHistory(expression, result);
        this.historyDisplay.textContent = expression + ' =';
        this.currentValue = this.formatResult(result);
        this.shouldResetDisplay = true;
        this.updateDisplay();
    }

    factorial(n) {
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    clear() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operation = null;
        this.expression = '';
        this.shouldResetDisplay = false;
        this.historyDisplay.textContent = '';
        this.updateDisplay();
    }

    backspace() {
        if (this.shouldResetDisplay) {
            this.clear();
            return;
        }

        if (this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
        this.updateDisplay();
    }

    formatResult(num) {
        if (!isFinite(num)) {
            return 'Erro';
        }

        // Handle very small numbers
        if (Math.abs(num) < 1e-10 && num !== 0) {
            return num.toExponential(8);
        }

        // Handle very large numbers
        if (Math.abs(num) > 1e12) {
            return num.toExponential(8);
        }

        // Round to avoid floating point issues
        const rounded = Math.round(num * 1e10) / 1e10;

        // Format the number
        let formatted = rounded.toString();

        // Limit decimal places
        if (formatted.includes('.') && formatted.split('.')[1].length > 10) {
            formatted = rounded.toFixed(10).replace(/\.?0+$/, '');
        }

        return formatted;
    }

    formatNumber(num) {
        if (Number.isInteger(num) && Math.abs(num) < 1e12) {
            return num.toLocaleString('pt-BR');
        }
        return num.toString();
    }

    showError(message) {
        this.currentValue = message;
        this.shouldResetDisplay = true;
        this.updateDisplay();
    }

    updateDisplay() {
        // Update current value display
        let displayValue = this.currentValue;

        // Format with thousand separators for display (but keep actual value)
        if (!displayValue.includes('Erro') && !displayValue.includes('e')) {
            const parts = displayValue.split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
            displayValue = parts.join(',');
        }

        this.currentDisplay.textContent = displayValue;
        this.expressionDisplay.textContent = this.expression;

        // Adjust font size based on content length
        const length = displayValue.length;
        this.currentDisplay.classList.remove('small', 'smaller');
        if (length > 12) {
            this.currentDisplay.classList.add('smaller');
        } else if (length > 9) {
            this.currentDisplay.classList.add('small');
        }
    }

    // ===== Mode Management =====
    setMode(mode) {
        if (mode === 'scientific') {
            this.scientificButtons.classList.remove('hidden');
            this.scientificModeBtn.classList.add('active');
            this.basicModeBtn.classList.remove('active');
        } else {
            this.scientificButtons.classList.add('hidden');
            this.basicModeBtn.classList.add('active');
            this.scientificModeBtn.classList.remove('active');
        }
    }

    // ===== History Management =====
    toggleHistory() {
        this.historyPanel.classList.toggle('hidden');
        this.historyToggle.classList.toggle('active');
        this.renderHistory();
    }

    addToHistory(expression, result) {
        const entry = {
            expression,
            result: this.formatResult(result),
            timestamp: Date.now()
        };

        this.calculationHistory.unshift(entry);

        // Limit history to 50 entries
        if (this.calculationHistory.length > 50) {
            this.calculationHistory.pop();
        }

        this.saveHistory();
        this.renderHistory();
    }

    renderHistory() {
        if (this.calculationHistory.length === 0) {
            this.historyList.innerHTML = '<p class="history-empty">Nenhum cálculo ainda</p>';
            return;
        }

        this.historyList.innerHTML = this.calculationHistory.map(entry => `
            <div class="history-item" data-result="${entry.result}">
                <div class="expression">${entry.expression} =</div>
                <div class="result">${entry.result}</div>
            </div>
        `).join('');

        // Add click handlers to use history values
        this.historyList.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                this.currentValue = item.dataset.result;
                this.shouldResetDisplay = true;
                this.updateDisplay();
                this.toggleHistory();
            });
        });
    }

    clearHistory() {
        this.calculationHistory = [];
        this.saveHistory();
        this.renderHistory();
    }

    saveHistory() {
        try {
            localStorage.setItem('calculatorHistory', JSON.stringify(this.calculationHistory));
        } catch (e) {
            console.warn('Could not save history to localStorage');
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('calculatorHistory');
            if (saved) {
                this.calculationHistory = JSON.parse(saved);
            }
        } catch (e) {
            console.warn('Could not load history from localStorage');
        }
    }

    // ===== Keyboard Support =====
    handleKeyboard(e) {
        // Prevent default for calculator keys
        if (/^[0-9.\+\-\*\/\=%]$/.test(e.key) ||
            ['Enter', 'Backspace', 'Escape', 'Delete'].includes(e.key)) {
            e.preventDefault();
        }

        // Numbers
        if (/^[0-9]$/.test(e.key)) {
            this.inputNumber(e.key);
            this.highlightButton(`[data-value="${e.key}"]`);
        }

        // Decimal point
        if (e.key === '.' || e.key === ',') {
            this.inputDecimal();
            this.highlightButton('[data-action="decimal"]');
        }

        // Operators
        switch (e.key) {
            case '+':
                this.setOperation('+');
                this.highlightButton('[data-action="add"]');
                break;
            case '-':
                this.setOperation('-');
                this.highlightButton('[data-action="subtract"]');
                break;
            case '*':
                this.setOperation('×');
                this.highlightButton('[data-action="multiply"]');
                break;
            case '/':
                this.setOperation('÷');
                this.highlightButton('[data-action="divide"]');
                break;
            case '%':
                this.calculatePercent();
                this.highlightButton('[data-action="percent"]');
                break;
            case 'Enter':
            case '=':
                this.calculate();
                this.highlightButton('[data-action="equals"]');
                break;
            case 'Backspace':
                this.backspace();
                this.highlightButton('[data-action="backspace"]');
                break;
            case 'Escape':
            case 'Delete':
                this.clear();
                this.highlightButton('[data-action="clear"]');
                break;
        }
    }

    highlightButton(selector) {
        const button = document.querySelector(selector);
        if (button) {
            button.classList.add('pressed');
            setTimeout(() => button.classList.remove('pressed'), 100);
        }
    }
}

// ===== Initialize Calculator =====
document.addEventListener('DOMContentLoaded', () => {
    window.calculator = new Calculator();
    console.log('🧮 Calculator initialized!');
});
