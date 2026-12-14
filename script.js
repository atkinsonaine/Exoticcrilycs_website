const find = (id) => document.getElementById(id);

const menuToggle = document.querySelector(".menu-toggle");
const mainNavigation = menuToggle?.closest("nav");
if (menuToggle && mainNavigation) {
  const setMenuOpen = (isOpen) => {
    mainNavigation.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  };

  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  mainNavigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      setMenuOpen(false);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuOpen(false);
  });
}

const motion = find("motion");
if (motion) {
  motion.addEventListener("click", (event) => {
    const paused = document.body.classList.toggle("paused");
    event.currentTarget.textContent = paused ? "Play animations" : "Pause animations";
  });
}

const dialog = find("photo-dialog");
const photoDetail = find("photo-detail");
if (dialog && photoDetail) {
  for (const button of document.querySelectorAll("[data-photo]")) {
    button.addEventListener("click", () => {
      const source = find(button.dataset.photo);
      if (!source) throw new Error(`Photo not found: ${button.dataset.photo}`);

      photoDetail.src = source.currentSrc || source.src;
      photoDetail.alt = source.alt;
      dialog.showModal();
    });
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    photoDetail.removeAttribute("src");
    photoDetail.alt = "";
  });
}

const gallery = find("nail-slides");
const galleryControls = find("gallery-controls");
const galleryPrevious = find("gallery-previous");
const galleryNext = find("gallery-next");
const galleryCount = find("gallery-count");

if (gallery && galleryControls && galleryPrevious && galleryNext && galleryCount) {
  const slides = Array.from(gallery.querySelectorAll("figure"));
  if (slides.length === 0) throw new Error("Nail gallery slideshow has no photos.");

  let currentSlide = 0;
  gallery.classList.add("is-slideshow");

  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== currentSlide;
      slide.setAttribute("role", "group");
      slide.setAttribute("aria-roledescription", "slide");
      slide.setAttribute("aria-label", `Photo ${slideIndex + 1} of ${slides.length}`);
    });

    galleryCount.textContent = `Photo ${currentSlide + 1} of ${slides.length}`;
  }

  galleryControls.hidden = false;
  galleryPrevious.addEventListener("click", () => showSlide(currentSlide - 1));
  galleryNext.addEventListener("click", () => showSlide(currentSlide + 1));
  gallery.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showSlide(currentSlide - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showSlide(currentSlide + 1);
    }
  });

  showSlide(currentSlide);
}

const service = find("service");
if (service) {
  const requestedService = new URLSearchParams(window.location.search).get("service");
  if (requestedService && Array.from(service.options).some((option) => option.value === requestedService)) {
    service.value = requestedService;
  }
}

const preferredDate = find("preferred-date");
if (preferredDate) {
  function setEarliestDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    preferredDate.min = `${year}-${month}-${day}`;
  }

  setEarliestDate();
  preferredDate.addEventListener("focus", setEarliestDate);
}
