/**
 * Finanças Pro - Gerenciador de Despesas
 * Lógica de Transações, Dashboard e Gráficos
 */

document.addEventListener('DOMContentLoaded', () => {
    // ===== State & Elements =====
    let transactions = JSON.parse(localStorage.getItem('finanças_pro_data')) || [];
    let myChart = null;

    const balanceEl = document.getElementById('total-balance');
    const incomeEl = document.getElementById('total-income');
    const expensesEl = document.getElementById('total-expenses');
    const transactionForm = document.getElementById('transaction-form');
    const transactionList = document.getElementById('transaction-list');
    const dateDisplay = document.getElementById('current-date');
    const clearBtn = document.getElementById('clear-all');
    const monthFilter = document.getElementById('month-filter');
    const downloadToggle = document.getElementById('download-toggle');
    const downloadMenu = document.getElementById('download-menu');
    const downloadPdfBtn = document.getElementById('download-pdf');
    const downloadTxtBtn = document.getElementById('download-txt');
    const chartEmptyEl = document.getElementById('chart-empty');
    const chartTotalEl = document.getElementById('chart-total');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');

    // ===== Export Modal Elements =====
    const exportModal = document.getElementById('export-modal');
    const exportTitle = document.getElementById('export-modal-title');
    const exportInstructions = document.getElementById('export-modal-instructions');
    const exportPreview = document.getElementById('export-preview');
    const exportPdfPreview = document.getElementById('export-pdf-preview');
    const exportCopyBtn = document.getElementById('export-copy');
    const exportCloseBtn = document.getElementById('export-close');

    let currentExportType = null; // 'txt' or 'pdf'

    // ===== Tab Navigation =====
    const navItems = document.querySelectorAll('.nav-item');
    const tabs = document.querySelectorAll('.tab-content');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.dataset.tab;

            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            tabs.forEach(tab => {
                tab.classList.remove('active');
                if (tab.id === target) tab.classList.add('active');
            });

            // Re-render chart if switching to dashboard
            if (target === 'dashboard') initDashboard();
        });
    });

    // ===== Theme Logic =====
    function initTheme() {
        const savedTheme = localStorage.getItem('finanças_pro_theme');
        if (savedTheme === 'light') {
            document.body.classList.add('light-mode');
            themeIcon.className = 'ph ph-moon nav-icon';
        }
    }

    themeToggle.addEventListener('click', () => {
        const isLight = document.body.classList.toggle('light-mode');
        localStorage.setItem('finanças_pro_theme', isLight ? 'light' : 'dark');

        // Update Icon
        themeIcon.className = isLight ? 'ph ph-moon nav-icon' : 'ph ph-sun nav-icon';

        // Re-render chart to update colors if on dashboard
        if (document.getElementById('dashboard').classList.contains('active')) {
            initDashboard();
        }
    });

    // ===== Core Functions =====

    function init() {
        populateFilters();
        updateUI();
        initDashboard();
        renderDate();
    }

    function populateFilters() {
        // Get all unique months from transactions
        const months = [...new Set(transactions.map(t => {
            const date = new Date(t.date || Date.now());
            return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        }))].sort();

        // If no transactions, add current month
        if (months.length === 0) {
            const now = new Date();
            months.push(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
        }

        monthFilter.innerHTML = '<option value="all">Todo o Período</option>';
        months.forEach(m => {
            const [year, month] = m.split('-');
            const date = new Date(year, month - 1);
            const label = date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
            monthFilter.innerHTML += `<option value="${m}">${label.charAt(0).toUpperCase() + label.slice(1)}</option>`;
        });

        // Set to current month by default if not set
        if (!monthFilter.value || monthFilter.value === 'all') {
            const now = new Date();
            const current = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            if (months.includes(current)) {
                monthFilter.value = current;
            } else {
                monthFilter.value = 'all';
            }
        }
    }

    function renderDate() {
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        dateDisplay.textContent = new Date().toLocaleDateString('pt-BR', options);
    }

    function updateStorage() {
        localStorage.setItem('finanças_pro_data', JSON.stringify(transactions));
        updateUI();
        if (document.getElementById('dashboard').classList.contains('active')) {
            initDashboard();
        }
    }

    function getFilteredTransactions() {
        const filter = monthFilter.value;
        if (filter === 'all') return transactions;

        const [year, month] = filter.split('-').map(Number);
        return transactions.filter(t => {
            const d = new Date(t.date || Date.now());
            return d.getFullYear() === year && (d.getMonth() + 1) === month;
        });
    }

    function updateUI() {
        const filtered = getFilteredTransactions();

        // Calculate Totals
        const income = filtered
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + t.amount, 0);

        const expenses = filtered
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0);

        const balance = income - expenses;

        // Update Stats Cards
        balanceEl.textContent = formatCurrency(balance);
        incomeEl.textContent = formatCurrency(income);
        expensesEl.textContent = formatCurrency(expenses);

        // Render List
        renderTransactions(filtered);
    }

    function formatCurrency(value) {
        return value.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    }

    function parseCurrencyInput(value) {
        // PT-BR handles dots as thousands separators and commas as decimals
        // 1. Remove all dots (thousands separator)
        // 2. Replace comma with dot (decimal separator)
        // 3. Keep only numbers, dot, and minus sign
        let cleanValue = value.replace(/\./g, '');
        cleanValue = cleanValue.replace(',', '.');
        cleanValue = cleanValue.replace(/[^0-9.-]/g, '');

        return parseFloat(cleanValue);
    }

    function renderTransactions(list) {
        transactionList.innerHTML = '';

        if (list.length === 0) {
            transactionList.innerHTML = `
                <li class="empty-msg">
                    <i class="ph ph-receipt"></i>
                    <p>Nenhuma transação registrada neste período.</p>
                </li>`;
            return;
        }

        // Reverse to show newest first
        [...list].reverse().forEach((t) => {
            const realIndex = transactions.findIndex(item => item.id === t.id);
            const li = document.createElement('li');
            li.className = `transaction-item ${t.type}`;
            li.innerHTML = `
                <div class="item-info">
                    <span class="item-desc">${t.description}</span>
                    <span class="item-category">${t.category}</span>
                </div>
                <div style="display:flex; align-items:center;">
                    <span class="item-amount">${t.type === 'expense' ? '-' : '+'}${formatCurrency(t.amount)}</span>
                    <button class="btn-delete" data-index="${realIndex}">
                        <i class="ph ph-trash"></i>
                    </button>
                </div>
            `;
            transactionList.appendChild(li);
        });
    }

    // ===== Dashboard & Chart =====

    function initDashboard() {
        const filtered = getFilteredTransactions();
        const ctx = document.getElementById('categoryChart').getContext('2d');

        // Prepare Category Data
        const categoryData = {};
        const expenses = filtered.filter(t => t.type === 'expense');

        expenses.forEach(t => {
            categoryData[t.category] = (categoryData[t.category] || 0) + t.amount;
        });

        const labels = Object.keys(categoryData);
        const values = Object.values(categoryData);
        const totalExpenses = values.reduce((acc, v) => acc + v, 0);

        chartTotalEl.textContent = `Total: ${formatCurrency(totalExpenses)}`;

        if (myChart) myChart.destroy();

        if (labels.length === 0) {
            chartEmptyEl.classList.remove('hidden');
            document.getElementById('categoryChart').classList.add('hidden');
            return;
        } else {
            chartEmptyEl.classList.add('hidden');
            document.getElementById('categoryChart').classList.remove('hidden');
        }

        myChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: [
                        '#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#94a3b8'
                    ],
                    borderWidth: 0,
                    hoverOffset: 20
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: document.body.classList.contains('light-mode') ? '#64748b' : '#94a3b8',
                            font: { family: 'Outfit', size: 14 },
                            padding: 20
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const value = context.raw;
                                const percentage = ((value / totalExpenses) * 100).toFixed(1);
                                return `${context.label}: ${formatCurrency(value)} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '70%'
            }
        });
    }

    // ===== Event Handlers =====

    transactionForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const description = document.getElementById('desc').value;
        const amountValue = document.getElementById('amount').value;
        const amount = parseCurrencyInput(amountValue);
        const type = document.getElementById('type').value;
        const category = document.getElementById('category').value;

        if (!description || isNaN(amount)) return;

        transactions.push({
            id: Date.now(),
            date: new Date().toISOString(),
            description,
            amount,
            type,
            category
        });

        transactionForm.reset();
        showNotification('Transação adicionada com sucesso!');
        populateFilters(); // Refresh filters in case of new month
        updateStorage();
    });

    // ===== Custom Confirm Modal =====
    const confirmModal = document.getElementById('confirm-modal');
    const confirmMsg = document.getElementById('confirm-modal-msg');
    const confirmOkBtn = document.getElementById('confirm-ok');
    const confirmCancelBtn = document.getElementById('confirm-cancel');

    function showConfirm(message) {
        return new Promise((resolve) => {
            confirmMsg.textContent = message;
            confirmModal.classList.remove('hidden');

            function cleanup() {
                confirmModal.classList.add('hidden');
                confirmOkBtn.removeEventListener('click', onOk);
                confirmCancelBtn.removeEventListener('click', onCancel);
            }
            function onOk() { cleanup(); resolve(true); }
            function onCancel() { cleanup(); resolve(false); }

            confirmOkBtn.addEventListener('click', onOk);
            confirmCancelBtn.addEventListener('click', onCancel);
        });
    }

    // Delete Event Delegation
    transactionList.addEventListener('click', async (e) => {
        const deleteBtn = e.target.closest('.btn-delete');
        if (deleteBtn) {
            const index = parseInt(deleteBtn.dataset.index);
            const confirmed = await showConfirm('Deseja excluir esta transação?');
            if (confirmed) {
                transactions.splice(index, 1);
                showNotification('Transação removida.');
                populateFilters();
                updateStorage();
            }
        }
    });

    clearBtn.addEventListener('click', async () => {
        const confirmed = await showConfirm('Tem certeza que deseja limpar todo o histórico?');
        if (confirmed) {
            transactions = [];
            populateFilters();
            updateStorage();
            showNotification('Histórico limpo.');
        }
    });

    monthFilter.addEventListener('change', () => {
        updateUI();
        if (document.getElementById('dashboard').classList.contains('active')) {
            initDashboard();
        }
    });

    // ===== Download Dropdown & Export =====
    downloadToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        downloadMenu.classList.toggle('hidden');
    });

    document.addEventListener('click', () => {
        downloadMenu.classList.add('hidden');
    });

    function buildExportText() {
        const filtered = getFilteredTransactions();
        const income = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const expenses = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        const balance = income - expenses;

        let text = '═══════════════════════════════════════════\n';
        text += '           FINANÇAS PRO - RELATÓRIO         \n';
        text += '═══════════════════════════════════════════\n';
        text += `Data de exportação: ${new Date().toLocaleDateString('pt-BR')}\n\n`;

        text += '── RESUMO ──────────────────────────────────\n';
        text += `  Receitas:   ${formatCurrency(income)}\n`;
        text += `  Despesas:   ${formatCurrency(expenses)}\n`;
        text += `  Saldo:      ${formatCurrency(balance)}\n\n`;

        text += '── TRANSAÇÕES ──────────────────────────────\n';
        if (filtered.length === 0) {
            text += '  Nenhuma transação registrada.\n';
        } else {
            filtered.forEach((t, i) => {
                const sign = t.type === 'expense' ? '-' : '+';
                const date = new Date(t.date).toLocaleDateString('pt-BR');
                text += `  ${(i + 1).toString().padStart(2, '0')}. [${date}] ${t.description}\n`;
                text += `      Categoria: ${t.category} | Valor: ${sign}${formatCurrency(t.amount)}\n`;
            });
        }
        text += '\n═══════════════════════════════════════════\n';
        return { text, income, expenses, balance, filtered };
    }

    function openExportModal(title, content, type) {
        exportTitle.textContent = title;
        currentExportType = type;

        if (type === 'txt') {
            exportInstructions.innerHTML = `
                <strong>Como salvar meu relatório?</strong>
                Clique em 'Copiar Texto' abaixo e depois cole (Ctrl + V) em seu editor de texto preferido (Bloco de Notas, Word, etc) para salvar.
            `;
            exportPreview.textContent = content;
            exportPreview.classList.remove('hidden');
            exportPdfPreview.classList.add('hidden');
            exportCopyBtn.classList.remove('hidden');
        } else {
            exportInstructions.innerHTML = `
                <strong>Como salvar meu relatório?</strong>
                Clique no ícone de Impressora no visualizador abaixo, selecione 'Salvar como PDF' na lista de impressoras e salve em seu computador.
            `;
            exportPreview.classList.add('hidden');
            exportPdfPreview.src = content;
            exportPdfPreview.classList.remove('hidden');
            exportCopyBtn.classList.add('hidden');
        }

        exportModal.classList.remove('hidden');
    }

    exportCloseBtn.addEventListener('click', () => {
        exportModal.classList.add('hidden');
        exportPdfPreview.src = '';
    });

    exportCopyBtn.addEventListener('click', () => {
        const text = exportPreview.textContent;
        navigator.clipboard.writeText(text).then(() => {
            showNotification('Relatório copiado para a área de transferência!');
        }).catch(err => {
            console.error('Erro ao copiar:', err);
            showNotification('Erro ao copiar. Tente selecionar manualmente.');
        });
    });


    downloadTxtBtn.addEventListener('click', () => {
        downloadMenu.classList.add('hidden');
        const { text } = buildExportText();
        openExportModal('Relatório TXT Gerado', text, 'txt');
    });

    downloadPdfBtn.addEventListener('click', () => {
        downloadMenu.classList.add('hidden');

        let jsPDFClass = null;
        if (window.jspdf && window.jspdf.jsPDF) {
            jsPDFClass = window.jspdf.jsPDF;
        } else if (typeof window.jsPDF === 'function') {
            jsPDFClass = window.jsPDF;
        }

        if (!jsPDFClass) {
            showNotification('Erro: biblioteca PDF não encontrada. Tente Ctrl+F5.');
            return;
        }

        const doc = new jsPDFClass();
        const { income, expenses, balance, filtered } = buildExportText();

        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text('Finanças Pro - Relatório', 105, 20, { align: 'center' });
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Exportado em: ${new Date().toLocaleDateString('pt-BR')}`, 105, 28, { align: 'center' });

        doc.setDrawColor(99, 102, 241);
        doc.setLineWidth(0.5);
        doc.roundedRect(14, 35, 182, 28, 3, 3);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Resumo Financeiro', 20, 43);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(16, 185, 129);
        doc.text(`Receitas: ${formatCurrency(income)}`, 20, 52);
        doc.setTextColor(239, 68, 68);
        doc.text(`Despesas: ${formatCurrency(expenses)}`, 85, 52);
        doc.setTextColor(99, 102, 241);
        doc.text(`Saldo: ${formatCurrency(balance)}`, 150, 52);

        doc.setTextColor(0, 0, 0);
        let y = 72;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Transações', 14, y);
        y += 8;

        doc.setFillColor(99, 102, 241);
        doc.rect(14, y - 4, 182, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('Data', 18, y + 1);
        doc.text('Descrição', 45, y + 1);
        doc.text('Categoria', 110, y + 1);
        doc.text('Valor', 160, y + 1);
        y += 10;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);

        if (filtered.length === 0) {
            doc.setTextColor(150, 150, 150);
            doc.text('Nenhuma transação registrada.', 18, y);
        } else {
            filtered.forEach((t, i) => {
                if (y > 275) { doc.addPage(); y = 20; }
                if (i % 2 === 0) { doc.setFillColor(245, 245, 250); doc.rect(14, y - 4, 182, 7, 'F'); }
                const date = new Date(t.date).toLocaleDateString('pt-BR');
                doc.setTextColor(60, 60, 60);
                doc.text(date, 18, y);
                doc.text(t.description.substring(0, 30), 45, y);
                doc.text(t.category, 110, y);
                if (t.type === 'expense') { doc.setTextColor(239, 68, 68); doc.text(`-${formatCurrency(t.amount)}`, 160, y); }
                else { doc.setTextColor(16, 185, 129); doc.text(`+${formatCurrency(t.amount)}`, 160, y); }
                y += 7;
            });
        }

        const blob = doc.output('blob');
        const url = URL.createObjectURL(blob);
        openExportModal('Relatório PDF Gerado', url, 'pdf');
    });

    function showNotification(msg) {
        const notification = document.getElementById('notification');
        notification.textContent = msg;
        notification.classList.add('active');
        setTimeout(() => {
            notification.classList.remove('active');
        }, 3000);
    }

    // Initialize App
    initTheme();
    init();
});
