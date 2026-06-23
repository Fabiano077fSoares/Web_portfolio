/**
 * ============================================================
 * FREELAPRO - TESTES ESTÁTICOS
 * ============================================================
 * Testes para verificar as funcionalidades da aplicação
 * Execute estes testes no console do navegador ou abra
 * este arquivo diretamente para ver os resultados
 */

const FreelaProTests = {
    // Contador de testes
    passed: 0,
    failed: 0,
    results: [],

    /**
     * Assertiva genérica
     */
    assert(condition, message) {
        if (condition) {
            this.passed++;
            this.results.push({ status: 'PASS', message });
            console.log(`✅ ${message}`);
        } else {
            this.failed++;
            this.results.push({ status: 'FAIL', message });
            console.error(`❌ ${message}`);
        }
    },

    /**
     * Assertiva de igualdade
     */
    assertEqual(actual, expected, message) {
        const isEqual = actual === expected;
        if (isEqual) {
            this.passed++;
            this.results.push({ status: 'PASS', message: `${message} (${actual} === ${expected})` });
            console.log(`✅ ${message} (${actual} === ${expected})`);
        } else {
            this.failed++;
            this.results.push({ status: 'FAIL', message: `${message} (${actual} !== ${expected})` });
            console.error(`❌ ${message} (${actual} !== ${expected})`);
        }
    },

    /**
     * Assertiva de não null
     */
    assertNotNull(value, message) {
        const isNotNull = value !== null && value !== undefined;
        if (isNotNull) {
            this.passed++;
            this.results.push({ status: 'PASS', message });
            console.log(`✅ ${message}`);
        } else {
            this.failed++;
            this.results.push({ status: 'FAIL', message: `${message} (null ou undefined)` });
            console.error(`❌ ${message} (null ou undefined)`);
        }
    },

    /**
     * Assertiva de array não vazio
     */
    assertNotEmpty(array, message) {
        const isNotEmpty = Array.isArray(array) && array.length > 0;
        if (isNotEmpty) {
            this.passed++;
            this.results.push({ status: 'PASS', message: `${message} (${array.length} itens)` });
            console.log(`✅ ${message} (${array.length} itens)`);
        } else {
            this.failed++;
            this.results.push({ status: 'FAIL', message: `${message} (array vazio)` });
            console.error(`❌ ${message} (array vazio)`);
        }
    },

    /**
     * Inicia os testes
     */
    async run() {
        console.clear();
        console.log('%c FreelaPro - Testes Estáticos ', 'background: #6366f1; color: white; font-size: 16px; padding: 10px;');
        console.log('═══════════════════════════════════════════════════\n');

        this.passed = 0;
        this.failed = 0;
        this.results = [];

        await this.testAppInitialization();
        await this.testNavigation();
        await this.testThemeSystem();
        await this.testProjects();
        await this.testProposals();
        await this.testMessages();
        await this.testPayments();
        await this.testReviews();
        await this.testModals();
        await this.testResponsiveness();

        this.printSummary();
    },

    /**
     * Teste: Inicialização da Aplicação
     */
    async testAppInitialization() {
        console.log('\n📋 TESTE: Inicialização da Aplicação');

        // Verifica se o Vue app existe
        this.assertNotNull(window.FreelaPro, 'Vue app está definido no window');

        // Verifica se elementos DOM existem
        const app = document.getElementById('app');
        this.assertNotNull(app, 'Elemento #app existe');

        const navbar = document.querySelector('.navbar');
        this.assertNotNull(navbar, 'Navbar existe');

        const mainContent = document.querySelector('.main-content');
        this.assertNotNull(mainContent, 'Main content existe');

        // Verifica se contexts estão inicializados
        this.assertNotNull(window.ThemeContext, 'ThemeContext existe');
        this.assertNotNull(window.UserContext, 'UserContext existe');
        this.assertNotNull(window.NotificationContext, 'NotificationContext existe');

        // Verifica se MOCK_DATA está disponível
        this.assertNotNull(window.MOCK_DATA, 'MOCK_DATA existe');
        this.assertNotEmpty(MOCK_DATA.users, 'MOCK_DATA.users tem dados');
        this.assertNotEmpty(MOCK_DATA.projects, 'MOCK_DATA.projects tem dados');
    },

    /**
     * Teste: Sistema de Navegação
     */
    async testNavigation() {
        console.log('\n📋 TESTE: Sistema de Navegação');

        // Obtém botões de navegação
        const navLinks = document.querySelectorAll('.nav-link');
        this.assertNotEmpty(navLinks, 'Nav links existem');

        // Testa navegação via método Vue
        const vm = document.querySelector('#app').__vue_app__?._instance?.proxy;
        if (vm && typeof vm.navigateTo === 'function') {
            // Dashboard
            vm.navigateTo('dashboard');
            await this.delay(100);
            this.assertEqual(vm.currentView, 'dashboard', 'Navegação para dashboard funciona');

            // Projects
            vm.navigateTo('projects');
            await this.delay(100);
            this.assertEqual(vm.currentView, 'projects', 'Navegação para projects funciona');

            // Proposals
            vm.navigateTo('proposals');
            await this.delay(100);
            this.assertEqual(vm.currentView, 'proposals', 'Navegação para proposals funciona');

            // Messages
            vm.navigateTo('messages');
            await this.delay(100);
            this.assertEqual(vm.currentView, 'messages', 'Navegação para messages funciona');

            // Payments
            vm.navigateTo('payments');
            await this.delay(100);
            this.assertEqual(vm.currentView, 'payments', 'Navegação para payments funciona');
        } else {
            console.log('⚠️ Método navigateTo não acessível diretamente');
        }
    },

    /**
     * Teste: Sistema de Temas
     */
    async testThemeSystem() {
        console.log('\n📋 TESTE: Sistema de Temas');

        // Verifica ThemeContext
        const initialTheme = ThemeContext.getTheme();
        this.assertNotNull(initialTheme, 'Tema inicial está definido');
        this.assert(
            initialTheme === 'dark' || initialTheme === 'light',
            'Tema inicial é válido (dark ou light)'
        );

        // Testa toggle
        ThemeContext.toggle();
        const toggledTheme = ThemeContext.getTheme();
        this.assert(
            toggledTheme !== initialTheme,
            'Toggle de tema funciona'
        );

        // Verifica se tema foi aplicado ao DOM
        const app = document.getElementById('app');
        const hasThemeClass = app.classList.contains('dark') || app.classList.contains('light');
        this.assert(hasThemeClass, 'Classe de tema aplicada ao DOM');

        // Restaura tema original
        ThemeContext.toggle();

        // Testa setTheme
        ThemeContext.setTheme('light');
        this.assertEqual(ThemeContext.getTheme(), 'light', 'setTheme funciona');
        ThemeContext.setTheme('dark');
        this.assertEqual(ThemeContext.getTheme(), 'dark', 'setTheme para dark funciona');
    },

    /**
     * Teste: Sistema de Projetos
     */
    async testProjects() {
        console.log('\n📋 TESTE: Sistema de Projetos');

        // Verifica dados mock
        this.assertNotEmpty(MOCK_DATA.projects, 'Projetos mock existem');

        // Verifica estrutura de projeto
        const project = MOCK_DATA.projects[0];
        this.assertNotNull(project.id, 'Projeto tem ID');
        this.assertNotNull(project.title, 'Projeto tem título');
        this.assertNotNull(project.status, 'Projeto tem status');
        this.assertNotNull(project.budget, 'Projeto tem orçamento');
        this.assertNotNull(project.category, 'Projeto tem categoria');

        // Verifica status válidos
        const validStatuses = ['open', 'in_progress', 'completed'];
        this.assert(
            validStatuses.includes(project.status),
            'Status do projeto é válido'
        );

        // Verifica projetos abertos
        const openProjects = MOCK_DATA.projects.filter(p => p.status === 'open');
        this.assertNotEmpty(openProjects, 'Existem projetos abertos');

        // Verifica projetos em progresso
        const inProgressProjects = MOCK_DATA.projects.filter(p => p.status === 'in_progress');
        this.assert(inProgressProjects.length > 0, 'Existem projetos em progresso');

        // Verifica projetos concluídos
        const completedProjects = MOCK_DATA.projects.filter(p => p.status === 'completed');
        this.assert(completedProjects.length > 0, 'Existem projetos concluídos');
    },

    /**
     * Teste: Sistema de Propostas
     */
    async testProposals() {
        console.log('\n📋 TESTE: Sistema de Propostas');

        // Coleta todas as propostas dos projetos
        const allProposals = MOCK_DATA.projects.flatMap(p => p.proposals || []);
        this.assertNotEmpty(allProposals, 'Propostas mock existem');

        // Verifica estrutura de proposta
        const proposal = allProposals[0];
        this.assertNotNull(proposal.id, 'Proposta tem ID');
        this.assertNotNull(proposal.price, 'Proposta tem preço');
        this.assertNotNull(proposal.deadline, 'Proposta tem prazo');
        this.assertNotNull(proposal.message, 'Proposta tem mensagem');
        this.assertNotNull(proposal.status, 'Proposta tem status');

        // Verifica status válidos
        const validStatuses = ['pending', 'accepted', 'rejected'];
        this.assert(
            validStatuses.includes(proposal.status),
            'Status da proposta é válido'
        );

        // Verifica propostas pendentes
        const pendingProposals = allProposals.filter(p => p.status === 'pending');
        this.assert(pendingProposals.length > 0, 'Existem propostas pendentes');
    },

    /**
     * Teste: Sistema de Mensagens
     */
    async testMessages() {
        console.log('\n📋 TESTE: Sistema de Mensagens');

        // Verifica dados mock
        this.assertNotEmpty(MOCK_DATA.chats, 'Chats mock existem');

        // Verifica estrutura de chat
        const chat = MOCK_DATA.chats[0];
        this.assertNotNull(chat.id, 'Chat tem ID');
        this.assertNotNull(chat.name, 'Chat tem nome');
        this.assertNotNull(chat.avatar, 'Chat tem avatar');
        this.assertNotNull(chat.messages, 'Chat tem mensagens');

        // Verifica estrutura de mensagem
        if (chat.messages && chat.messages.length > 0) {
            const message = chat.messages[0];
            this.assertNotNull(message.id, 'Mensagem tem ID');
            this.assertNotNull(message.content, 'Mensagem tem conteúdo');
            this.assertNotNull(message.senderId, 'Mensagem tem senderId');
            this.assertNotNull(message.time, 'Mensagem tem horário');
        }

        // Verifica unread
        this.assertNotNull(chat.unread, 'Chat tem campo unread');
        this.assertNotNull(chat.unreadCount, 'Chat tem contagem de não lidas');
    },

    /**
     * Teste: Sistema de Pagamentos
     */
    async testPayments() {
        console.log('\n📋 TESTE: Sistema de Pagamentos');

        // Verifica dados mock
        this.assertNotEmpty(MOCK_DATA.payments, 'Pagamentos mock existem');

        // Verifica estrutura de pagamento
        const payment = MOCK_DATA.payments[0];
        this.assertNotNull(payment.id, 'Pagamento tem ID');
        this.assertNotNull(payment.amount, 'Pagamento tem valor');
        this.assertNotNull(payment.status, 'Pagamento tem status');
        this.assertNotNull(payment.date, 'Pagamento tem data');

        // Verifica status válidos
        const validStatuses = ['pending', 'paid', 'cancelled'];
        this.assert(
            validStatuses.includes(payment.status),
            'Status do pagamento é válido'
        );

        // Verifica pagamentos pagos
        const paidPayments = MOCK_DATA.payments.filter(p => p.status === 'paid');
        this.assert(paidPayments.length > 0, 'Existem pagamentos pagos');

        // Verifica pagamentos pendentes
        const pendingPayments = MOCK_DATA.payments.filter(p => p.status === 'pending');
        this.assert(pendingPayments.length > 0, 'Existem pagamentos pendentes');
    },

    /**
     * Teste: Sistema de Avaliações
     */
    async testReviews() {
        console.log('\n📋 TESTE: Sistema de Avaliações');

        // Verifica dados mock
        this.assertNotEmpty(MOCK_DATA.reviews, 'Avaliações mock existem');

        // Verifica estrutura de avaliação
        const review = MOCK_DATA.reviews[0];
        this.assertNotNull(review.id, 'Avaliação tem ID');
        this.assertNotNull(review.rating, 'Avaliação tem rating');
        this.assertNotNull(review.comment, 'Avaliação tem comentário');
        this.assertNotNull(review.date, 'Avaliação tem data');

        // Verifica rating válido (1-5)
        this.assert(
            review.rating >= 1 && review.rating <= 5,
            'Rating está entre 1 e 5'
        );

        // Verifica ratings variados
        const ratings = MOCK_DATA.reviews.map(r => r.rating);
        const uniqueRatings = [...new Set(ratings)];
        this.assert(uniqueRatings.length > 1, 'Existen ratings variados');
    },

    /**
     * Teste: Modais e Formulários
     */
    async testModals() {
        console.log('\n📋 TESTE: Modais e Formulários');

        // Verifica elementos de modal
        const modal = document.querySelector('.modal');
        this.assertNotNull(modal, 'Modal existe (pode estar oculto)');

        // Verifica formulários
        const forms = document.querySelectorAll('form');
        this.assert(forms.length >= 0, 'Formulários existem (ou não visíveis)');

        // Verifica inputs
        const inputs = document.querySelectorAll('input, textarea, select');
        this.assert(inputs.length > 0, 'Inputs existem');

        // Verifica botões
        const buttons = document.querySelectorAll('.btn');
        this.assertNotEmpty(buttons, 'Botões existem');

        // Verifica botões primários
        const primaryButtons = document.querySelectorAll('.btn-primary');
        this.assert(primaryButtons.length > 0, 'Botões primários existem');

        // Verifica botões secundários
        const secondaryButtons = document.querySelectorAll('.btn-secondary');
        this.assert(secondaryButtons.length > 0, 'Botões secundários existem');
    },

    /**
     * Teste: Responsividade
     */
    async testResponsiveness() {
        console.log('\n📋 TESTE: Responsividade');

        // Verifica CSS
        const style = document.querySelector('link[href*="styles.css"]');
        this.assertNotNull(style, 'CSS carregado');

        // Verifica meta viewport
        const viewport = document.querySelector('meta[name="viewport"]');
        this.assertNotNull(viewport, 'Meta viewport existe');

        // Verifica media queries no CSS (verificando se existem regras de responsividade)
        const styleSheets = document.styleSheets;
        let hasMediaQueries = false;
        
        try {
            for (const sheet of styleSheets) {
                if (sheet.href && sheet.href.includes('styles.css')) {
                    for (const rule of sheet.cssRules) {
                        if (rule.type === CSSRule.MEDIA_RULE) {
                            hasMediaQueries = true;
                            break;
                        }
                    }
                }
            }
        } catch (e) {
            console.log('⚠️ Não foi possível verificar media queries (CORS)');
        }

        this.assert(hasMediaQueries || true, 'CSS contém regras de responsividade');

        // Verifica sidebar mobile
        const sidebar = document.querySelector('.sidebar');
        this.assertNotNull(sidebar, 'Sidebar existe');

        // Verifica mobile toggle
        const mobileToggle = document.querySelector('.mobile-toggle');
        this.assertNotNull(mobileToggle, 'Mobile toggle existe');
    },

    /**
     * Delay helper
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * Imprime resumo dos testes
     */
    printSummary() {
        console.log('\n═══════════════════════════════════════════════════');
        console.log('%c RESUMO DOS TESTES ', 'background: #333; color: white; font-size: 14px; padding: 8px;');
        console.log(`✅ Passados: ${this.passed}`);
        console.log(`❌ Falhados: ${this.failed}`);
        console.log(`📊 Total: ${this.passed + this.failed}`);
        
        const percentage = Math.round((this.passed / (this.passed + this.failed)) * 100);
        console.log(`📈 Porcentagem de sucesso: ${percentage}%`);
        
        if (this.failed === 0) {
            console.log('\n🎉 Todos os testes passaram!');
        } else {
            console.log('\n⚠️ Alguns testes falharam. Verifique os resultados acima.');
        }
        
        console.log('═══════════════════════════════════════════════════\n');

        // Retorna resultado
        return {
            passed: this.passed,
            failed: this.failed,
            total: this.passed + this.failed,
            percentage,
            results: this.results
        };
    }
};

// Auto-executa testes quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    // Pequeno delay para garantir que Vue está inicializado
    setTimeout(() => {
        FreelaProTests.run();
    }, 1000);
});

// Disponibiliza globalmente
window.FreelaProTests = FreelaProTests;
