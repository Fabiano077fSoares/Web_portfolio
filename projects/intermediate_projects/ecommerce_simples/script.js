// --- Product Data ---
const PRODUCTS = [
    {
        id: 1,
        name: "Headphone Premium Wireless",
        category: "Eletrônicos",
        price: 799.00,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
        description: "Experiência sonora impecável com cancelamento de ruído ativo e 40 horas de bateria. Design ergonômico em acabamento fosco premium."
    },
    {
        id: 2,
        name: "Relógio Minimalista Silver",
        category: "Acessórios",
        price: 450.00,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
        description: "Elegância atemporal em aço inoxidável escovado. Pulseira ajustável e resistência à água de até 30 metros."
    },
    {
        id: 3,
        name: "Mochila Urban Explorer",
        category: "Moda",
        price: 320.00,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
        description: "Versatilidade e segurança para o seu dia a dia. Compartimento acolchoado para notebook de 15 polegadas e tecido impermeável."
    },
    {
        id: 4,
        name: "Teclado Mecânico Compacto",
        category: "Eletrônicos",
        price: 580.00,
        image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=600&q=80",
        description: "Precisão e feedback tátil superior. Switches silenciosos, iluminação RGB sutil e layout 60% para economizar espaço."
    },
    {
        id: 5,
        name: "Carteira em Couro Legítimo",
        category: "Acessórios",
        price: 150.00,
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=600&q=80",
        description: "Design ultrafino feito à mão com couro de alta qualidade. Proteção RFID e espaço para até 8 cartões e notas."
    },
    {
        id: 6,
        name: "Lâmpada de Mesa Minimalista",
        category: "Acessórios",
        price: 210.00,
        image: "https://images.unsplash.com/photo-1520341043296-d818239f86f2?auto=format&fit=crop&w=600&q=80",
        description: "Iluminação focal para o seu setup de trabalho. Braço articulado, dimmer touch e temperatura de cor ajustável."
    },
    {
        id: 7,
        name: "Sneakers All-White",
        category: "Moda",
        price: 490.00,
        image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80",
        description: "Conforto excepcional e estilo versátil. Solado de borracha vulcanizada e acabamento em couro sintético premium."
    },
    {
        id: 8,
        name: "Mouse Gamer Pro",
        category: "Eletrônicos",
        price: 299.00,
        image: "mouse_pro.webp",
        description: "Sensor óptico de alta precisão 16.000 DPI. Botões programáveis e peso ajustável para performance de elite."
    },
    {
        id: 9,
        name: "Câmera Retro Discovery",
        category: "Eletrônicos",
        price: 1200.00,
        image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80",
        description: "Estética clássica com tecnologia moderna. Sensor Full Frame de 24MP, gravação 4K e conectividade Wi-Fi instantânea."
    },
    {
        id: 10,
        name: "Suporte de Alumínio para Notebook",
        category: "Acessórios",
        price: 180.00,
        image: "https://images.unsplash.com/photo-1658624234283-13d7d2ab76ed?auto=format&fit=crop&w=600&q=80",
        description: "Ergonomia superior para longas horas de trabalho. Design dobrável, ultra resistente e compatível com todos os laptops."
    },
    {
        id: 11,
        name: "Caderno de Notas Premium",
        category: "Moda",
        price: 85.00,
        image: "https://images.unsplash.com/photo-1586078063264-356755080102?auto=format&fit=crop&w=600&q=80",
        description: "Papel de alta gramatura perfeito para escrita a caneta tinteiro. Capa dura em linho e fechamento por elástico."
    },
    {
        id: 12,
        name: "Earbuds Minimalist Sound",
        category: "Eletrônicos",
        price: 340.00,
        image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80",
        description: "Discreto e potente. Resistência a suor (IPX4), conexão Bluetooth 5.2 e carregamento via USB-C ultra rápido."
    },
    {
        id: 13,
        name: "Organizador de Mesa Eco",
        category: "Acessórios",
        price: 125.00,
        image: "https://images.unsplash.com/photo-1591129841117-3adfd313e34f?auto=format&fit=crop&w=600&q=80",
        description: "Mantenha seu foco com um ambiente organizado. Feito em madeira sustentável com compartimentos inteligentes."
    }
];

// --- App State ---
let cart = JSON.parse(localStorage.getItem('minimal_shop_cart')) || [];
let currentCategory = 'all';
let searchQuery = '';

// --- UI Elements ---
const productList = document.getElementById('product-list');
const categoryFilters = document.getElementById('category-filters');
const searchInput = document.getElementById('search-input');
const cartDrawer = document.getElementById('cart-drawer');
const openCartBtn = document.getElementById('open-cart');
const closeCartBtn = document.getElementById('close-cart');
const overlay = document.getElementById('overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotalValue = document.getElementById('cart-total-value');
const navbarFull = document.getElementById('navbar');

// Modal Elements
const productModal = document.getElementById('product-modal');
const closeModalBtn = document.getElementById('close-modal');
const modalAddBtn = document.getElementById('modal-add-to-cart');

// --- Functions ---

/**
 * Renders products based on category and search
 */
function renderProducts() {
    const filtered = PRODUCTS.filter(p => {
        const matchesCategory = currentCategory === 'all' || p.category === currentCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    productList.innerHTML = filtered.map((p, index) => `
        <article class="product-card animate-up" style="animation-delay: ${index * 0.1}s">
            <div class="product-img-wrapper" onclick="openProductModal(${p.id})">
                <img src="${p.image}" alt="${p.name}" class="product-img" loading="lazy">
                <button class="add-to-cart" onclick="event.stopPropagation(); addToCart(${p.id})" aria-label="Adicionar ao carrinho">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                </button>
            </div>
            <div class="product-info" onclick="openProductModal(${p.id})">
                <span class="product-category">${p.category}</span>
                <h3 class="product-name">${p.name}</h3>
                <p class="product-price">R$ ${p.price.toFixed(2)}</p>
            </div>
        </article>
    `).join('');
}

/**
 * Modal logic
 */
window.openProductModal = function (id) {
    const product = PRODUCTS.find(p => p.id === id);
    if (!product) return;

    document.getElementById('modal-img').src = product.image;
    document.getElementById('modal-name').textContent = product.name;
    document.getElementById('modal-category').textContent = product.category;
    document.getElementById('modal-price').textContent = `R$ ${product.price.toFixed(2)}`;
    document.getElementById('modal-description').textContent = product.description;

    modalAddBtn.onclick = () => {
        addToCart(product.id);
        closeProductModal();
    };

    productModal.classList.add('show');
    overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
};

function closeProductModal() {
    productModal.classList.remove('show');
    if (!cartDrawer.classList.contains('open')) {
        overlay.classList.remove('visible');
        document.body.style.overflow = 'auto';
    }
}

/**
 * Handles adding to cart
 */
window.addToCart = function (id) {
    const product = PRODUCTS.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    toggleCart(true); // Open cart to show progress
};

/**
 * Updates cart quantities or removes items
 */
window.updateQuantity = function (id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== id);
    }

    saveCart();
    updateCartUI();
};

/**
 * Updates the Cart UI (drawer, count, total)
 */
function updateCartUI() {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="cart-empty">Seu carrinho está vazio.</div>';
        cartTotalValue.textContent = 'R$ 0,00';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">R$ ${item.price.toFixed(2)}</div>
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
                        <button onclick="updateQuantity(${item.id}, -1)" style="padding: 2px 8px; border: 1px solid var(--border-color); font-weight: 700;">-</button>
                        <span style="font-size: 0.9rem; font-weight: 600;">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)" style="padding: 2px 8px; border: 1px solid var(--border-color); font-weight: 700;">+</button>
                    </div>
                </div>
            </div>
        `).join('');

        const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        cartTotalValue.textContent = `R$ ${total.toFixed(2)}`;
    }
}

function saveCart() {
    localStorage.setItem('minimal_shop_cart', JSON.stringify(cart));
}

function toggleCart(show) {
    if (show) {
        closeProductModal(); // Close modal if cart opens
        cartDrawer.classList.add('open');
        overlay.classList.add('visible');
        document.body.style.overflow = 'hidden';
    } else {
        cartDrawer.classList.remove('open');
        overlay.classList.remove('visible');
        document.body.style.overflow = 'auto';
    }
}

// --- Event Listeners ---

categoryFilters.addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-btn')) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentCategory = e.target.dataset.category;
        renderProducts();
    }
});

searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProducts();
});

openCartBtn.addEventListener('click', () => toggleCart(true));
closeCartBtn.addEventListener('click', () => toggleCart(false));
closeModalBtn.addEventListener('click', closeProductModal);
overlay.addEventListener('click', () => {
    toggleCart(false);
    closeProductModal();
});

document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }
    alert('Compra finalizada com sucesso! Obrigado por comprar conosco.');
    cart = [];
    saveCart();
    updateCartUI();
    toggleCart(false);
});

// Scroll Effects
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbarFull.classList.add('scrolled');
    } else {
        navbarFull.classList.remove('scrolled');
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
});
