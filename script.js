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

const menu = {
  milky: { name: "Milky Gel Mani", minutes: 60, price: 45 },
  gel: { name: "Glossy Gel Mani", minutes: 60, price: 45 },
  zebra: { name: "Zebra Chrome Set", minutes: 90, price: 75 },
  acrylic: { name: "Custom Acrylic Full Set", minutes: 120, price: 95 },
  extensions: { name: "Custom Gel Extensions", minutes: 120, price: 95 }
};

const service = find("service");
if (service) {
  const days = find("days");
  const slots = find("slots");
  const form = find("form");
  const nameField = find("name");
  const requiredIds = [
    "days", "slots", "form", "name", "confirmed", "details", "receipt",
    "month", "previous", "next", "summary", "error", "date-label",
    "confirmation-title", "again"
  ];

  for (const id of requiredIds) {
    if (!find(id)) throw new Error(`Booking page is missing required element: ${id}`);
  }

  const firstMonth = new Date();
  firstMonth.setHours(0, 0, 0, 0);
  firstMonth.setDate(1);

  let month = new Date(firstMonth);
  let selectedDate = null;
  let selectedTime = null;
  const appointments = [];
  const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric"
  });
  const clock = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit"
  });

  const requestedService = new URLSearchParams(window.location.search).get("service");
  if (Object.hasOwn(menu, requestedService)) service.value = requestedService;

  function dateAt(date, minutes) {
    const result = new Date(date);
    result.setHours(0, minutes, 0, 0);
    return result;
  }

  function currentService() {
    const item = menu[service.value];
    if (!item) throw new Error(`Unknown service: ${service.value}`);
    return item;
  }

  function openTimes(date) {
    if (!date || ![2, 3, 4, 5, 6].includes(date.getDay())) {
      return [];
    }

    const duration = currentService().minutes;
    const now = new Date();
    const startTimes = [600, 690, 780, 870, 960, 1020];

    return startTimes.filter((start) => {
      const end = start + duration;
      const overlaps = appointments.some((appointment) =>
        appointment.day === +date &&
        start < appointment.end &&
        end > appointment.start
      );

      return end <= 1080 && dateAt(date, start) > now && !overlaps;
    });
  }

  function showDetails() {
    find("confirmed").hidden = true;
    find("details").hidden = false;
    find("receipt").textContent = "";
  }

  function renderDays() {
    find("month").textContent = monthLabel.format(month);
    find("previous").disabled = month <= firstMonth;
    days.replaceChildren();

    for (let gap = 0; gap < month.getDay(); gap++) {
      days.append(document.createElement("span"));
    }

    const year = month.getFullYear();
    const index = month.getMonth();
    const count = new Date(year, index + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let day = 1; day <= count; day++) {
      const date = new Date(year, index, day);
      const button = document.createElement("button");

      button.type = "button";
      button.className = "day";
      button.textContent = day;
      button.disabled = !openTimes(date).length;
      button.setAttribute("aria-label", fullDate.format(date));
      button.setAttribute(
        "aria-pressed",
        selectedDate !== null && +date === +selectedDate
      );

      if (+date === +today) {
        button.setAttribute("aria-current", "date");
      }

      button.addEventListener("click", () => {
        showDetails();
        selectedDate = date;
        selectedTime = null;
        days.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-pressed", "true");
        renderTimes();
      });

      days.append(button);
    }
  }

  function renderTimes() {
    const times = openTimes(selectedDate);
    find("error").hidden = true;
    slots.replaceChildren();

    find("date-label").textContent = selectedDate
      ? fullDate.format(selectedDate) + (times.length ? "" : " · No times available")
      : "Select an open date to see times.";

    for (const time of times) {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "slot";
      button.textContent = clock.format(dateAt(selectedDate, time));
      button.setAttribute("aria-pressed", time === selectedTime);

      button.addEventListener("click", () => {
        selectedTime = time;
        slots.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-pressed", "true");
        find("error").hidden = true;
        renderSummary();
      });

      slots.append(button);
    }

    renderSummary();
  }

  function renderSummary() {
    const item = currentService();
    const parts = [item.name, `$${item.price}`, `${item.minutes} min`];

    if (selectedDate) {
      parts.push(fullDate.format(selectedDate));
    }

    if (selectedTime !== null) {
      parts.push(clock.format(dateAt(selectedDate, selectedTime)));
    }

    find("summary").textContent = parts.join(" · ");
  }

  function changeService() {
    showDetails();
    selectedTime = null;

    if (!openTimes(selectedDate).length) {
      selectedDate = null;
    }

    renderDays();
    renderTimes();
  }

  function changeMonth(offset) {
    month = new Date(month.getFullYear(), month.getMonth() + offset, 1);
    selectedDate = null;
    selectedTime = null;
    renderDays();
    renderTimes();
  }

  find("previous").addEventListener("click", () => {
    if (month <= firstMonth) return;

    changeMonth(-1);
    if (find("previous").disabled) find("next").focus();
  });

  find("next").addEventListener("click", () => {
    changeMonth(1);
  });

  service.addEventListener("change", changeService);

  for (const button of document.querySelectorAll("[data-service]")) {
    button.addEventListener("click", () => {
      if (!Object.hasOwn(menu, button.dataset.service)) {
        throw new Error(`Unknown service: ${button.dataset.service}`);
      }

      service.value = button.dataset.service;
      changeService();
      find("booking").scrollIntoView();
      service.focus({ preventScroll: true });
    });
  }

  nameField.addEventListener("input", () => {
    nameField.setCustomValidity("");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nameField.value.trim();

    if (!name) {
      nameField.setCustomValidity("Enter your name.");
      nameField.reportValidity();
      return;
    }

    if (!openTimes(selectedDate).includes(selectedTime)) {
      selectedTime = null;
      renderDays();
      renderTimes();
      find("error").textContent = "Choose an open date and time to continue.";
      find("error").hidden = false;
      const nextChoice = slots.querySelector("button") || days.querySelector("button:not(:disabled)");
      nextChoice?.focus();
      return;
    }

    const item = currentService();
    appointments.push({
      day: +selectedDate,
      start: selectedTime,
      end: selectedTime + item.minutes
    });

    const date = fullDate.format(selectedDate);
    const time = clock.format(dateAt(selectedDate, selectedTime));
    find("receipt").textContent = `${name}, your ${item.name} is set for ${date} at ${time}.`;

    form.reset();
    selectedDate = null;
    selectedTime = null;
    renderDays();
    renderTimes();
    find("details").hidden = true;
    find("confirmed").hidden = false;
    find("confirmation-title").focus();
  });

  find("again").addEventListener("click", () => {
    showDetails();
    service.focus();
  });

  renderDays();
  renderTimes();
}
