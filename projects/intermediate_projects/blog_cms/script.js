/**
 * Blog CMS - Core Logic
 * Handles persistence via localStorage and dynamic UI rendering.
 */

// --- Data Manager ---
class BlogData {
    constructor() {
        this.STORAGE_KEY = 'blog_posts_v2';
        this.init();
    }

    init() {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            const initialPosts = [
                {
                    id: 1,
                    title: 'Bem-vindo ao Blog CMS: Sua Plataforma de Conteúdo',
                    category: 'Novidades',
                    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
                    excerpt: 'Descubra como gerenciar seu conteúdo de forma profissional com persistência local e design moderno.',
                    content: `
                        <p>O <strong>Blog CMS</strong> foi projetado para ser mais do que apenas um site de notícias; é uma demonstração de engenharia front-end moderna. Utilizando tecnologias nativas como Vanilla JavaScript e CSS robusto, criamos uma experiência que simula um sistema de gerenciamento de conteúdo profissional (CMS) inteiramente no lado do cliente.</p>
                        <h3>Por que este projeto é especial?</h3>
                        <p>Diferente de blogs estáticos, este projeto utiliza o <strong>localStorage</strong> do navegador para criar uma "banco de dados" persistente. Isso significa que qualquer postagem criada no painel administrativo, qualquer comentário deixado ou qualquer edição feita permanecerá salva mesmo após você fechar o navegador ou reiniciar o computador.</p>
                        <ul>
                            <li><strong>CRUD Completo:</strong> Crie, Leia, Atualize e Delete posts livremente.</li>
                            <li><strong>Sistema de Comentários:</strong> Engajamento real simulado em cada artigo.</li>
                            <li><strong>Dashboard Protegido:</strong> Uma área administrativa com autenticação simulada para segurança básica de demonstração.</li>
                            <li><strong>Arquitetura Modular:</strong> Código organizado em classes para facilitar a manutenção e escalabilidade.</li>
                        </ul>
                        <p>Explore o painel administrativo e sinta-se à vontade para moldar o blog à sua maneira. Este é o poder do desenvolvimento web moderno aplicado à experiência do usuário.</p>
                    `,
                    date: new Date().toLocaleDateString('pt-BR'),
                    comments: []
                },
                {
                    id: 2,
                    title: 'A Revolução do Desenvolvimento Web em 2026',
                    category: 'Tecnologia',
                    image: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1200&q=80',
                    excerpt: 'Inteligência Artificial, Web3 e hiper-performance: o que esperar do futuro da web.',
                    content: `
                        <p>Em 2026, o desenvolvimento web atingiu um novo patamar de sofisticação. O foco mudou drasticamente de "escrever código" para "arquitetar experiências" suportadas por agentes inteligentes. Estamos vivendo a era do <strong>IA-First</strong>, onde ferramentas de inteligência artificial não apenas sugerem trechos de código, mas geram aplicações full-stack inteiras a partir de descrições em linguagem natural.</p>
                        <h3>Tendências que Dominam o Mercado</h3>
                        <p>A <strong>Web3</strong> deixou de ser um conceito abstrato para se tornar a espinha dorsal de sistemas que priorizam a descentralização e a privacidade. Contratos inteligentes aprimorados por IA e identidades auto-soberanas são agora padrões da indústria, permitindo que usuários tenham controle real sobre seus dados.</p>
                        <p>Além disso, a <strong>Performance Percebida</strong> tornou-se a métrica de ouro. Com o uso de meta-frameworks ultra-otimizados e compiladores inteligentes (como o React Compiler), as páginas carregam instantaneamente. A sustentabilidade digital também ganhou força, com desenvolvedores buscando reduzir a pegada de carbono através de infraestruturas mais eficientes e código mais leve.</p>
                        <blockquote>"O papel do desenvolvedor em 2026 é ser o mestre de obras, enquanto a IA atua como os operários altamente qualificados."</blockquote>
                        <p>Preparar-se para este futuro exige flexibilidade e um domínio profundo de como as máquinas e os humanos colaboram para criar o amanhã digital.</p>
                    `,
                    date: new Date().toLocaleDateString('pt-BR'),
                    comments: []
                },
                {
                    id: 3,
                    title: 'Código Organizado: O Pilar do Sucesso em Engenharia',
                    category: 'Carreira',
                    image: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=1200&q=80',
                    excerpt: 'Por que o Clean Code e a organização são essenciais para projetos escaláveis e equipes produtivas.',
                    content: `
                        <p>Muitos desenvolvedores iniciantes cometem o erro de acreditar que "se o código funciona, está bom". No entanto, em um ambiente profissional, o código não deve apenas funcionar, ele deve ser <strong>fácil de entender, modificar e manter</strong>. É aqui que entra a importância do código organizado e dos princípios de <em>Clean Code</em>.</p>
                        <h3>A Anatomia de um Projeto Saudável</h3>
                        <p>Um código bem estruturado reduz drasticamente a <strong>dívida técnica</strong>. Quando nomes de variáveis são claros, funções têm responsabilidade única e a arquitetura é consistente, a equipe consegue iterar mais rápido e com menos bugs. Em 2026, com o auxílio de IA, a organização do código tornou-se ainda mais crucial, pois permite que agentes inteligentes compreendam o contexto completo do repositório mais rapidamente.</p>
                        <p><strong>Benefícios imediatos da organização:</strong></p>
                        <ul>
                            <li><strong>Legibilidade:</strong> Qualquer pessoa da equipe (ou você mesmo no futuro) pode entender a lógica em segundos.</li>
                            <li><strong>Escalabilidade:</strong> Adicionar novas funcionalidades não requer reescrever metade do sistema.</li>
                            <li><strong>Colaboração:</strong> Padrões de codificação consistentes reduzem conflitos e agilizam revisões de código.</li>
                            <li><strong>Redução de Bugs:</strong> Erros ficam visíveis quando o fluxo de dados segue uma lógica clara.</li>
                        </ul>
                        <p>Investir tempo na organização desde o primeiro dia não é um "luxo", é uma estratégia essencial para qualquer profissional que deseja construir uma carreira sólida e projetos de longo prazo.</p>
                    `,
                    date: new Date().toLocaleDateString('pt-BR'),
                    comments: []
                }
            ];
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(initialPosts));
        }
    }

    getPosts() {
        return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
    }

    savePosts(posts) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(posts));
    }

    getPostById(id) {
        return this.getPosts().find(p => p.id === parseInt(id));
    }

    addPost(post) {
        const posts = this.getPosts();
        post.id = Date.now();
        post.date = new Date().toLocaleDateString('pt-BR');
        post.comments = [];
        posts.unshift(post);
        this.savePosts(posts);
        return post;
    }

    updatePost(updatedPost) {
        let posts = this.getPosts();
        posts = posts.map(p => p.id === parseInt(updatedPost.id) ? { ...p, ...updatedPost } : p);
        this.savePosts(posts);
    }

    deletePost(id) {
        let posts = this.getPosts();
        posts = posts.filter(p => p.id !== parseInt(id));
        this.savePosts(posts);
    }

    addComment(postId, comment) {
        const posts = this.getPosts();
        const post = posts.find(p => p.id === parseInt(postId));
        if (post) {
            comment.date = new Date().toLocaleDateString('pt-BR');
            post.comments.push(comment);
            this.savePosts(posts);
        }
    }
}

// --- UI Engine ---
class BlogUI {
    constructor() {
        this.data = new BlogData();
        this.currentPage = this.getRoute();
        this.init();
    }

    getRoute() {
        const path = window.location.pathname;
        if (path.includes('admin.html')) return 'admin';
        if (path.includes('post.html')) return 'post';
        return 'home';
    }

    init() {
        if (this.currentPage === 'home') this.renderHome();
        if (this.currentPage === 'post') this.renderPost();
        if (this.currentPage === 'admin') this.renderAdmin();
    }

    // --- Home Logic ---
    renderHome() {
        const feed = document.getElementById('posts-feed');
        if (!feed) return;

        const posts = this.data.getPosts();
        feed.innerHTML = posts.map(post => `
            <article class="card animate-up">
                <img src="${post.image}" class="card-img" alt="${post.title}">
                <div class="card-body">
                    <div class="card-meta">
                        <span class="category-tag">${post.category}</span>
                        <span>${post.date}</span>
                    </div>
                    <h3 class="card-title">${post.title}</h3>
                    <p class="card-excerpt">${post.excerpt}</p>
                    <a href="post.html?id=${post.id}" class="read-more">Ler mais &rarr;</a>
                </div>
            </article>
        `).join('') || '<p>Nenhum post encontrado.</p>';
    }

    // --- Post View Logic ---
    renderPost() {
        const urlParams = new URLSearchParams(window.location.search);
        const postId = urlParams.get('id');
        const post = this.data.getPostById(postId);

        if (!post) {
            document.getElementById('p-title').textContent = 'Post não encontrado';
            return;
        }

        document.title = `${post.title} | Blog CMS`;
        document.getElementById('p-title').textContent = post.title;
        document.getElementById('p-meta').textContent = `${post.category} • ${post.date}`;
        document.getElementById('p-image').src = post.image;
        document.getElementById('p-body').innerHTML = post.content;

        this.renderComments(post.comments);

        // Comment Form
        document.getElementById('comment-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('c-name').value;
            const text = document.getElementById('c-text').value;

            this.data.addComment(postId, { name, text });

            // Reload comments
            const updatedPost = this.data.getPostById(postId);
            this.renderComments(updatedPost.comments);
            e.target.reset();
        });
    }

    renderComments(comments) {
        const list = document.getElementById('comments-list');
        list.innerHTML = comments.map(c => `
            <div class="comment-item">
                <div class="comment-header">
                    <span>${c.name}</span>
                    <span style="font-size: 0.8rem; font-weight: 400; color: var(--text-muted)">${c.date}</span>
                </div>
                <p>${c.text}</p>
            </div>
        `).join('') || '<p style="color: var(--text-muted)">Nenhum comentário ainda. Seja o primeiro!</p>';
    }

    // --- Admin Logic ---
    renderAdmin() {
        const list = document.getElementById('admin-posts-list');
        const formContainer = document.getElementById('form-container');
        const postForm = document.getElementById('post-form');
        const showFormBtn = document.getElementById('show-create-form');
        const cancelBtn = document.getElementById('cancel-form');

        const updateTable = () => {
            const posts = this.data.getPosts();
            list.innerHTML = posts.map(post => `
                <tr>
                    <td><strong>${post.title}</strong></td>
                    <td><span class="category-tag">${post.category}</span></td>
                    <td>
                        <div class="actions-btn">
                            <button class="btn-icon btn-edit" data-id="${post.id}">✎</button>
                            <button class="btn-icon btn-delete" data-id="${post.id}">🗑</button>
                        </div>
                    </td>
                </tr>
            `).join('');

            // Table Actions
            document.querySelectorAll('.btn-edit').forEach(btn => {
                btn.addEventListener('click', () => this.handleEdit(btn.dataset.id));
            });
            document.querySelectorAll('.btn-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('Tem certeza que deseja excluir este post?')) {
                        this.data.deletePost(btn.dataset.id);
                        updateTable();
                    }
                });
            });
        };

        showFormBtn.addEventListener('click', () => {
            document.getElementById('form-title').textContent = 'Criar Novo Post';
            postForm.reset();
            document.getElementById('post-id').value = '';
            formContainer.classList.remove('hidden');
        });

        cancelBtn.addEventListener('click', () => formContainer.classList.add('hidden'));

        postForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = {
                id: document.getElementById('post-id').value,
                title: document.getElementById('title').value,
                category: document.getElementById('category').value,
                image: document.getElementById('image').value,
                excerpt: document.getElementById('excerpt').value,
                content: document.getElementById('content').value
            };

            if (formData.id) {
                this.data.updatePost(formData);
            } else {
                this.data.addPost(formData);
            }

            formContainer.classList.add('hidden');
            updateTable();
        });

        updateTable();
    }

    handleEdit(id) {
        const post = this.data.getPostById(id);
        if (!post) return;

        document.getElementById('form-title').textContent = 'Editar Post';
        document.getElementById('post-id').value = post.id;
        document.getElementById('title').value = post.title;
        document.getElementById('category').value = post.category;
        document.getElementById('image').value = post.image;
        document.getElementById('excerpt').value = post.excerpt;
        document.getElementById('content').value = post.content;

        document.getElementById('form-container').classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    new BlogUI();
});
