/* ============================================
   🎬 MMCONTADOR - ANIMACIONES Y SCROLL REVEAL
   ============================================
   Descripción: Intersection Observer para
   activar animaciones al hacer scroll,
   sistema de reveal escalonado y efectos
   de parallax ligero.
   Autor: Marcelo Mosquera - Contador Público
   ============================================ */


/* ============================================
   📋 ÍNDICE DE CONTENIDO
   ============================================
   1.  Configuración inicial
   2.  Intersection Observer principal
   3.  Sistema de Scroll Reveal
   4.  Parallax ligero
   5.  Animaciones del navbar al scroll
   6.  Animaciones del botón volver arriba
   7.  Inicialización
   ============================================ */


(function() {
    'use strict';
    
    /* ============================================
       1️⃣ CONFIGURACIÓN INICIAL
       ============================================ */
    
    // Verificar soporte de Intersection Observer
    const supportsIntersectionObserver = 'IntersectionObserver' in window;
    
    if (!supportsIntersectionObserver) {
        console.warn('⚠️ Intersection Observer no soportado. Mostrando todo el contenido.');
        // Fallback: mostrar todo el contenido sin animaciones
        document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade').forEach(el => {
            el.classList.add('active');
        });
        return;
    }
    
    // Configuración del observer
    const observerOptions = {
        root: null,           // viewport
        rootMargin: '0px 0px -80px 0px',  // activar un poco antes de entrar
        threshold: 0.1        // 10% visible para activar
    };
    
    // Configuración para elementos del hero (más estricta)
    const heroObserverOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.2
    };
    
    
    /* ============================================
       2️⃣ INTERSECTION OBSERVER PRINCIPAL
       ============================================ */
    
    /**
     * Observer genérico para elementos con clase .reveal
     * Agrega la clase .active cuando el elemento entra al viewport
     */
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Agregar clase active para activar la animación
                entry.target.classList.add('active');
                
                // Dejar de observar el elemento (animación solo una vez)
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    
    /* ============================================
       3️⃣ SISTEMA DE SCROLL REVEAL
       ============================================ */
    
    /**
     * Inicializa el scroll reveal en todos los elementos
     * con las clases de animación
     */
    function initScrollReveal() {
        // Selectores de elementos a animar
        const revealSelectors = [
            '.reveal',
            '.reveal-left',
            '.reveal-right',
            '.reveal-scale',
            '.reveal-fade'
        ];
        
        // Combinar todos los selectores
        const allRevealElements = document.querySelectorAll(revealSelectors.join(', '));
        
        // Observar cada elemento
        allRevealElements.forEach(element => {
            revealObserver.observe(element);
        });
        
        console.log(`✅ Scroll Reveal inicializado: ${allRevealElements.length} elementos observados`);
    }
    
    
    /* ============================================
       4️⃣ PARALLAX LIGERO
       ============================================ */
    
    /**
     * Aplica efecto parallax suave a elementos con
     * la clase .parallax-slow, .parallax-medium, .parallax-fast
     */
    function initParallax() {
        const parallaxElements = document.querySelectorAll('[data-parallax]');
        
        if (parallaxElements.length === 0) return;
        
        let ticking = false;
        
        function updateParallax() {
            const scrolled = window.pageYOffset;
            
            parallaxElements.forEach(element => {
                const speed = parseFloat(element.dataset.parallax) || 0.5;
                const rect = element.getBoundingClientRect();
                const elementTop = rect.top + scrolled;
                const windowHeight = window.innerHeight;
                
                // Solo aplicar parallax si el elemento está en el viewport
                if (elementTop < windowHeight && elementTop + rect.height > 0) {
                    const distance = (scrolled - elementTop) * speed;
                    element.style.transform = `translateY(${distance}px)`;
                }
            });
            
            ticking = false;
        }
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(updateParallax);
                ticking = true;
            }
        }, { passive: true });
    }
    
    
    /* ============================================
       5️⃣ ANIMACIONES DEL NAVBAR AL SCROLL
       ============================================ */
    
    /**
     * Agrega la clase .scrolled al navbar cuando
     * el usuario hace scroll hacia abajo
     */
    function initNavbarScroll() {
        const navbar = document.getElementById('navbar');
        
        if (!navbar) return;
        
        let lastScrollY = 0;
        let ticking = false;
        
        function updateNavbar() {
            const scrollY = window.pageYOffset;
            
            // Agregar clase scrolled después de 50px
            if (scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
            
            lastScrollY = scrollY;
            ticking = false;
        }
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(updateNavbar);
                ticking = true;
            }
        }, { passive: true });
        
        // Ejecutar una vez al cargar por si ya hay scroll
        updateNavbar();
    }
    
    
    /* ============================================
       6️⃣ ANIMACIONES DEL BOTÓN VOLVER ARRIBA
       ============================================ */
    
    /**
     * Muestra/oculta el botón "volver arriba"
     * según la posición del scroll
     */
    function initScrollTopButton() {
        const scrollTopBtn = document.getElementById('scroll-top');
        
        if (!scrollTopBtn) return;
        
        let ticking = false;
        
        function updateScrollTopButton() {
            const scrollY = window.pageYOffset;
            
            // Mostrar botón después de 300px de scroll
            if (scrollY > 300) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
            
            ticking = false;
        }
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(updateScrollTopButton);
                ticking = true;
            }
        }, { passive: true });
        
        // Click para volver arriba suavemente
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
        
        // Ejecutar una vez al cargar
        updateScrollTopButton();
    }
    
    
    /* ============================================
       7️⃣ ANIMACIONES DE LINKS ACTIVOS EN NAVBAR
       ============================================ */
    
    /**
     * Resalta el link del navbar correspondiente
     * a la sección visible actualmente
     */
    function initActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.navbar__link');
        
        if (sections.length === 0 || navLinks.length === 0) return;
        
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    
                    // Quitar clase active de todos los links
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        
                        // Agregar active al link correspondiente
                        if (link.getAttribute('href') === `#${id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, {
            rootMargin: '-30% 0px -70% 0px'
        });
        
        sections.forEach(section => {
            sectionObserver.observe(section);
        });
    }
    
    
    /* ============================================
       8️⃣ ANIMACIONES DE ENTRADA DEL HERO
       ============================================ */
    
    /**
     * Activa las animaciones de entrada del hero
     * con un pequeño delay para efecto cinematográfico
     */
    function initHeroAnimations() {
        const heroElements = document.querySelectorAll('.hero .reveal');
        
        // Activar inmediatamente las animaciones del hero
        // (ya tienen delay en CSS, no necesitamos Intersection Observer)
        heroElements.forEach(element => {
            element.classList.add('active');
        });
    }
    
    
    /* ============================================
       9️⃣ INICIALIZACIÓN GENERAL
       ============================================ */
    
    /**
     * Inicializa todas las animaciones cuando el DOM está listo
     */
    function init() {
        // Marcar que JS está cargado (progressive enhancement)
        document.documentElement.classList.add('js-loaded');
        
        // Inicializar animaciones del hero primero
        initHeroAnimations();
        
        // Inicializar scroll reveal
        initScrollReveal();
        
        // Inicializar parallax
        initParallax();
        
        // Inicializar navbar scroll
        initNavbarScroll();
        
        // Inicializar botón volver arriba
        initScrollTopButton();
        
        // Inicializar links activos
        initActiveNavLink();
        
        console.log('🎬 Animaciones inicializadas correctamente');
    }
    
    // Ejecutar cuando el DOM esté completamente cargado
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();

