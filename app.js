document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const themeBtn = document.getElementById("themeToggle");
  const menuBtn = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const header = document.querySelector(".site-header");

  // 1. Modo día por defecto en todos los dispositivos (activa dark-mode solo si el usuario lo eligió)
  const savedTheme = localStorage.getItem("yedid_theme");
  const isDarkInitial = savedTheme === "dark";
  body.classList.toggle("dark-mode", isDarkInitial);
  body.classList.toggle("light-mode", !isDarkInitial);

  function updateThemeLabel() {
    if (!themeBtn) return;
    const isDark = body.classList.contains("dark-mode");
    themeBtn.textContent = isDark ? "☀️ Claro" : "🌙 Oscuro";
  }

  updateThemeLabel();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const willBeDark = !body.classList.contains("dark-mode");
      body.classList.toggle("dark-mode", willBeDark);
      body.classList.toggle("light-mode", !willBeDark);
      localStorage.setItem("yedid_theme", willBeDark ? "dark" : "light");
      updateThemeLabel();
    });
  }

  // 2. Despliegue del menú en móvil (se mantiene abierto al bajar/hacer scroll)
  if (menuBtn && navMenu) {
    function closeMenu() {
      navMenu.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }

    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = navMenu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Cerrar el menú al tocar un enlace
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        closeMenu();
      });
    });

    // Cerrar el menú si se toca fuera
    document.addEventListener("click", (e) => {
      const clickedInsideHeader = header && header.contains(e.target);
      if (!clickedInsideHeader && e.target !== menuBtn) {
        closeMenu();
      }
    });
  }

  // 3. Grupos de preguntas frecuentes (acordeón exclusivo de 2 niveles + búsqueda)
  const faqGroups = Array.from(document.querySelectorAll("[data-faq-group]"));
  const faqNoResults = document.getElementById("faqNoResults");
  const faqSearchInput = document.getElementById("filterSearch");

  function setFaqItemOpen(item, open) {
    item.classList.toggle("open", open);
    const btn = item.querySelector(".faq-question");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function setFaqGroupOpen(group, open, closeChildren = true) {
    group.classList.toggle("open", open);
    const headerBtn = group.querySelector(".faq-group-header");
    if (headerBtn) headerBtn.setAttribute("aria-expanded", open ? "true" : "false");

    if (!open && closeChildren) {
      group.querySelectorAll("[data-faq-item].open").forEach((item) => {
        setFaqItemOpen(item, false);
      });
    }
  }

  if (faqGroups.length > 0) {
    faqGroups.forEach((group) => {
      const headerBtn = group.querySelector(".faq-group-header");
      const items = Array.from(group.querySelectorAll("[data-faq-item]"));

      if (headerBtn) {
        headerBtn.addEventListener("click", () => {
          const willOpen = !group.classList.contains("open");

          // Al abrir un grupo, cierra los demás grupos y sus preguntas abiertas
          faqGroups.forEach((otherGroup) => {
            if (otherGroup !== group) {
              setFaqGroupOpen(otherGroup, false, true);
            }
          });

          setFaqGroupOpen(group, willOpen, !willOpen);
        });
      }

      items.forEach((item) => {
        const questionBtn = item.querySelector(".faq-question");
        if (!questionBtn) return;

        questionBtn.addEventListener("click", () => {
          const willOpen = !item.classList.contains("open");

          // Dentro del mismo grupo, cierra cualquier otra pregunta abierta
          items.forEach((otherItem) => {
            if (otherItem !== item) {
              setFaqItemOpen(otherItem, false);
            }
          });

          setFaqItemOpen(item, willOpen);
        });
      });
    });

    function filterFaqGroups() {
      const query = faqSearchInput ? faqSearchInput.value.toLowerCase().trim() : "";
      let totalVisibleItems = 0;

      // Si no hay búsqueda, restaura todos los grupos/preguntas cerrados y visibles
      if (!query) {
        faqGroups.forEach((group) => {
          group.style.display = "";
          setFaqGroupOpen(group, false, true);
          group.querySelectorAll("[data-faq-item]").forEach((item) => {
            item.style.display = "";
          });
        });
        if (faqNoResults) faqNoResults.style.display = "none";
        return;
      }

      faqGroups.forEach((group) => {
        const items = Array.from(group.querySelectorAll("[data-faq-item]"));
        let matchingInGroup = 0;

        items.forEach((item) => {
          const text = item.textContent.toLowerCase();
          const matches = text.includes(query);
          item.style.display = matches ? "" : "none";
          setFaqItemOpen(item, matches);
          if (matches) {
            matchingInGroup++;
            totalVisibleItems++;
          }
        });

        group.style.display = matchingInGroup > 0 ? "" : "none";
        setFaqGroupOpen(group, matchingInGroup > 0, false);
      });

      if (faqNoResults) {
        faqNoResults.style.display = totalVisibleItems === 0 ? "" : "none";
      }
    }

    if (faqSearchInput) {
      faqSearchInput.addEventListener("input", filterFaqGroups);
    }
  } else {
    // Acordeón simple de respaldo si en alguna página se usan .faq-item sin grupos
    document.querySelectorAll(".faq-question").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        if (item) item.classList.toggle("open");
      });
    });
  }

  // 4. Buscador y filtro por categoría (estudios.html, libros.html)
  const searchInput = document.getElementById("filterSearch");
  const categorySelect = document.getElementById("filterCategory");
  const filterItems = Array.from(document.querySelectorAll("[data-filter-item]"));

  function applyFilters() {
    if (filterItems.length === 0) return;
    const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const category = categorySelect ? categorySelect.value : "all";

    filterItems.forEach((el) => {
      const text = el.textContent.toLowerCase();
      const itemCat = el.getAttribute("data-category") || "";
      const matchesText = !query || text.includes(query);
      const matchesCat = category === "all" || itemCat === category;
      el.style.display = matchesText && matchesCat ? "" : "none";
    });
  }

  if (searchInput && filterItems.length > 0) searchInput.addEventListener("input", applyFilters);
  if (categorySelect && filterItems.length > 0) categorySelect.addEventListener("change", applyFilters);

  // 5. Reseñas: promedio, organizador por fecha/calificación y paginación
  // CAMBIA ESTE NÚMERO si quieres mostrar más o menos reseñas por página (ej. 12 o 16)
  const REVIEWS_PER_PAGE = 12;

  const reviewsGrid = document.getElementById("reviewsGrid");
  const avgEl = document.getElementById("reviewsAverage");
  const countEl = document.getElementById("reviewsCount");
  const sortSelect = document.getElementById("reviewsSort");
  const paginationEl = document.getElementById("reviewsPagination");

  if (reviewsGrid && avgEl && countEl) {
    // Solo consideramos tarjetas que tengan calificación válida (evita contar tarjetas vacías)
    const allCards = Array.from(reviewsGrid.querySelectorAll(".review-card")).filter((card) => {
      const rating = Number(card.getAttribute("data-rating"));
      return Number.isFinite(rating) && rating >= 1 && rating <= 5;
    });

    // Conservamos el orden original del HTML como desempate
    allCards.forEach((card, index) => {
      card.dataset.originalOrder = String(index);
    });

    // Cálculo del promedio y total de reseñas
    const ratings = allCards.map((card) => Number(card.getAttribute("data-rating")));
    if (ratings.length < 2) {
      avgEl.textContent = "5.0";
      countEl.textContent = ratings.length === 1 ? "Basado en 1 reseña" : "";
    } else {
      const total = ratings.reduce((acc, val) => acc + val, 0);
      avgEl.textContent = (total / ratings.length).toFixed(1);
      countEl.textContent = `Basado en ${ratings.length} reseñas`;
    }

    // Convierte la fecha del <time datetime="YYYY-MM-DD"> en número para ordenar fácil
    function getCardDateValue(card) {
      const timeEl = card.querySelector(".review-date");
      const rawDate = (timeEl && timeEl.getAttribute("datetime")) || timeEl?.textContent?.trim() || "";
      const timestamp = Date.parse(rawDate);
      return Number.isNaN(timestamp) ? 0 : timestamp;
    }

    function getSortedCards(mode) {
      const copy = [...allCards];
      copy.sort((a, b) => {
        const dateA = getCardDateValue(a);
        const dateB = getCardDateValue(b);
        const ratingA = Number(a.getAttribute("data-rating")) || 0;
        const ratingB = Number(b.getAttribute("data-rating")) || 0;
        const origA = Number(a.dataset.originalOrder) || 0;
        const origB = Number(b.dataset.originalOrder) || 0;

        if (mode === "oldest") {
          return dateA - dateB || origB - origA;
        }
        if (mode === "rating-desc") {
          return ratingB - ratingA || dateB - dateA || origB - origA;
        }
        if (mode === "rating-asc") {
          return ratingA - ratingB || dateB - dateA || origB - origA;
        }
        // Por defecto ("newest"): más recientes primero; si empatan en fecha, gana la agregada más abajo en el HTML
        return dateB - dateA || origB - origA;
      });
      return copy;
    }

    let currentPage = 1;

    function renderReviews(page = 1) {
      const mode = sortSelect ? sortSelect.value : "newest";
      const sortedCards = getSortedCards(mode);
      const totalPages = Math.max(1, Math.ceil(sortedCards.length / REVIEWS_PER_PAGE));

      currentPage = Math.min(Math.max(1, page), totalPages);
      const startIndex = (currentPage - 1) * REVIEWS_PER_PAGE;
      const endIndex = startIndex + REVIEWS_PER_PAGE;

      // Reordena en el DOM y muestra solo las reseñas de la página actual
      sortedCards.forEach((card, idx) => {
        reviewsGrid.appendChild(card);
        card.style.display = idx >= startIndex && idx < endIndex ? "" : "none";
      });

      renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
      if (!paginationEl) return;

      // Si hay 12 reseñas o menos (1 sola página), oculta los botones de página
      if (totalPages <= 1) {
        paginationEl.innerHTML = "";
        paginationEl.classList.remove("is-visible");
        return;
      }

      paginationEl.classList.add("is-visible");
      paginationEl.innerHTML = "";

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "page-btn";
      prevBtn.textContent = "Anterior";
      prevBtn.disabled = currentPage === 1;
      prevBtn.addEventListener("click", () => {
        renderReviews(currentPage - 1);
        reviewsGrid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      paginationEl.appendChild(prevBtn);

      for (let i = 1; i <= totalPages; i++) {
        const numBtn = document.createElement("button");
        numBtn.type = "button";
        numBtn.className = `page-btn${i === currentPage ? " active" : ""}`;
        numBtn.textContent = String(i);
        numBtn.setAttribute("aria-label", `Ir a la página ${i}`);
        if (i === currentPage) {
          numBtn.setAttribute("aria-current", "page");
        }
        numBtn.addEventListener("click", () => {
          renderReviews(i);
          reviewsGrid.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        paginationEl.appendChild(numBtn);
      }

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "page-btn";
      nextBtn.textContent = "Siguiente";
      nextBtn.disabled = currentPage === totalPages;
      nextBtn.addEventListener("click", () => {
        renderReviews(currentPage + 1);
        reviewsGrid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      paginationEl.appendChild(nextBtn);
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", () => renderReviews(1));
    }

    renderReviews(1);
  }

  // 6. Paginación de libros (Futuras Lecturas y Libros ya Leídos) cada 10 títulos
  const BOOKS_PER_PAGE = 10;

  function setupBookPagination(gridId, paginationId) {
    const grid = document.getElementById(gridId);
    const paginationEl = document.getElementById(paginationId);
    if (!grid || !paginationEl) return;

    const cards = Array.from(grid.querySelectorAll(".future-book-card"));
    const totalPages = Math.max(1, Math.ceil(cards.length / BOOKS_PER_PAGE));
    let currentPage = 1;

    function renderBooksPage(page = 1) {
      currentPage = Math.min(Math.max(1, page), totalPages);
      const startIndex = (currentPage - 1) * BOOKS_PER_PAGE;
      const endIndex = startIndex + BOOKS_PER_PAGE;

      cards.forEach((card, idx) => {
        card.style.display = idx >= startIndex && idx < endIndex ? "" : "none";
      });

      if (totalPages <= 1) {
        paginationEl.innerHTML = "";
        paginationEl.classList.remove("is-visible");
        return;
      }

      paginationEl.classList.add("is-visible");
      paginationEl.innerHTML = "";

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "page-btn";
      prevBtn.textContent = "Anterior";
      prevBtn.disabled = currentPage === 1;
      prevBtn.addEventListener("click", () => {
        renderBooksPage(currentPage - 1);
        grid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      paginationEl.appendChild(prevBtn);

      for (let i = 1; i <= totalPages; i++) {
        const numBtn = document.createElement("button");
        numBtn.type = "button";
        numBtn.className = `page-btn${i === currentPage ? " active" : ""}`;
        numBtn.textContent = String(i);
        numBtn.setAttribute("aria-label", `Ir a la página ${i}`);
        if (i === currentPage) {
          numBtn.setAttribute("aria-current", "page");
        }
        numBtn.addEventListener("click", () => {
          renderBooksPage(i);
          grid.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        paginationEl.appendChild(numBtn);
      }

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "page-btn";
      nextBtn.textContent = "Siguiente";
      nextBtn.disabled = currentPage === totalPages;
      nextBtn.addEventListener("click", () => {
        renderBooksPage(currentPage + 1);
        grid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      paginationEl.appendChild(nextBtn);
    }

    renderBooksPage(1);
  }

  setupBookPagination("futureBooksGrid", "futureBooksPagination");
  setupBookPagination("readBooksGrid", "readBooksPagination");
});
