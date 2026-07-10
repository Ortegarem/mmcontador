/* ============================================
   ⚙️ MMCONTADOR - LÓGICA PRINCIPAL
   ============================================
   Descripción: Funcionalidades principales
   del sitio: menú móvil, smooth scroll,
   dark mode, FAQ accordion, slider de
   testimonios, año dinámico, etc.
   Autor: Marcelo Mosquera - Contador Público
   Metodología: JavaScript Vanilla modular
   ============================================ */


/* ============================================
   📋 ÍNDICE DE CONTENIDO
   ============================================
   1.  Menú móvil (hamburguesa)
   2.  Smooth Scroll con offset
   3.  Modo oscuro (toggle + persistencia)
   4.  FAQ Accordion
   5.  Slider de Testimonios
   6.  Año dinámico en footer
   7.  Cerrar menú al hacer click en link
   8.  Cerrar menú al hacer click fuera
   9.  Manejo de tecla ESCAPE
   10. Inicialización general
   ============================================ */


(function() {
    'use strict';
    
    
    /* ============================================
       1️⃣ MENÚ MÓVIL (HAMBURGUESA)
       ============================================ */
    
    /**
     * Controla la apertura y cierre del menú móvil
     * al hacer click en el botón hamburguesa
     */
    function initMobileMenu() {
        const menuToggle = document.getElementById('navbar-toggle');
        const menu = document.getElementById('navbar-menu');
        const body = document.body;
        
        if (!menuToggle || !menu) return;
        
        function toggleMenu() {
            const isOpen = menu.classList.toggle('active');
            menuToggle.classList.toggle('active');
            body.style.overflow = isOpen ? 'hidden' : '';
            
            // Actualizar ARIA para accesibilidad
            menuToggle.setAttribute('aria-expanded', isOpen);
            menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
        }
        
        function closeMenu() {
            menu.classList.remove('active');
            menuToggle.classList.remove('active');
            body.style.overflow = '';
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-label', 'Abrir menú');
        }
        
        // Click en botón hamburguesa
        menuToggle.addEventListener('click', toggleMenu);
        
        // Exponer función para usarla en otros módulos
        return { closeMenu };
    }
    
    
    /* ============================================
       2️⃣ SMOOTH SCROLL CON OFFSET
       ============================================ */
    
    /**
     * Implementa scroll suave a las secciones
     * compensando la altura del navbar fijo
     */
    function initSmoothScroll() {
        const navbar = document.getElementById('navbar');
        const navbarHeight = navbar ? navbar.offsetHeight : 80;
        const offset = 20; // Espacio extra
        
        // Seleccionar todos los links internos
        const internalLinks = document.querySelectorAll('a[href^="#"]');
        
        internalLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                
                // Ignorar links vacíos o solo "#"
                if (href === '#' || href.length <= 1) return;
                
                const target = document.querySelector(href);
                
                if (target) {
                    e.preventDefault();
                    
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset;
                    const scrollPosition = targetPosition - navbarHeight - offset;
                    
                    window.scrollTo({
                        top: scrollPosition,
                        behavior: 'smooth'
                    });
                    
                    // Actualizar URL sin scroll brusco
                    if (history.pushState) {
                        history.pushState(null, null, href);
                    }
                }
            });
        });
    }
    
    
    /* ============================================
       3️⃣ MODO OSCURO (TOGGLE + PERSISTENCIA)
       ============================================ */
    
    /**
     * Implementa el modo oscuro con:
     * - Detección de preferencia del sistema
     * - Toggle manual
     * - Persistencia en localStorage
     */
    function initDarkMode() {
        const themeToggle = document.getElementById('theme-toggle');
        const html = document.documentElement;
        const STORAGE_KEY = 'mmcontador-theme';
        
        if (!themeToggle) return;
        
        // Iconos
        const ICON_MOON = 'fa-moon';
        const ICON_SUN = 'fa-sun';
        
        /**
         * Obtiene el tema preferido
         * Prioridad: localStorage > sistema > claro
         */
        function getPreferredTheme() {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) return stored;
            
            // Detectar preferencia del sistema
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                return 'dark';
            }
            
            return 'light';
        }
        
        /**
         * Aplica el tema y actualiza el ícono
         */
        function applyTheme(theme) {
            html.setAttribute('data-theme', theme);
            
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.classList.remove(ICON_MOON, ICON_SUN);
                icon.classList.add(theme === 'dark' ? ICON_SUN : ICON_MOON);
            }
            
            // Actualizar ARIA
            themeToggle.setAttribute('aria-label', 
                theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
            );
        }
        
        /**
         * Alterna entre modo claro y oscuro
         */
        function toggleTheme() {
            const currentTheme = html.getAttribute('data-theme') || 'light';
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            applyTheme(newTheme);
            localStorage.setItem(STORAGE_KEY, newTheme);
        }
        
        // Aplicar tema al cargar
        applyTheme(getPreferredTheme());
        
        // Escuchar cambios en preferencia del sistema
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                // Solo cambiar si el usuario no ha definido preferencia manual
                if (!localStorage.getItem(STORAGE_KEY)) {
                    applyTheme(e.matches ? 'dark' : 'light');
                }
            });
        }
        
        // Click en toggle
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    
    /* ============================================
       4️⃣ FAQ ACCORDION
       ============================================ */
    
    /**
     * Controla el comportamiento de accordion
     * en las preguntas frecuentes
     */
    function initFaqAccordion() {
        const faqItems = document.querySelectorAll('.faq__item');
        
        if (faqItems.length === 0) return;
        
        faqItems.forEach(item => {
            const question = item.querySelector('.faq__question');
            const answer = item.querySelector('.faq__answer');
            
            if (!question || !answer) return;
            
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Cerrar todos los demás (comportamiento accordion)
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        const otherQuestion = otherItem.querySelector('.faq__question');
                        if (otherQuestion) {
                            otherQuestion.setAttribute('aria-expanded', 'false');
                        }
                    }
                });
                
                // Toggle del item actual
                item.classList.toggle('active');
                question.setAttribute('aria-expanded', !isActive);
            });
            
            // Soporte para teclado (Enter y Space)
            question.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    question.click();
                }
            });
        });
    }
    
    
    /* ============================================
       5️⃣ SLIDER DE TESTIMONIOS
       ============================================ */
    
    /**
     * Slider moderno con controles, dots,
     * autoplay y soporte táctil
     */
    function initTestimonialsSlider() {
        const slider = document.querySelector('.testimonials__slider');
        if (!slider) return;
        
        const track = slider.querySelector('.testimonials__track');
        const testimonials = slider.querySelectorAll('.testimonial');
        const prevBtn = slider.querySelector('#testimonial-prev');
        const nextBtn = slider.querySelector('#testimonial-next');
        const dotsContainer = slider.querySelector('#testimonials-dots');
        
        if (!track || testimonials.length === 0) return;
        
        let currentIndex = 0;
        let autoplayInterval = null;
        const autoplayDelay = 6000; // 6 segundos
        const totalTestimonials = testimonials.length;
        
        /**
         * Genera los dots dinámicamente si no existen
         */
        function generateDots() {
            if (!dotsContainer) return;
            
            // Limpiar dots existentes
            dotsContainer.innerHTML = '';
            
            testimonials.forEach((_, index) => {
                const dot = document.createElement('button');
                dot.classList.add('testimonials__dot');
                dot.setAttribute('aria-label', `Ir a testimonio ${index + 1}`);
                
                if (index === 0) {
                    dot.classList.add('active');
                }
                
                dot.addEventListener('click', () => {
                    goToSlide(index);
                    resetAutoplay();
                });
                
                dotsContainer.appendChild(dot);
            });
        }
        
        /**
         * Actualiza los dots activos
         */
        function updateDots() {
            if (!dotsContainer) return;
            
            const dots = dotsContainer.querySelectorAll('.testimonials__dot');
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentIndex);
            });
        }
        
        /**
         * Mueve el slider a un índice específico
         */
        function goToSlide(index) {
            currentIndex = index;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
            updateDots();
        }
        
        /**
         * Avanza al siguiente testimonio
         */
        function nextSlide() {
            currentIndex = (currentIndex + 1) % totalTestimonials;
            goToSlide(currentIndex);
        }
        
        /**
         * Retrocede al testimonio anterior
         */
        function prevSlide() {
            currentIndex = (currentIndex - 1 + totalTestimonials) % totalTestimonials;
            goToSlide(currentIndex);
        }
        
        /**
         * Inicia el autoplay
         */
        function startAutoplay() {
            stopAutoplay();
            autoplayInterval = setInterval(nextSlide, autoplayDelay);
        }
        
        /**
         * Detiene el autoplay
         */
        function stopAutoplay() {
            if (autoplayInterval) {
                clearInterval(autoplayInterval);
                autoplayInterval = null;
            }
        }
        
        /**
         * Reinicia el autoplay
         */
        function resetAutoplay() {
            stopAutoplay();
            startAutoplay();
        }
        
        // Event listeners
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide();
                resetAutoplay();
            });
        }
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                resetAutoplay();
            });
        }
        
        // Pausar autoplay al hacer hover
        slider.addEventListener('mouseenter', stopAutoplay);
        slider.addEventListener('mouseleave', startAutoplay);
        
        // Soporte táctil (swipe)
        let touchStartX = 0;
        let touchEndX = 0;
        const swipeThreshold = 50;
        
        track.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoplay();
        }, { passive: true });
        
        track.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
            startAutoplay();
        }, { passive: true });
        
        function handleSwipe() {
            const swipeDistance = touchStartX - touchEndX;
            
            if (Math.abs(swipeDistance) > swipeThreshold) {
                if (swipeDistance > 0) {
                    nextSlide(); // Swipe izquierda → siguiente
                } else {
                    prevSlide(); // Swipe derecha → anterior
                }
            }
        }
        
        // Soporte para teclado
        slider.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                prevSlide();
                resetAutoplay();
            } else if (e.key === 'ArrowRight') {
                nextSlide();
                resetAutoplay();
            }
        });
        
        // Inicializar
        generateDots();
        startAutoplay();
    }
    
    
    /* ============================================
       6️⃣ AÑO DINÁMICO EN FOOTER
       ============================================ */
    
    /**
     * Actualiza el año del copyright automáticamente
     */
    function initDynamicYear() {
        const yearElement = document.getElementById('current-year');
        
        if (yearElement) {
            yearElement.textContent = new Date().getFullYear();
        }
    }
    
    
    /* ============================================
       7️⃣ CERRAR MENÚ AL CLICK EN LINK
       ============================================ */
    
    /**
     * Cierra el menú móvil cuando se hace click
     * en cualquier link de navegación
     */
    function initMenuAutoClose(menuController) {
        if (!menuController) return;
        
        const navLinks = document.querySelectorAll('.navbar__link');
        
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                // Cerrar menú solo si está abierto
                const menu = document.getElementById('navbar-menu');
                if (menu && menu.classList.contains('active')) {
                    menuController.closeMenu();
                }
            });
        });
    }
    
    
    /* ============================================
       8️⃣ CERRAR MENÚ AL CLICK FUERA
       ============================================ */
    
    /**
     * Cierra el menú móvil cuando se hace click
     * fuera de él (en móvil)
     */
    function initMenuOutsideClick(menuController) {
        if (!menuController) return;
        
        const menu = document.getElementById('navbar-menu');
        const toggle = document.getElementById('navbar-toggle');
        
        if (!menu || !toggle) return;
        
        document.addEventListener('click', (e) => {
            // Solo cerrar si el menú está abierto
            if (!menu.classList.contains('active')) return;
            
            // Si el click fue fuera del menú y del toggle
            if (!menu.contains(e.target) && !toggle.contains(e.target)) {
                menuController.closeMenu();
            }
        });
    }
    
    
    /* ============================================
       9️⃣ MANEJO DE TECLA ESCAPE
       ============================================ */
    
    /**
     * Cierra el menú móvil al presionar ESC
     */
    function initEscapeKey(menuController) {
        if (!menuController) return;
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const menu = document.getElementById('navbar-menu');
                if (menu && menu.classList.contains('active')) {
                    menuController.closeMenu();
                    
                    // Devolver el foco al botón toggle
                    const toggle = document.getElementById('navbar-toggle');
                    if (toggle) toggle.focus();
                }
            }
        });
    }
    
    
    /* ============================================
       🔟 INICIALIZACIÓN GENERAL
       ============================================ */
    
    /**
     * Inicializa todas las funcionalidades
     * cuando el DOM está completamente cargado
     */
    function init() {
        // 1. Menú móvil (debe ir primero porque otras funciones lo usan)
        const menuController = initMobileMenu();
        
        // 2. Smooth scroll
        initSmoothScroll();
        
        // 3. Modo oscuro
        initDarkMode();
        
        // 4. FAQ Accordion
        initFaqAccordion();
        
        // 5. Slider de testimonios
        initTestimonialsSlider();
        
        // 6. Año dinámico
        initDynamicYear();
        
        // 7. Cerrar menú al click en link
        initMenuAutoClose(menuController);
        
        // 8. Cerrar menú al click fuera
        initMenuOutsideClick(menuController);
        
        // 9. Manejo de tecla ESCAPE
        initEscapeKey(menuController);
        
        console.log('⚙️ Funcionalidades principales inicializadas');
    }
    
    // Ejecutar cuando el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();

