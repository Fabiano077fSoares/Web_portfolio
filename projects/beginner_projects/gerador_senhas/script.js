// ===== Password Generator Application =====

class PasswordGenerator {
    constructor() {
        // DOM Elements
        this.passwordText = document.getElementById('password-text');
        this.copyBtn = document.getElementById('copy-btn');
        this.refreshBtn = document.getElementById('refresh-btn');
        this.generateBtn = document.getElementById('generate-btn');
        this.lengthSlider = document.getElementById('length-slider');
        this.lengthValue = document.getElementById('length-value');
        this.strengthFill = document.getElementById('strength-fill');
        this.strengthValue = document.getElementById('strength-value');
        this.historyList = document.getElementById('history-list');
        this.historyEmpty = document.getElementById('history-empty');
        this.clearHistoryBtn = document.getElementById('clear-history');
        this.toast = document.getElementById('toast');
        this.toastIcon = document.getElementById('toast-icon');
        this.toastMessage = document.getElementById('toast-message');

        // Checkboxes
        this.uppercaseCheck = document.getElementById('uppercase');
        this.lowercaseCheck = document.getElementById('lowercase');
        this.numbersCheck = document.getElementById('numbers');
        this.symbolsCheck = document.getElementById('symbols');
        this.excludeAmbiguousCheck = document.getElementById('exclude-ambiguous');

        // Character sets
        this.charSets = {
            uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lowercase: 'abcdefghijklmnopqrstuvwxyz',
            numbers: '0123456789',
            symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
        };

        this.ambiguousChars = 'lI1O0o';

        // State
        this.currentPassword = '';
        this.history = [];

        // Initialize
        this.loadHistory();
        this.init();
    }

    init() {
        // Generate button
        this.generateBtn.addEventListener('click', () => this.generatePassword());
        this.refreshBtn.addEventListener('click', () => this.generatePassword());

        // Copy button
        this.copyBtn.addEventListener('click', () => this.copyPassword());

        // Length slider
        this.lengthSlider.addEventListener('input', () => {
            this.lengthValue.textContent = this.lengthSlider.value;
            this.updateSliderBackground();
        });

        // Checkbox change events
        const checkboxes = [
            this.uppercaseCheck,
            this.lowercaseCheck,
            this.numbersCheck,
            this.symbolsCheck,
            this.excludeAmbiguousCheck
        ];

        checkboxes.forEach(cb => {
            cb.addEventListener('change', () => this.handleCheckboxChange(cb));
        });

        // Clear history
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Initial render
        this.updateSliderBackground();
        this.renderHistory();

        // Generate initial password
        this.generatePassword();
    }

    // ===== Password Generation =====

    generatePassword() {
        let charset = '';

        if (this.uppercaseCheck.checked) charset += this.charSets.uppercase;
        if (this.lowercaseCheck.checked) charset += this.charSets.lowercase;
        if (this.numbersCheck.checked) charset += this.charSets.numbers;
        if (this.symbolsCheck.checked) charset += this.charSets.symbols;

        if (!charset) {
            this.showToast('⚠️', 'Selecione ao menos um tipo de caractere');
            return;
        }

        // Remove ambiguous characters if option is checked
        if (this.excludeAmbiguousCheck.checked) {
            charset = charset.split('').filter(c => !this.ambiguousChars.includes(c)).join('');
        }

        const length = parseInt(this.lengthSlider.value);
        let password = '';

        // Use crypto API for secure random generation
        const array = new Uint32Array(length);
        window.crypto.getRandomValues(array);

        for (let i = 0; i < length; i++) {
            password += charset[array[i] % charset.length];
        }

        // Ensure at least one char from each selected type
        password = this.ensureCharTypes(password, charset, length);

        this.currentPassword = password;
        this.passwordText.textContent = password;
        this.updateStrength(password);
        this.addToHistory(password);

        // Add animation
        this.passwordText.style.animation = 'none';
        this.passwordText.offsetHeight; // force reflow
        this.passwordText.style.animation = 'fadeInPassword 0.4s ease';
    }

    ensureCharTypes(password, charset, length) {
        const types = [];
        if (this.uppercaseCheck.checked) types.push(this.getFilteredCharset('uppercase'));
        if (this.lowercaseCheck.checked) types.push(this.getFilteredCharset('lowercase'));
        if (this.numbersCheck.checked) types.push(this.getFilteredCharset('numbers'));
        if (this.symbolsCheck.checked) types.push(this.getFilteredCharset('symbols'));

        if (types.length === 0 || length < types.length) return password;

        let chars = password.split('');
        const array = new Uint32Array(types.length);
        window.crypto.getRandomValues(array);

        // Place one char from each type at random positions
        const positions = new Set();
        const posArray = new Uint32Array(types.length);
        window.crypto.getRandomValues(posArray);

        types.forEach((typeChars, i) => {
            let pos = posArray[i] % length;

            // Fix: generate a new random value inside the loop if the position is already taken
            while (positions.has(pos)) {
                const tempArray = new Uint32Array(1);
                window.crypto.getRandomValues(tempArray);
                pos = tempArray[0] % length;
            }
            positions.add(pos);

            // Check if password already has this type
            if (!chars.some(c => typeChars.includes(c))) {
                chars[pos] = typeChars[array[i] % typeChars.length];
            }
        });

        return chars.join('');
    }

    getFilteredCharset(type) {
        let chars = this.charSets[type];
        if (this.excludeAmbiguousCheck.checked) {
            chars = chars.split('').filter(c => !this.ambiguousChars.includes(c)).join('');
        }
        return chars;
    }

    // ===== Strength Calculation =====

    updateStrength(password) {
        const score = this.calculateStrength(password);
        let label, dataAttr;

        if (score < 30) {
            label = 'Fraca';
            dataAttr = 'weak';
        } else if (score < 55) {
            label = 'Média';
            dataAttr = 'medium';
        } else if (score < 80) {
            label = 'Forte';
            dataAttr = 'strong';
        } else {
            label = 'Muito Forte';
            dataAttr = 'very-strong';
        }

        this.strengthFill.setAttribute('data-strength', dataAttr);
        this.strengthValue.setAttribute('data-strength', dataAttr);
        this.strengthValue.textContent = label;
    }

    calculateStrength(password) {
        let score = 0;
        const len = password.length;

        // Length scoring
        if (len >= 8) score += 10;
        if (len >= 12) score += 15;
        if (len >= 16) score += 15;
        if (len >= 24) score += 10;
        if (len >= 32) score += 10;

        // Character variety
        const hasLower = /[a-z]/.test(password);
        const hasUpper = /[A-Z]/.test(password);
        const hasNumber = /[0-9]/.test(password);
        const hasSymbol = /[^a-zA-Z0-9]/.test(password);

        const typesUsed = [hasLower, hasUpper, hasNumber, hasSymbol].filter(Boolean).length;
        score += typesUsed * 10;

        // Bonus for mixing
        if (typesUsed >= 3) score += 10;
        if (typesUsed >= 4) score += 10;

        // Entropy estimation
        let poolSize = 0;
        if (hasLower) poolSize += 26;
        if (hasUpper) poolSize += 26;
        if (hasNumber) poolSize += 10;
        if (hasSymbol) poolSize += 30;

        const entropy = len * Math.log2(poolSize || 1);
        if (entropy > 60) score += 10;

        return Math.min(100, score);
    }

    // ===== Copy to Clipboard =====

    async copyPassword(password) {
        const textToCopy = password || this.currentPassword;
        if (!textToCopy || textToCopy === 'Clique em Gerar') {
            this.showToast('⚠️', 'Gere uma senha primeiro');
            return;
        }

        try {
            await navigator.clipboard.writeText(textToCopy);
            this.showToast('✓', 'Senha copiada!');

            // Visual feedback on copy button
            if (!password) {
                this.copyBtn.classList.add('copied');
                setTimeout(() => this.copyBtn.classList.remove('copied'), 1500);
            }
        } catch (err) {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = textToCopy;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            this.showToast('✓', 'Senha copiada!');
        }
    }

    // ===== Checkbox Handling =====

    handleCheckboxChange(changedCheckbox) {
        const checkboxes = [
            this.uppercaseCheck,
            this.lowercaseCheck,
            this.numbersCheck,
            this.symbolsCheck
        ];

        const activeCount = checkboxes.filter(cb => cb.checked).length;

        // Prevent unchecking all character types
        if (activeCount === 0) {
            changedCheckbox.checked = true;
            this.showToast('⚠️', 'Mantenha ao menos um tipo ativo');
            return;
        }
    }

    // ===== Password History =====

    addToHistory(password) {
        this.history.unshift({
            password,
            length: password.length,
            timestamp: Date.now()
        });

        // Keep only last 5
        if (this.history.length > 5) {
            this.history = this.history.slice(0, 5);
        }

        this.saveHistory();
        this.renderHistory();
    }

    renderHistory() {
        if (this.history.length === 0) {
            this.historyEmpty.classList.remove('hidden');
            // Clear any existing history items
            const items = this.historyList.querySelectorAll('.history-item');
            items.forEach(item => item.remove());
            return;
        }

        this.historyEmpty.classList.add('hidden');

        // Remove existing items
        const existingItems = this.historyList.querySelectorAll('.history-item');
        existingItems.forEach(item => item.remove());

        this.history.forEach((entry, index) => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <span class="history-password">${this.escapeHtml(entry.password)}</span>
                <div class="history-meta">
                    <span class="history-length">${entry.length} chars</span>
                    <button class="history-copy-btn" data-index="${index}" aria-label="Copiar">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                        </svg>
                    </button>
                </div>
            `;

            const copyBtn = item.querySelector('.history-copy-btn');
            copyBtn.addEventListener('click', () => {
                this.copyPassword(entry.password);
            });

            this.historyList.appendChild(item);
        });
    }

    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.renderHistory();
        this.showToast('🗑️', 'Histórico limpo!');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ===== Storage =====

    saveHistory() {
        try {
            localStorage.setItem('passwordHistory', JSON.stringify(this.history));
        } catch (e) {
            console.warn('Could not save history to localStorage');
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('passwordHistory');
            if (saved) {
                this.history = JSON.parse(saved);
            }
        } catch (e) {
            console.warn('Could not load history from localStorage');
        }
    }

    // ===== Slider Background =====

    updateSliderBackground() {
        const min = this.lengthSlider.min;
        const max = this.lengthSlider.max;
        const value = this.lengthSlider.value;
        const percentage = ((value - min) / (max - min)) * 100;

        this.lengthSlider.style.background = `linear-gradient(to right, #6366f1 0%, #a855f7 ${percentage}%, rgba(255,255,255,0.05) ${percentage}%)`;
    }

    // ===== Toast =====

    showToast(icon, message) {
        this.toastIcon.textContent = icon;
        this.toastMessage.textContent = message;
        this.toast.classList.add('show');

        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 2500);
    }

    // ===== Keyboard =====

    handleKeyboard(e) {
        // Space or Enter to generate
        if (e.code === 'Space' && document.activeElement === document.body) {
            e.preventDefault();
            this.generatePassword();
        }

        // Ctrl/Cmd + C to copy (when no text selected)
        if ((e.ctrlKey || e.metaKey) && e.key === 'c' && !window.getSelection().toString()) {
            this.copyPassword();
        }
    }
}

// ===== CSS Animation Keyframe (injected) =====
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInPassword {
        from {
            opacity: 0;
            transform: translateY(-5px);
            filter: blur(4px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
            filter: blur(0);
        }
    }
`;
document.head.appendChild(style);

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    window.passwordGenerator = new PasswordGenerator();
    console.log('🔐 Password Generator initialized!');
});
