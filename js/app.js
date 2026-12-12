/**
 * PORTAFOLIO ACADÉMICO WEB - LÓGICA PRINCIPAL (ES6+)
 * Módulos nativos sin dependencias externas:
 *  1. Gestión de tema Claro / Oscuro con persistencia en localStorage
 *  2. Menú hamburguesa accesible para dispositivos móviles
 *  3. Resaltado automático de sección activa en la barra de navegación (Scroll Spy)
 *  4. Acordeón interactivo para unidades del sílabo
 *  5. Botón de copiado rápido para bloques de código en apuntes
 */

(() => {
  'use strict';

  const THEME_STORAGE_KEY = 'portafolio-academico-theme';

  /**
   * 1. Inicializa el alternador de Modo Claro / Oscuro.
   */
  function initThemeToggle() {
    const htmlElement = document.documentElement;
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;

    const iconSpan = themeToggleBtn.querySelector('.theme-icon');
    const labelSpan = themeToggleBtn.querySelector('.theme-label');

    const applyTheme = (theme) => {
      const isDark = theme === 'dark';
      htmlElement.setAttribute('data-theme', theme);
      themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
      );

      if (iconSpan) iconSpan.textContent = isDark ? '☀️' : '🌙';
      if (labelSpan) labelSpan.textContent = isDark ? 'Claro' : 'Oscuro';
    };

    // Cargar tema guardado o detectar preferencia del sistema operativo
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    applyTheme(initialTheme);

    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = htmlElement.getAttribute('data-theme');
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    });
  }

  /**
   * 2. Inicializa el menú hamburguesa para móviles.
   */
  function initMobileMenu() {
    const menuToggleBtn = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    if (!menuToggleBtn || !navMenu) return;

    const navLinks = navMenu.querySelectorAll('.nav-link');

    const setMenuState = (isOpen) => {
      navMenu.classList.toggle('is-open', isOpen);
      menuToggleBtn.setAttribute('aria-expanded', String(isOpen));
      menuToggleBtn.setAttribute(
        'aria-label',
        isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
      );
    };

    menuToggleBtn.addEventListener('click', () => {
      const isCurrentlyOpen = navMenu.classList.contains('is-open');
      setMenuState(!isCurrentlyOpen);
    });

    // Cerrar menú al seleccionar una sección
    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    // Cerrar menú con la tecla Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        setMenuState(false);
        menuToggleBtn.focus();
      }
    });
  }

  /**
   * 3. Resalta en el navbar la sección visible durante el desplazamiento.
   */
  function initScrollSpy() {
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    if (!sections.length || !navLinks.length) return;

    const setActiveLink = (sectionId) => {
      navLinks.forEach((link) => {
        const isMatch = link.getAttribute('href') === `#${sectionId}`;
        link.classList.toggle('active', isMatch);
      });
    };

    const observerOptions = {
      root: null,
      // Detecta la sección predominante considerando la altura de la barra fija
      rootMargin: '-25% 0px -60% 0px',
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    }, observerOptions);

    sections.forEach((section) => observer.observe(section));
  }

  /**
   * 4. Inicializa el acordeón interactivo de la sección Sílabo.
   */
  function initAccordions() {
    const triggers = document.querySelectorAll('.accordion-trigger');
    if (!triggers.length) return;

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        trigger.setAttribute('aria-expanded', String(!isExpanded));
        panel.hidden = isExpanded;
      });
    });
  }

  /**
   * 5. Habilita el botón de copiar código en los apuntes técnicos.
   */
  function initCodeCopyButtons() {
    const copyButtons = document.querySelectorAll('.copy-code-btn');
    if (!copyButtons.length) return;

    copyButtons.forEach((button) => {
      button.addEventListener('click', async () => {
        const codeBlock = button.closest('.code-block');
        const codeElement = codeBlock ? codeBlock.querySelector('pre code') : null;
        if (!codeElement) return;

        try {
          await navigator.clipboard.writeText(codeElement.textContent.trim());
          const originalText = button.textContent;
          button.textContent = '¡Copiado!';
          setTimeout(() => {
            button.textContent = originalText;
          }, 1800);
        } catch {
          button.textContent = 'Error';
        }
      });
    });
  }

  /**
   * 6. Evita que los enlaces marcados como deshabilitados desplacen la página.
   */
  function initDisabledLinks() {
    const disabledLinks = document.querySelectorAll('a[aria-disabled="true"]');
    if (!disabledLinks.length) return;

    disabledLinks.forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
      });
    });
  }

  /**
   * 7. Actualiza el año del pie de página automáticamente.
   */
  function initFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  // Arranque modular al cargar el DOM
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileMenu();
    initScrollSpy();
    initAccordions();
    initCodeCopyButtons();
    initDisabledLinks();
    initFooterYear();
  });
})();
