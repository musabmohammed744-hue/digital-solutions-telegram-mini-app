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
  document.querySelectorAll("[data-scroll]").forEach(bnpm -vutton => {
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
