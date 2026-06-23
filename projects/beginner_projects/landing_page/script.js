// ===== DOM Elements =====
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCategories = document.querySelectorAll('.project-category');
const projectCards = document.querySelectorAll('.project-card');
const contactForm = document.getElementById('contact-form');
const toast = document.getElementById('toast');

// ===== Navbar Scroll Effect =====
let lastScrollY = window.scrollY;

const handleNavbarScroll = () => {
    const currentScrollY = window.scrollY;

    if (currentScrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    lastScrollY = currentScrollY;
};

window.addEventListener('scroll', handleNavbarScroll);

// ===== Mobile Navigation Toggle =====
const toggleMobileNav = () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
};

navToggle.addEventListener('click', toggleMobileNav);

// Close mobile nav when clicking a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    });
});

// ===== Active Nav Link on Scroll =====
const sections = document.querySelectorAll('section[id]');

const highlightNavOnScroll = () => {
    const scrollY = window.scrollY;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        const correspondingLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

        if (correspondingLink) {
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => link.classList.remove('active'));
                correspondingLink.classList.add('active');
            }
        }
    });
};

window.addEventListener('scroll', highlightNavOnScroll);

// ===== Scroll Reveal Animation =====
const scrollRevealElements = document.querySelectorAll('.scroll-reveal');

const revealOnScroll = () => {
    const windowHeight = window.innerHeight;
    const revealPoint = 100;

    scrollRevealElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;

        if (elementTop < windowHeight - revealPoint) {
            element.classList.add('revealed');
        }
    });
};

window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

// ===== Skills Progress Animation =====
const skillProgressBars = document.querySelectorAll('.skill-progress');
let skillsAnimated = false;

const animateSkillBars = () => {
    const skillsSection = document.getElementById('skills');
    if (!skillsSection || skillsAnimated) return;

    const sectionTop = skillsSection.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    if (sectionTop < windowHeight - 100) {
        skillProgressBars.forEach(bar => {
            bar.classList.add('animated');
        });
        skillsAnimated = true;
    }
};

window.addEventListener('scroll', animateSkillBars);
window.addEventListener('load', animateSkillBars);

// ===== Project Filters =====
const filterProjects = (filterValue) => {
    filterBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filterValue) {
            btn.classList.add('active');
        }
    });

    if (filterValue === 'all') {
        projectCategories.forEach(category => {
            category.classList.remove('hidden');
        });
        projectCards.forEach(card => {
            card.classList.remove('hidden');
        });
    } else {
        projectCategories.forEach(category => {
            const categoryId = category.id;
            if (categoryId.includes(filterValue)) {
                category.classList.remove('hidden');
            } else {
                category.classList.add('hidden');
            }
        });

        projectCards.forEach(card => {
            if (card.dataset.level === filterValue) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });
    }
};

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const filterValue = btn.dataset.filter;
        filterProjects(filterValue);
    });
});

// ===== Toast Notification =====
const showToast = () => {
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
};

// Global function to show coming soon toast
window.showComingSoon = (event) => {
    event.preventDefault();
    showToast();
};

// ===== Contact Form Handling =====
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Get form data
        const formData = new FormData(contactForm);
        const name = formData.get('name');
        const email = formData.get('email');
        const message = formData.get('message');

        // Simple validation
        if (!name || !email || !message) {
            alert('Por favor, preencha todos os campos.');
            return;
        }

        // Simulate form submission
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Enviando...</span>';
        submitBtn.disabled = true;

        setTimeout(() => {
            // Reset form
            contactForm.reset();
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

            // Show success message
            alert('Mensagem enviada com sucesso! Entrarei em contato em breve.');
        }, 1500);
    });
}

// ===== Smooth Scroll for Anchor Links =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');

        if (href.startsWith('#') && href.length > 1) {
            const target = document.querySelector(href);

            if (target) {
                e.preventDefault();

                const navbarHeight = navbar.offsetHeight;
                const targetPosition = target.offsetTop - navbarHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// ===== Parallax Effect for Hero Orbs =====
const orbs = document.querySelectorAll('.gradient-orb');

const handleParallax = (e) => {
    const mouseX = e.clientX / window.innerWidth - 0.5;
    const mouseY = e.clientY / window.innerHeight - 0.5;

    orbs.forEach((orb, index) => {
        const speed = (index + 1) * 20;
        const x = mouseX * speed;
        const y = mouseY * speed;

        orb.style.transform = `translate(${x}px, ${y}px)`;
    });
};

// Only enable parallax on desktop
if (window.matchMedia('(min-width: 768px)').matches) {
    document.addEventListener('mousemove', handleParallax);
}

// ===== Card Hover 3D Effect =====
projectCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
});

// ===== Typing Animation for Hero (Optional Enhancement) =====
const typeWriter = (element, text, speed = 100) => {
    let i = 0;
    element.innerHTML = '';

    const type = () => {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    };

    type();
};

// ===== Code Typing Animation =====
const initCodeTyping = () => {
    const codeElement = document.getElementById('typed-code');
    if (!codeElement) return;

    const codeText = `<span class="code-keyword">const</span> <span class="code-var">developer</span> = {
  <span class="code-prop">name</span>: <span class="code-string">"FlsSystem"</span>,
  <span class="code-prop">skills</span>: [<span class="code-string">"HTML"</span>, <span class="code-string">"CSS"</span>, <span class="code-string">"JavaScript"</span>, <span class="code-string">"TypeScript"</span>, <span class="code-string">"Node.js"</span>, <span class="code-string">"MySQL"</span>, <span class="code-string">"SQLite"</span>, <span class="code-string">"Vue.js"</span>, <span class="code-string">"React"</span>],
  <span class="code-prop">passion</span>: <span class="code-string">"criar experiências marcantes"</span>,
  <span class="code-prop">available</span>: <span class="code-bool">true</span>
};`;

    let charIndex = 0;
    let isDeleting = false;
    let isPaused = false;

    const type = () => {
        if (isPaused) {
            setTimeout(type, 1000); // Shorter pause at end before restarting
            return;
        }

        if (!isDeleting && charIndex < codeText.length) {
            // Typing forward - faster
            codeElement.innerHTML = codeText.substring(0, charIndex + 1);
            charIndex++;
            setTimeout(type, 10 + Math.random() * 30); // Faster typing speed (10-40ms)
        } else if (isDeleting && charIndex > 0) {
            // Deleting - faster
            codeElement.innerHTML = codeText.substring(0, charIndex - 1);
            charIndex--;
            setTimeout(type, 10); // Very fast deletion
        } else {
            // Switch between typing and deleting
            isDeleting = !isDeleting;
            if (!isDeleting) {
                isPaused = true;
                setTimeout(() => { isPaused = false; type(); }, 1000); // Shorter pause before restart
            } else {
                setTimeout(type, 300); // Short pause after typing before deleting
            }
        }
    };

    type();
};

// ===== Space/Sideral Background Animation (per section) =====
const initSpaceBackground = () => {
    // Only apply to sections with class 'starred-section'
    const sections = document.querySelectorAll('.starred-section');
    console.log('🌌 Starred sections found:', sections.length);
    if (sections.length === 0) return;

    const canvases = []; // Store canvas references for resize

    sections.forEach((section, index) => {
        console.log(`🌟 Creating space background for section ${index + 1}:`, section.id);
        
        // Ensure section has relative positioning for absolute canvas
        const sectionStyle = window.getComputedStyle(section);
        if (sectionStyle.position === 'static') {
            section.style.position = 'relative';
        }
        
        // Create canvas
        const canvas = document.createElement('canvas');
        canvas.className = 'space-canvas';
        canvas.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 0;
            opacity: 0.8;
            pointer-events: none;
        `;
        
        // Find the best position to insert canvas (after ::before pseudo-elements but before content)
        // We use insertBefore with a reference to the first real element child
        const firstElementChild = section.firstElementChild;
        if (firstElementChild) {
            section.insertBefore(canvas, firstElementChild);
        } else {
            section.appendChild(canvas);
        }

        const ctx = canvas.getContext('2d');
        let width, height, stars;

        const resize = () => {
            width = canvas.width = section.offsetWidth;
            height = canvas.height = section.offsetHeight;
            initStars();
        };

        const initStars = () => {
            stars = [];
            const starCount = Math.floor((width * height) / 8000); // Density based on area
            
            for (let i = 0; i < starCount; i++) {
                stars.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    radius: Math.random() * 1.5 + 0.5,
                    alpha: Math.random() * 0.8 + 0.2,
                    speed: Math.random() * 0.5 + 0.1
                });
            }
        };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);
            
            // Draw stars
            stars.forEach(star => {
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
                ctx.fill();
                
                // Move star slowly upward (like space drift)
                star.y -= star.speed;
                if (star.y < 0) {
                    star.y = height;
                    star.x = Math.random() * width;
                }
            });

            requestAnimationFrame(draw);
        };

        resize();
        draw();
        canvases.push({ canvas, section, resize });
    });

    // Global resize handler for all canvases
    const handleResize = () => {
        canvases.forEach(item => item.resize());
    };
    window.addEventListener('resize', handleResize);
};

// ===== Initialize on Load =====
const initAll = () => {
    // Add loaded class for initial animations
    document.body.classList.add('loaded');

    // Trigger initial scroll reveal
    revealOnScroll();

    // Check navbar scroll state
    handleNavbarScroll();

    // Initialize skill bars if in view
    animateSkillBars();

    // Start code typing animation
    initCodeTyping();

    // Start space background
    initSpaceBackground();

    console.log('✨ Portfolio loaded successfully!');
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
} else {
    // DOM já está pronto
    initAll();
}

// ===== Keyboard Navigation =====
document.addEventListener('keydown', (e) => {
    // ESC to close mobile menu
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        toggleMobileNav();
    }
});

// ===== Intersection Observer for Performance =====
if ('IntersectionObserver' in window) {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');

                // Animate skill bars when skills section is visible
                if (entry.target.closest('#skills')) {
                    skillProgressBars.forEach(bar => {
                        bar.classList.add('animated');
                    });
                    skillsAnimated = true;
                }
            }
        });
    }, observerOptions);

    scrollRevealElements.forEach(el => observer.observe(el));
}

// ===== Custom Cursor Effect (Desktop Only) =====
if (window.matchMedia('(min-width: 1024px)').matches) {
    const cursor = document.createElement('div');
    cursor.classList.add('custom-cursor');
    cursor.style.cssText = `
        position: fixed;
        width: 20px;
        height: 20px;
        background: rgba(99, 102, 241, 0.3);
        border: 1px solid rgba(99, 102, 241, 0.5);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
        transition: width 0.2s, height 0.2s, background 0.2s;
        mix-blend-mode: screen;
    `;
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });

    // Expand cursor on interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .project-card');

    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.width = '40px';
            cursor.style.height = '40px';
            cursor.style.background = 'rgba(99, 102, 241, 0.2)';
        });

        el.addEventListener('mouseleave', () => {
            cursor.style.width = '20px';
            cursor.style.height = '20px';
            cursor.style.background = 'rgba(99, 102, 241, 0.3)';
        });
    });
}
