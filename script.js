/* =========================
   DJ MVAZI — SCRIPT.JS
========================= */

document.addEventListener("DOMContentLoaded", () => {

  /* =========================
     LOADER
  ========================= */
  const loader = document.getElementById("loader");

  window.addEventListener("load", () => {
    setTimeout(() => {
      loader.style.transition = "opacity 0.8s ease, visibility 0.8s ease";
      loader.style.opacity    = "0";
      loader.style.visibility = "hidden";
      setTimeout(() => (loader.style.display = "none"), 800);
    }, 2000);
  });

  /* =========================
     SINGLE SCROLL HANDLER
     (combines navbar + active nav + parallax)
  ========================= */
  const navbar    = document.querySelector(".navbar");
  const heroImage = document.querySelector(".hero-image");
  const sections  = document.querySelectorAll("section[id]");
  const navLinks  = document.querySelectorAll(".nav-links a");

  function onScroll() {
    const scrollY = window.scrollY;

    /* Navbar shrink */
    if (scrollY > 80) {
      navbar.style.background  = "rgba(0,0,0,0.88)";
      navbar.style.padding     = "18px 8%";
      navbar.style.boxShadow   = "0 8px 28px rgba(0,0,0,0.35)";
    } else {
      navbar.style.background  = "rgba(0,0,0,0.35)";
      navbar.style.padding     = "25px 8%";
      navbar.style.boxShadow   = "none";
    }

    /* Parallax */
    if (heroImage) {
      heroImage.style.transform = `translateY(${scrollY * 0.22}px)`;
    }

    /* Active nav link */
    let current = "";
    sections.forEach(section => {
      if (scrollY >= section.offsetTop - 160) {
        current = section.getAttribute("id");
      }
    });
    navLinks.forEach(link => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${current}`
      );
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* =========================
     SCROLL REVEAL
  ========================= */
  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  /* =========================
     TESTIMONIAL SLIDER WITH DOTS
  ========================= */
  const testimonials = document.querySelectorAll(".testimonial");
  const dotsWrap     = document.querySelector(".testimonial-dots");
  let currentT = 0;
  let tTimer;

  if (testimonials.length > 0 && dotsWrap) {
    testimonials.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.setAttribute("aria-label", `Go to testimonial ${i + 1}`);
      if (i === 0) dot.classList.add("active");
      dot.addEventListener("click", () => goToTestimonial(i));
      dotsWrap.appendChild(dot);
    });

    const dots = dotsWrap.querySelectorAll("button");

    function goToTestimonial(index) {
      testimonials[currentT].classList.remove("active");
      dots[currentT].classList.remove("active");
      currentT = index;
      testimonials[currentT].classList.add("active");
      dots[currentT].classList.add("active");
      resetTTimer();
    }

    function resetTTimer() {
      clearInterval(tTimer);
      tTimer = setInterval(() => {
        goToTestimonial((currentT + 1) % testimonials.length);
      }, 5000);
    }

    resetTTimer();
  }

  /* =========================
     BUTTON RIPPLE
  ========================= */
  document.querySelectorAll(".btn-primary, .btn-secondary").forEach(btn => {
    btn.addEventListener("click", function (e) {
      const ripple = document.createElement("span");
      const rect   = this.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height);

      ripple.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${e.clientX - rect.left - size / 2}px;
        top: ${e.clientY - rect.top - size / 2}px;
      `;
      ripple.classList.add("ripple");
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  /* =========================
     IMAGE LAZY FADE
  ========================= */
  const imageObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("loaded");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll("img").forEach(img => imageObserver.observe(img));

  /* =========================
     BOOKING FORM
  ========================= */
  const bookingForm = document.getElementById("bookingForm");
  const submitBtn   = document.getElementById("submitBtn");
  const feedback    = document.getElementById("formFeedback");

  if (bookingForm) {
    bookingForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name  = bookingForm.full_name.value.trim();
      const email = bookingForm.email.value.trim();

      if (!name || !email) {
        showFeedback("error", "Please fill in your name and email before submitting.");
        return;
      }

      submitBtn.disabled    = true;
      submitBtn.textContent = "Sending…";
      feedback.style.display = "none";

      const payload = {
        full_name:  name,
        email:      email,
        event_type: bookingForm.event_type.value.trim(),
        event_date: bookingForm.event_date.value,
        message:    bookingForm.message.value.trim(),
      };

      try { 
        /* Replace the action URL below with your n8n webhook or Formspree endpoint */
        await fetch("https://emmayan.app.n8n.cloud/webhook/9686b585-2d4d-49c5-b586-7b8b63489e68", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify(payload),
        });

        showFeedback("success", "✓ Inquiry received — expect a reply within 24 hours.");
        bookingForm.reset();
      } catch {
        showFeedback("error", "Something went wrong. Please reach out directly via WhatsApp.");
      } finally {
        submitBtn.disabled    = false;
        submitBtn.textContent = "Send Inquiry";
      }
    });
  }

  function showFeedback(type, message) {
    feedback.className     = `form-feedback ${type}`;
    feedback.textContent   = message;
    feedback.style.display = "block";
    feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

});