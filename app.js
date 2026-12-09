document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const themeBtn = document.getElementById("themeToggle");
  const menuBtn = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const header = document.querySelector(".site-header");

  // 1. Modo oscuro por defecto (guarda la elección del usuario)
  const savedTheme = localStorage.getItem("yedid_theme");
  if (savedTheme === "light") {
    body.classList.add("light-mode");
  }

  function updateThemeLabel() {
    if (!themeBtn) return;
    themeBtn.textContent = body.classList.contains("light-mode") ? "🌙 Oscuro" : "☀️ Claro";
  }

  updateThemeLabel();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      body.classList.toggle("light-mode");
      localStorage.setItem("yedid_theme", body.classList.contains("light-mode") ? "light" : "dark");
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

  // 3. Acordeones de preguntas frecuentes (dudas.html)
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (item) item.classList.toggle("open");
    });
  });

  // 4. Buscador y filtro por categoría (estudios.html, libros.html, dudas.html)
  const searchInput = document.getElementById("filterSearch");
  const categorySelect = document.getElementById("filterCategory");

  function applyFilters() {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const category = categorySelect ? categorySelect.value : "all";

    document.querySelectorAll("[data-filter-item]").forEach((el) => {
      const text = el.textContent.toLowerCase();
      const itemCat = el.getAttribute("data-category") || "";
      const matchesText = !query || text.includes(query);
      const matchesCat = category === "all" || itemCat === category;
      el.style.display = matchesText && matchesCat ? "" : "none";
    });
  }

  if (searchInput) searchInput.addEventListener("input", applyFilters);
  if (categorySelect) categorySelect.addEventListener("change", applyFilters);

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
          return dateA - dateB || origA - origB;
        }
        if (mode === "rating-desc") {
          return ratingB - ratingA || dateB - dateA || origA - origB;
        }
        // Por defecto ("newest"): más recientes primero
        return dateB - dateA || origA - origB;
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
});