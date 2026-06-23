// Mock de Dados para Inicializar a Aplicação
const currentUser = {
    name: "flj77Dev",
    handle: "@flj77Dev",
    avatar: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=150&h=150&fit=crop"
};

const mockSuggestions = [
    { id: 1, name: "Maria Silva", handle: "@mariasilva", avatar: "https://i.pravatar.cc/150?img=47", isFollowing: false },
    { id: 2, name: "Carlos Tech", handle: "@ctech", avatar: "https://i.pravatar.cc/150?img=11", isFollowing: false },
    { id: 3, name: "Aline UX", handle: "@aline.ux", avatar: "https://i.pravatar.cc/150?img=32", isFollowing: true },
    { id: 4, name: "Felipe Dev", handle: "@felipe.dev", avatar: "https://i.pravatar.cc/150?img=70", isFollowing: false },
    { id: 5, name: "Laura Design", handle: "@lauradesign", avatar: "https://i.pravatar.cc/150?img=45", isFollowing: false }
];

let posts = [
    {
        id: 103,
        user: { name: "Laura Design", handle: "@lauradesign", avatar: "https://i.pravatar.cc/150?img=45" },
        content: "A inteligência artificial está transformando a forma como pensamos o UX. Hoje em dia, prever as necessidades do usuário e adaptar a interface em tempo real com IA já é uma realidade fantástica! 🤖✨",
        time: "Há 10 minutos",
        likes: 56,
        isLiked: false,
        comments: [
            { user: "Carlos Tech", avatar: "https://i.pravatar.cc/150?img=11", text: "Totalmente! O futuro do Front-end está intrinsecamente ligado a essas integrações." }
        ]
    },
    {
        id: 101,
        user: { name: "Pedro Henrique", handle: "@pedro_h", avatar: "https://i.pravatar.cc/150?img=59" },
        content: "Acabei de descobrir as maravilhas do Glassmorphism e como ele complementa o modo escuro 🚀. Sério, o design da web está evoluindo a passos largos!",
        time: "Há 2 horas",
        likes: 124,
        isLiked: false,
        comments: [
            { user: "flj77Dev", avatar: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=150&h=150&fit=crop", text: "Verdade! Fica super clean." },
            { user: "Carlos Tech", avatar: "https://i.pravatar.cc/150?img=11", text: "Com certeza, dá um toque muito premium pras UIs modernas." },
            { user: "Laura Design", avatar: "https://i.pravatar.cc/150?img=45", text: "Designers piram nisso haha 🎨" }
        ]
    },
    {
        id: 102,
        user: { name: "Aline UX", handle: "@aline.ux", avatar: "https://i.pravatar.cc/150?img=32" },
        content: "Vocês preferem Light Mode ou Dark Mode? Eu sou do time Dark Mode desde sempre 🌙✨",
        time: "Há 5 horas",
        likes: 89,
        isLiked: true,
        comments: [
            { user: "Felipe Dev", avatar: "https://i.pravatar.cc/150?img=70", text: "Dark mode salva até minha visão 🦇" },
            { user: "Maria Silva", avatar: "https://i.pravatar.cc/150?img=47", text: "Eu configuro pra alternar junto com o sistema, durante o dia prefiro Light mode!" }
        ]
    }
];

// Elementos DOM
const themeToggle = document.getElementById("theme-toggle");
const postInput = document.getElementById("post-input");
const btnPost = document.getElementById("btn-post");
const suggestionsContainer = document.getElementById("suggestions-container");
const postsContainer = document.getElementById("posts-container");

// Alternar Tema (Claro / Escuro)
themeToggle.addEventListener("click", () => {
    const root = document.documentElement;
    const currentTheme = root.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", newTheme);
});

// Renderizar Sugestões para Seguir
function renderSuggestions() {
    suggestionsContainer.innerHTML = "";
    mockSuggestions.forEach(sug => {
        const div = document.createElement("div");
        div.className = "suggestion-item";
        div.innerHTML = `
            <div class="sug-info">
                <img src="${sug.avatar}" alt="${sug.name}">
                <div>
                    <div class="sug-name">${sug.name}</div>
                    <div class="sug-handle">${sug.handle}</div>
                </div>
            </div>
            <button class="btn-follow ${sug.isFollowing ? 'following' : ''}" onclick="toggleFollow(${sug.id})">
                ${sug.isFollowing ? 'Seguindo' : 'Seguir'}
            </button>
        `;
        suggestionsContainer.appendChild(div);
    });
}

// Alternar o status de "Seguir"
window.toggleFollow = function (id) {
    const user = mockSuggestions.find(u => u.id === id);
    if (user) {
        user.isFollowing = !user.isFollowing;
        renderSuggestions();
    }
};

// Habilitar / Desabilitar Botão de Postagem
postInput.addEventListener("input", (e) => {
    btnPost.disabled = e.target.value.trim().length === 0;
});

// Criar Novo Post
btnPost.addEventListener("click", () => {
    const text = postInput.value.trim();
    if (text) {
        const newPost = {
            id: Date.now(),
            user: currentUser,
            content: text,
            time: "Agora mesmo",
            likes: 0,
            isLiked: false,
            comments: []
        };
        posts.unshift(newPost); // Adiciona no topo
        postInput.value = "";
        btnPost.disabled = true;
        renderPosts();
    }
});

// Renderizar Posts
function renderPosts() {
    postsContainer.innerHTML = "";
    posts.forEach(post => {
        const postEl = document.createElement("article");
        postEl.className = "glass-card post-item";

        let commentsHTML = post.comments.map(c => `
            <div class="comment-item">
                <img src="${c.avatar}" alt="${c.user}" class="profile-avatar">
                <div class="comment-box">
                    <h5>${c.user}</h5>
                    <p>${c.text}</p>
                </div>
            </div>
        `).join("");

        let postOptionsHTML = '';
        if (post.user.handle === currentUser.handle) {
            postOptionsHTML = `
                <div class="post-options">
                    <button class="btn-action-small" onclick="editPost(${post.id})" title="Editar">✏️</button>
                    <button class="btn-action-small text-danger" onclick="deletePost(${post.id})" title="Excluir">🗑️</button>
                </div>
            `;
        }

        postEl.innerHTML = `
            <div class="post-header">
                <div class="post-user">
                    <img src="${post.user.avatar}" alt="${post.user.name}" class="profile-avatar">
                    <div class="user-details">
                        <h4>${post.user.name}</h4>
                        <span>${post.user.handle}</span>
                    </div>
                </div>
                <div class="post-header-actions">
                    <div class="post-time">${post.time}</div>
                    ${postOptionsHTML}
                </div>
            </div>
            <div class="post-content">
                ${post.content.replace(/\n/g, '<br>')}
            </div>
            <div class="post-actions">
                <button class="btn-action btn-like ${post.isLiked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                    <span>${post.likes}</span>
                </button>
                <button class="btn-action btn-comment" onclick="toggleComments(${post.id})">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    <span>${post.comments.length}</span>
                </button>
            </div>
            
            <div class="comments-section" id="comments-${post.id}">
                ${commentsHTML}
                <div class="add-comment">
                    <img src="${currentUser.avatar}" alt="Seu Perfil" class="profile-avatar">
                    <input type="text" placeholder="Escreva um comentário..." onkeypress="addComment(event, ${post.id})">
                </div>
            </div>
        `;
        postsContainer.appendChild(postEl);
    });
}

// Alternar Curtida
window.toggleLike = function (postId) {
    const post = posts.find(p => p.id === postId);
    if (post) {
        if (post.isLiked) {
            post.likes -= 1;
            post.isLiked = false;
        } else {
            post.likes += 1;
            post.isLiked = true;
        }
        renderPosts();
    }
}

// Alternar Visibilidade dos Comentários
window.toggleComments = function (postId) {
    const section = document.getElementById(`comments-${postId}`);
    if (section) {
        section.classList.toggle('open');
    }
}

// Adicionar Comentário
window.addComment = function (event, postId) {
    if (event.key === 'Enter' && event.target.value.trim() !== '') {
        const post = posts.find(p => p.id === postId);
        if (post) {
            post.comments.push({
                user: currentUser.name,
                avatar: currentUser.avatar,
                text: event.target.value.trim()
            });
            renderPosts();
            // Reabrir a aba de comentários
            setTimeout(() => toggleComments(postId), 10);
        }
    }
}

// Excluir Post
window.deletePost = function (postId) {
    if (confirm("Tem certeza que deseja excluir esta postagem?")) {
        posts = posts.filter(p => p.id !== postId);
        renderPosts();
    }
}

// Editar Post
window.editPost = function (postId) {
    const post = posts.find(p => p.id === postId);
    if (post) {
        const newContent = prompt("Edite sua postagem:", post.content);
        if (newContent !== null && newContent.trim() !== '') {
            post.content = newContent.trim();
            renderPosts();
        }
    }
}

// Inicializar App
renderSuggestions();
renderPosts();
