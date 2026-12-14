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
   * 6. Inicializa el visor interactivo del Cuestionario (CUESTIONARIO.docx).
   */
  function initQuizViewer() {
    const data = window.CUESTIONARIO_DATA;
    const listEl = document.getElementById('quiz-list');
    const filtersEl = document.getElementById('quiz-filters');
    const searchInput = document.getElementById('quiz-search');
    const countEl = document.getElementById('quiz-count');
    const studyToggleBtn = document.getElementById('quiz-study-toggle');

    if (!data || !listEl || !filtersEl || !searchInput || !countEl || !studyToggleBtn) {
      return;
    }

    let activeSectionId = 'all';
    let searchTerm = '';
    let studyMode = false;

    const normalizeText = (text) =>
      String(text || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const createAnswerElement = (answers, isHidden) => {
      const answerBox = document.createElement('div');
      answerBox.className = 'quiz-answer';
      answerBox.hidden = isHidden;

      let currentList = null;

      answers.forEach((ans) => {
        if (ans.isList) {
          if (!currentList) {
            currentList = document.createElement('ul');
            currentList.className = 'quiz-answer-list';
            answerBox.appendChild(currentList);
          }
          const li = document.createElement('li');
          li.textContent = ans.text;
          currentList.appendChild(li);
        } else {
          currentList = null;
          const p = document.createElement('p');
          p.textContent = ans.text;
          answerBox.appendChild(p);
        }
      });

      if (!answers.length) {
        const p = document.createElement('p');
        p.className = 'muted-text';
        p.textContent = 'Sin respuesta registrada.';
        answerBox.appendChild(p);
      }

      return answerBox;
    };

    const renderFilters = () => {
      filtersEl.textContent = '';

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = `quiz-filter-btn${activeSectionId === 'all' ? ' is-active' : ''}`;
      allBtn.textContent = `Todas (${data.totalQuestions})`;
      allBtn.setAttribute('role', 'tab');
      allBtn.setAttribute('aria-selected', String(activeSectionId === 'all'));
      allBtn.addEventListener('click', () => {
        activeSectionId = 'all';
        renderFilters();
        renderQuestions();
      });
      filtersEl.appendChild(allBtn);

      data.sections.forEach((section) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isSelected = activeSectionId === section.id;
        btn.className = `quiz-filter-btn${isSelected ? ' is-active' : ''}`;
        btn.textContent = `${section.title} (${section.items.length})`;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(isSelected));
        btn.addEventListener('click', () => {
          activeSectionId = section.id;
          renderFilters();
          renderQuestions();
        });
        filtersEl.appendChild(btn);
      });
    };

    const renderQuestions = () => {
      listEl.textContent = '';
      const query = normalizeText(searchTerm.trim());
      const fragment = document.createDocumentFragment();
      let visibleCount = 0;

      data.sections.forEach((section) => {
        if (activeSectionId !== 'all' && section.id !== activeSectionId) return;

        const matchingItems = section.items.filter((item) => {
          if (!query) return true;
          const inQuestion = normalizeText(item.question).includes(query);
          const inAnswers = item.answers.some((a) => normalizeText(a.text).includes(query));
          return inQuestion || inAnswers;
        });

        if (!matchingItems.length) return;

        const heading = document.createElement('h4');
        heading.className = 'quiz-section-heading';
        heading.textContent = section.title;
        fragment.appendChild(heading);

        matchingItems.forEach((item) => {
          visibleCount++;
          const card = document.createElement('article');
          card.className = 'quiz-item';

          const row = document.createElement('div');
          row.className = 'quiz-question-row';

          const main = document.createElement('div');
          main.className = 'quiz-question-main';

          const numBadge = document.createElement('span');
          numBadge.className = 'quiz-num';
          numBadge.textContent = `#${item.number}`;

          const qText = document.createElement('p');
          qText.className = 'quiz-question-text';
          qText.textContent = item.question;

          main.appendChild(numBadge);
          main.appendChild(qText);

          const answerBox = createAnswerElement(item.answers, studyMode);

          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.className = 'quiz-toggle-ans';
          toggleBtn.textContent = studyMode ? 'Ver respuesta' : 'Ocultar';
          toggleBtn.setAttribute('aria-expanded', String(!studyMode));
          toggleBtn.addEventListener('click', () => {
            const willShow = answerBox.hidden;
            answerBox.hidden = !willShow;
            toggleBtn.textContent = willShow ? 'Ocultar' : 'Ver respuesta';
            toggleBtn.setAttribute('aria-expanded', String(willShow));
          });

          row.appendChild(main);
          row.appendChild(toggleBtn);
          card.appendChild(row);
          card.appendChild(answerBox);
          fragment.appendChild(card);
        });
      });

      if (!visibleCount) {
        const emptyMsg = document.createElement('p');
        emptyMsg.className = 'muted-text';
        emptyMsg.textContent = 'No se encontraron preguntas que coincidan con tu búsqueda.';
        fragment.appendChild(emptyMsg);
      }

      listEl.appendChild(fragment);
      countEl.textContent = `${visibleCount} ${visibleCount === 1 ? 'pregunta' : 'preguntas'} mostradas`;
    };

    searchInput.addEventListener('input', (event) => {
      searchTerm = event.target.value;
      renderQuestions();
    });

    studyToggleBtn.addEventListener('click', () => {
      studyMode = !studyMode;
      studyToggleBtn.setAttribute('aria-pressed', String(studyMode));
      studyToggleBtn.textContent = studyMode
        ? 'Mostrar todas las respuestas'
        : 'Modo Práctica (Ocultar respuestas)';
      renderQuestions();
    });

    renderFilters();
    renderQuestions();
  }

  /**
   * 7. Evita que los enlaces marcados como deshabilitados desplacen la página.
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
   * 8. Actualiza el año del pie de página automáticamente.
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
    initQuizViewer();
    initDisabledLinks();
    initFooterYear();
  });
})();
