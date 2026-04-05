(function () {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const prevButton = document.getElementById("prev-button");
  const nextButton = document.getElementById("next-button");
  const progressBar = document.getElementById("progress-bar");
  const slideCounter = document.getElementById("slide-counter");
  const slideTitle = document.getElementById("slide-title");
  const fullscreenToggle = document.getElementById("fullscreen-toggle");

  let currentIndex = 0;

  function buildFrames() {
    slides.forEach((slide) => {
      if (slide.querySelector(".slide-fit")) return;

      const fit = document.createElement("div");
      fit.className = "slide-fit";

      const frame = document.createElement("div");
      frame.className = "slide-frame";

      while (slide.firstChild) {
        frame.appendChild(slide.firstChild);
      }

      fit.appendChild(frame);
      slide.appendChild(fit);
    });
  }

  function fitSlides() {
    slides.forEach((slide) => {
      const frame = slide.querySelector(".slide-frame");
      if (!frame) return;

      frame.style.transform = "scale(1)";

      const availableWidth = slide.clientWidth - 32;
      const availableHeight = slide.clientHeight - 32;
      const contentWidth = frame.scrollWidth;
      const contentHeight = frame.scrollHeight;
      const scale = Math.min(availableWidth / contentWidth, availableHeight / contentHeight, 1);

      frame.style.transform = "scale(" + scale + ")";
    });
  }

  function getIndexFromHash() {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return 0;
    const match = slides.findIndex((slide) => slide.id === hash);
    return match >= 0 ? match : 0;
  }

  function updateUI() {
    slides.forEach((slide, index) => {
      slide.classList.toggle("active", index === currentIndex);
      slide.setAttribute("aria-hidden", index === currentIndex ? "false" : "true");
    });

    const activeSlide = slides[currentIndex];
    const total = slides.length;
    const percent = ((currentIndex + 1) / total) * 100;

    progressBar.style.width = percent + "%";
    slideCounter.textContent = currentIndex + 1 + " / " + total;
    slideTitle.textContent = activeSlide.dataset.title || "Slide";
    prevButton.disabled = currentIndex === 0;
    nextButton.disabled = currentIndex === total - 1;

    if (window.location.hash !== "#" + activeSlide.id) {
      history.replaceState(null, "", "#" + activeSlide.id);
    }

    fitSlides();
  }

  function goTo(index) {
    if (index < 0 || index >= slides.length) return;
    currentIndex = index;
    updateUI();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function next() {
    goTo(currentIndex + 1);
  }

  function previous() {
    goTo(currentIndex - 1);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      return;
    }

    document.exitFullscreen().catch(() => {});
  }

  prevButton.addEventListener("click", previous);
  nextButton.addEventListener("click", next);
  fullscreenToggle.addEventListener("click", toggleFullscreen);

  window.addEventListener("resize", fitSlides);

  document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      next();
    }

    if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      previous();
    }

    if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    }

    if (event.key === "End") {
      event.preventDefault();
      goTo(slides.length - 1);
    }

    if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      toggleFullscreen();
    }
  });

  window.addEventListener("hashchange", () => {
    currentIndex = getIndexFromHash();
    updateUI();
  });

  buildFrames();
  currentIndex = getIndexFromHash();
  updateUI();
})();
