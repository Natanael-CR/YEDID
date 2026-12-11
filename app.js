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

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        closeMenu();
      });
    });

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
    document.querySelectorAll(".faq-question").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        if (item) item.classList.toggle("open");
      });
    });
  }

  // 4. Paginación de libros (Futuras Lecturas y Libros ya Leídos)
  // CAMBIA ESTE NÚMERO si quieres mostrar más o menos libros por página (por defecto 10)
  const BOOKS_PER_PAGE = 10;
  const bookPaginators = [];

  function setupBookGridPagination(gridId, paginationId) {
    const gridEl = document.getElementById(gridId);
    const navEl = document.getElementById(paginationId);
    if (!gridEl) return;

    const cards = Array.from(gridEl.querySelectorAll(".future-book-card"));
    let currentPage = 1;

    function getMatchingCards() {
      return cards.filter((card) => card.dataset.filterHidden !== "true");
    }

    function render(targetPage = currentPage) {
      const matching = getMatchingCards();
      const totalPages = Math.max(1, Math.ceil(matching.length / BOOKS_PER_PAGE));
      currentPage = Math.min(Math.max(1, targetPage), totalPages);

      const start = (currentPage - 1) * BOOKS_PER_PAGE;
      const end = start + BOOKS_PER_PAGE;
      const visibleSet = new Set(matching.slice(start, end));

      cards.forEach((card) => {
        if (card.dataset.filterHidden === "true") {
          card.style.display = "none";
        } else {
          card.style.display = visibleSet.has(card) ? "" : "none";
        }
      });

      if (!navEl) return;

      if (totalPages <= 1) {
        navEl.innerHTML = "";
        navEl.classList.remove("is-visible");
        return;
      }

      navEl.classList.add("is-visible");
      navEl.innerHTML = "";

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "page-btn";
      prevBtn.textContent = "Anterior";
      prevBtn.disabled = currentPage === 1;
      prevBtn.addEventListener("click", () => {
        render(currentPage - 1);
        gridEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      navEl.appendChild(prevBtn);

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
          render(i);
          gridEl.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        navEl.appendChild(numBtn);
      }

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "page-btn";
      nextBtn.textContent = "Siguiente";
      nextBtn.disabled = currentPage === totalPages;
      nextBtn.addEventListener("click", () => {
        render(currentPage + 1);
        gridEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      navEl.appendChild(nextBtn);
    }

    render(1);
    bookPaginators.push(render);
  }

  setupBookGridPagination("futureBooksGrid", "futureBooksPagination");
  setupBookGridPagination("readBooksGrid", "readBooksPagination");

  // 5. Buscador y filtro por categoría (estudios.html, libros.html)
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
      const isMatch = matchesText && matchesCat;

      if (el.classList.contains("future-book-card")) {
        el.dataset.filterHidden = isMatch ? "false" : "true";
      } else {
        el.style.display = isMatch ? "" : "none";
      }
    });

    bookPaginators.forEach((renderFn) => renderFn(1));
  }

  if (searchInput && filterItems.length > 0) searchInput.addEventListener("input", applyFilters);
  if (categorySelect && filterItems.length > 0) categorySelect.addEventListener("change", applyFilters);

  // 6. Reseñas: promedio, organizador por fecha/calificación y paginación
  // CAMBIA ESTE NÚMERO si quieres mostrar más o menos reseñas por página (ej. 12 o 16)
  const REVIEWS_PER_PAGE = 12;

  const reviewsGrid = document.getElementById("reviewsGrid");
  const avgEl = document.getElementById("reviewsAverage");
  const countEl = document.getElementById("reviewsCount");
  const sortSelect = document.getElementById("reviewsSort");
  const paginationEl = document.getElementById("reviewsPagination");

  if (reviewsGrid && avgEl && countEl) {
    const allCards = Array.from(reviewsGrid.querySelectorAll(".review-card")).filter((card) => {
      const rating = Number(card.getAttribute("data-rating"));
      return Number.isFinite(rating) && rating >= 1 && rating <= 5;
    });

    allCards.forEach((card, index) => {
      card.dataset.originalOrder = String(index);
    });

    const ratings = allCards.map((card) => Number(card.getAttribute("data-rating")));
    if (ratings.length < 2) {
      avgEl.textContent = "5.0";
      countEl.textContent = ratings.length === 1 ? "Basado en 1 reseña" : "";
    } else {
      const total = ratings.reduce((acc, val) => acc + val, 0);
      avgEl.textContent = (total / ratings.length).toFixed(1);
      countEl.textContent = `Basado en ${ratings.length} reseñas`;
    }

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

      sortedCards.forEach((card, idx) => {
        reviewsGrid.appendChild(card);
        card.style.display = idx >= startIndex && idx < endIndex ? "" : "none";
      });

      renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
      if (!paginationEl) return;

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