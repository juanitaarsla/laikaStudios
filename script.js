// Inicializar AOS cuando la página terminó de cargar
window.addEventListener("load", function () {
  if (window.AOS) {
    AOS.init({
      once: false,      // permite repetir la animacion al reentrar en la seccion
      duration: 800,    // duración estándar
      easing: "ease-out"
    });

    // Pequeño refresco extra por si Flourish / imágenes cambian alturas
    setTimeout(() => {
      AOS.refresh();
    }, 500);

    // Mantiene animaciones activas si cambian tamaños al redimensionar
    window.addEventListener("resize", () => AOS.refresh());
  }
});


// 1) Audio por personaje (secciones 2 y 3)
// Usa data-audio en cada .character-card
(function () {
  const cards = document.querySelectorAll(".character-card");
  let currentAudio = null;

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const src = card.getAttribute("data-audio");
      if (!src) return;

      // Detener audio anterior
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }

      // Reproducir nuevo
      currentAudio = new Audio(src);
      currentAudio.play().catch(() => {
        // Silencio errores si el navegador bloquea la reproducción automática
      });
    });
  });
})();

// 2) Cambiar video local según botón
(function () {
  const video = document.getElementById("trailerVideo");
  const source = video ? video.querySelector("source") : null;
  const buttons = document.querySelectorAll(".trailer-btn");

  if (!video || !source || !buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const videoUrl = btn.getAttribute("data-video");
      if (!videoUrl) return;

      // Actualizar estado visual de los botones
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      // Cambiar el archivo de video
      video.pause();
      source.src = videoUrl;
      video.load();
      video.play().catch(() => {
        // Si el navegador bloquea autoplay, al menos se carga el frame inicial
      });
    });
  });
})();

// 3) Sección 24 frames (scroll)
(function () {
  const framesSection = document.getElementById("frames");
  const frameImage = document.getElementById("frameImage");
  const frameCounter = document.getElementById("frameCounter");

  if (!framesSection || !frameImage) return;

  const totalFrames = 24;

  function updateFrame() {
    const rect = framesSection.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const sectionHeight = rect.height;

    // Rango de scroll "útil" dentro de la sección:
    // desde que el top toca el top del viewport hasta que el bottom toca el bottom.
    let scrollRange = sectionHeight - viewportHeight;

    // Si la sección es igual o más chica que el viewport, evitamos valores raros
    if (scrollRange < 1) scrollRange = 1;

    // Cuánto se ha desplazado el top de la sección por encima del top del viewport
    let scrollWithin = -rect.top; // rect.top pasa de 0 a (viewportHeight - sectionHeight)

    // Clamp para que solo cuente mientras la sección está "entre" top y bottom
    scrollWithin = Math.min(Math.max(scrollWithin, 0), scrollRange);

    const progress = scrollWithin / scrollRange; // 0..1 sólo cuando la sección está bien encajada

    const index = Math.floor(progress * (totalFrames - 1)); // 0..23
    const frameNumber = String(index + 1).padStart(2, "0");

    frameImage.src = `imagenes/frames/frame-${frameNumber}.png`;

    if (frameCounter) {
      frameCounter.textContent = `Frame ${index + 1} / ${totalFrames}`;
    }
  }

  window.addEventListener("scroll", updateFrame);
  window.addEventListener("resize", updateFrame);
  updateFrame();
})();

// Filtro de premios (Annie, BAFTA, Golden, VES, Academy)
(function () {
  const filterButtons = document.querySelectorAll(".awards-filter-btn");
  const awardRows = document.querySelectorAll(".award-row");

  if (!filterButtons.length || !awardRows.length) return;

  function aplicarFiltro(categoria) {
    awardRows.forEach((row) => {
      const rowCat = row.getAttribute("data-category");
      if (rowCat === categoria) {
        row.classList.add("active");
      } else {
        row.classList.remove("active");
      }
    });
  }

  // Click en los botones
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const categoria = btn.getAttribute("data-filter");
      if (!categoria) return;

      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      aplicarFiltro(categoria);
    });
  });

  // Estado inicial: mostrar Annie (botón con .active)
  const botonInicial = document.querySelector(".awards-filter-btn.active");
  const categoriaInicial = botonInicial
    ? botonInicial.getAttribute("data-filter")
    : "annie";

  aplicarFiltro(categoriaInicial);
})();

// Música de fondo: se inicia en la primera interacción y NO hace loop
(function () {
  const bgAudio = document.getElementById("bg-audio");
  const toggleBtn = document.getElementById("bg-audio-toggle");
  if (!bgAudio) return;

  bgAudio.volume = 0.35;
  bgAudio.loop = false;

  let started = false;

  function startMusic() {
    if (started) return;
    bgAudio.play().then(() => {
      started = true;
      if (toggleBtn) toggleBtn.classList.add("playing");
    }).catch(() => {
      // si el navegador bloquea autoplay, no pasa nada
    });

    window.removeEventListener("scroll", startMusic);
    window.removeEventListener("click", startMusic);
    window.removeEventListener("keydown", startMusic);
    window.removeEventListener("touchstart", startMusic);
  }

  // primera interacción en la página → arranca
  window.addEventListener("scroll", startMusic);
  window.addEventListener("click", startMusic);
  window.addEventListener("keydown", startMusic);
  window.addEventListener("touchstart", startMusic);

  // botón ♪ para pausar / reanudar
  if (toggleBtn) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (bgAudio.paused) {
        bgAudio.play().then(() => {
          started = true;
          toggleBtn.classList.add("playing");
        });
      } else {
        bgAudio.pause();
        toggleBtn.classList.remove("playing");
      }
    });
  }
})();

