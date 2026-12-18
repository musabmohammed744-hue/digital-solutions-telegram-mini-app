(() => {
  const tg = window.Telegram?.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#091321");
    tg.setBackgroundColor?.("#091321");
  }

  document.getElementById("year").textContent = new Date().getFullYear();

  function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.querySelectorAll(".nav-item").forEach(button => {
      button.classList.toggle("active", button.dataset.scroll === id);
    });
  }

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => scrollToSection(button.dataset.go));
  });
  document.querySelectorAll("[data-scroll]").forEach(button => {
    button.addEventListener("click", () => scrollToSection(button.dataset.scroll));
  });

  const form = document.getElementById("quote-form");
  const message = document.getElementById("form-message");
  let submitting = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;

    if (!tg?.initData) {
      message.textContent = "Please open this page from our Telegram bot to submit a request.";
      message.className = "form-note error";
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    submitting = true;
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Sending…";
    message.textContent = "Submitting your project request…";
    message.className = "form-note";

    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Telegram-Init-Data": tg.initData
        },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not submit your request.");

      form.reset();
      message.textContent = `Request received. Reference: ${result.reference}`;
      message.className = "form-note success";
      if (tg.showPopup) {
        tg.showPopup({ title: "Request received", message: "Thank you. Our team will contact you soon.", buttons: [{ type: "ok" }] });
      }
    } catch (error) {
      message.textContent = error.message || "Something went wrong. Please try again.";
      message.className = "form-note error";
    } finally {
      submitting = false;
      submitButton.disabled = false;
      submitButton.innerHTML = 'Send project request <span>↗</span>';
    }
  });
})();

/* =================================
   DIGITAL SOLUTIONS THEME MANAGER
================================= */

(function () {
  const toggle = document.getElementById("theme-toggle");
  const icon = document.getElementById("theme-icon");
  const label = document.getElementById("theme-label");

  const tg = window.Telegram?.WebApp;

  // Previously selected theme
  let savedTheme = localStorage.getItem("ds-theme");

  // Use saved preference or Telegram theme
  function getInitialTheme() {
    if (savedTheme === "dark" || savedTheme === "light") {
      return savedTheme;
    }

    return tg?.colorScheme === "light" ? "light" : "dark";
  }

  // Apply theme
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    if (theme === "dark") {
      icon.textContent = "☀";
      label.textContent = "Light Mode";
      toggle.setAttribute("aria-label", "Switch to light mode");
    } else {
      icon.textContent = "☾";
      label.textContent = "Dark Mode";
      toggle.setAttribute("aria-label", "Switch to dark mode");
    }

    // Synchronize Telegram interface colors
    if (tg) {
      const background = theme === "dark"
        ? "#0b1424"
        : "#f4f7fc";

      tg.setHeaderColor(background);
      tg.setBackgroundColor(background);
    }
  }

  // Initial theme
  applyTheme(getInitialTheme());

  // Manual theme switching
  toggle.addEventListener("click", function () {
    const currentTheme =
      document.documentElement.getAttribute("data-theme");

    const newTheme =
      currentTheme === "dark" ? "light" : "dark";

    // Save user's preference
    savedTheme = newTheme;
    localStorage.setItem("ds-theme", newTheme);

    applyTheme(newTheme);
  });

  // Follow Telegram theme changes
  if (tg) {
    tg.onEvent("themeChanged", function () {
      // Only follow Telegram automatically
      // when the user has not selected a manual theme.
      if (!localStorage.getItem("ds-theme")) {
        applyTheme(
          tg.colorScheme === "light" ? "light" : "dark"
        );
      }
    });
  }

})();
