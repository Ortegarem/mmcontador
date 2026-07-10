/* ============================================
   🔢 MMCONTADOR - CONTADORES ANIMADOS
   ============================================
   Descripción: Animación numérica de los
   indicadores al hacer scroll, con easing
   y Intersection Observer para activación
   automática.
   Autor: Marcelo Mosquera - Contador Público
   Metodología: JavaScript Vanilla modular
   ============================================ */


/* ============================================
   📋 ÍNDICE DE CONTENIDO
   ============================================
   1.  Configuración inicial
   2.  Función de easing (suavizado)
   3.  Animación de contador individual
   4.  Intersection Observer para contadores
   5.  Inicialización general
   ============================================ */


(function() {
    'use strict';
    
    
    /* ============================================
       1️⃣ CONFIGURACIÓN INICIAL
       ============================================ */
    
    // Duración de la animación en milisegundos
    const ANIMATION_DURATION = 2000; // 2 segundos
    
    // Verificar soporte de Intersection Observer
    const supportsIntersectionObserver = 'IntersectionObserver' in window;
    
    if (!supportsIntersectionObserver) {
        console.warn('⚠️ Intersection Observer no soportado. Mostrando valores finales.');
        // Fallback: mostrar valores finales sin animación
        document.querySelectorAll('.counter').forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target')) || 0;
            counter.textContent = target;
        });
        return;
    }
    
    
    /* ============================================
       2️⃣ FUNCIÓN DE EASING (SUAVIZADO)
       ============================================ */
    
    /**
     * Easing function para animación suave
     * easeOutExpo: comienza rápido y desacelera al final
     * @param {number} t - Tiempo transcurrido (0-1)
     * @returns {number} - Valor interpolado (0-1)
     */
    function easeOutExpo(t) {
        return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }
    
    /**
     * Easing function alternativa
     * easeInOutCubic: suave al inicio y al final
     * @param {number} t - Tiempo transcurrido (0-1)
     * @returns {number} - Valor interpolado (0-1)
     */
    function easeInOutCubic(t) {
        return t < 0.5 
            ? 4 * t * t * t 
            : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    
    
    /* ============================================
       3️⃣ ANIMACIÓN DE CONTADOR INDIVIDUAL
       ============================================ */
    
    /**
     * Anima un contador desde 0 hasta su valor objetivo
     * @param {HTMLElement} counterElement - Elemento del contador
     * @param {number} target - Valor final
     * @param {number} duration - Duración en ms
     */
    function animateCounter(counterElement, target, duration = ANIMATION_DURATION) {
        const startTime = performance.now();
        const startValue = 0;
        
        /**
         * Función de actualización en cada frame
         * @param {number} currentTime - Tiempo actual
         */
        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Aplicar easing para suavizar la animación
            const easedProgress = easeOutExpo(progress);
            
            // Calcular valor actual
            const currentValue = Math.floor(startValue + (target - startValue) * easedProgress);
            
            // Actualizar el contenido del elemento
            counterElement.textContent = currentValue;
            
            // Continuar animación si no ha terminado
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                // Asegurar que el valor final sea exacto
                counterElement.textContent = target;
            }
        }
        
        // Iniciar animación
        requestAnimationFrame(updateCounter);
    }
    
    
    /* ============================================
       4️⃣ INTERSECTION OBSERVER PARA CONTADORES
       ============================================ */
    
    /**
     * Observer que detecta cuando los contadores
     * entran al viewport y activa la animación
     */
    function initCounters() {
        const counters = document.querySelectorAll('.counter');
        
        if (counters.length === 0) {
            console.log('ℹ️ No se encontraron contadores en la página');
            return;
        }
        
        // Configuración del observer
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -100px 0px', // Activar un poco antes
            threshold: 0.5 // 50% visible para activar
        };
        
        /**
         * Callback del observer
         * @param {IntersectionObserverEntry[]} entries
         * @param {IntersectionObserver} observer
         */
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counterElement = entry.target;
                    const target = parseInt(counterElement.getAttribute('data-target')) || 0;
                    
                    // Verificar que no haya sido animado ya
                    if (!counterElement.classList.contains('animated')) {
                        // Marcar como animado para evitar repetición
                        counterElement.classList.add('animated');
                        
                        // Iniciar animación
                        animateCounter(counterElement, target);
                        
                        console.log(`✅ Contador animado: ${target}`);
                    }
                    
                    // Dejar de observar (animación solo una vez)
                    observer.unobserve(counterElement);
                }
            });
        }, observerOptions);
        
        // Observar cada contador
        counters.forEach(counter => {
            counterObserver.observe(counter);
        });
        
        console.log(`🔢 Contadores inicializados: ${counters.length} elementos observados`);
    }
    
    
    /* ============================================
       5️⃣ INICIALIZACIÓN GENERAL
       ============================================ */
    
    /**
     * Inicializa los contadores cuando el DOM está listo
     */
    function init() {
        initCounters();
    }
    
    // Ejecutar cuando el DOM esté completamente cargado
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();

