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

  // 5. Cálculo automático de promedio de reseñas (5.0 por defecto hasta tener 2 o más)
  const reviewCards = Array.from(document.querySelectorAll(".review-card[data-rating]"));
  const avgEl = document.getElementById("reviewsAverage");
  const countEl = document.getElementById("reviewsCount");

  if (avgEl && countEl) {
    const ratings = reviewCards
      .map((card) => Number(card.getAttribute("data-rating")))
      .filter((num) => Number.isFinite(num) && num >= 1 && num <= 5);

    if (ratings.length < 2) {
      avgEl.textContent = "5.0";
      countEl.textContent = ratings.length === 1 ? "Basado en 1 reseña" : "";
    } else {
      const total = ratings.reduce((acc, val) => acc + val, 0);
      avgEl.textContent = (total / ratings.length).toFixed(1);
      countEl.textContent = `Basado en ${ratings.length} reseñas`;
    }
  }
});