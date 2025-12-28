/* ============================================================
   KURSIV — main.js
   Animations, reveal, counters, particles, modals, lightbox, form to WhatsApp
   ============================================================ */

(() => {
  "use strict";

  const qs = (s, el = document) => el.querySelector(s);
  const qsa = (s, el = document) => Array.from(el.querySelectorAll(s));

  // Year
  const y = new Date().getFullYear();
  const year1 = qs("#year");
  const year2 = qs("#year2");
  if (year1) year1.textContent = y;
  if (year2) year2.textContent = y;

  // Scroll progress bar
  const bar = qs("#scrollBar");
  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const p = max > 0 ? (doc.scrollTop / max) * 100 : 0;
    if (bar) bar.style.width = `${p.toFixed(2)}%`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal animations with IntersectionObserver
  const reveals = qsa(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target;

        // stagger support
        const st = Number(el.getAttribute("data-stagger") || "0");
        if (st > 0) {
          el.style.transitionDelay = `${Math.min(st * 90, 450)}ms`;
        }

        el.classList.add("is-in");
        io.unobserve(el);
      }
    },
    { threshold: 0.12 }
  );

  reveals.forEach((el) => io.observe(el));

  // Counters
  const counters = qsa(".counter");
  const animateCounter = (el) => {
    const to = Number(el.getAttribute("data-to") || "0");
    const duration = 900;
    const start = performance.now();
    const from = 0;

    const step = (t) => {
      const k = Math.min((t - start) / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - k, 3);
      const val = Math.round(from + (to - from) * eased);
      el.textContent = String(val);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const counterIO = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        animateCounter(e.target);
        counterIO.unobserve(e.target);
      }
    },
    { threshold: 0.5 }
  );
  counters.forEach((el) => counterIO.observe(el));

  // Magnetic buttons (subtle)
  const magnets = qsa(".magnetic");
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  magnets.forEach((btn) => {
    btn.addEventListener("mousemove", (ev) => {
      const r = btn.getBoundingClientRect();
      const mx = ev.clientX - r.left;
      const my = ev.clientY - r.top;

      // shine coords for CSS
      btn.style.setProperty("--mx", `${(mx / r.width) * 100}%`);
      btn.style.setProperty("--my", `${(my / r.height) * 100}%`);

      // magnetic translate
      const dx = (mx - r.width / 2) * 0.12;
      const dy = (my - r.height / 2) * 0.14;
      btn.style.transform = `translate(${clamp(dx, -10, 10)}px, ${clamp(dy, -10, 10)}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
      btn.style.setProperty("--mx", `50%`);
      btn.style.setProperty("--my", `0%`);
    });
  });

  // Copy WhatsApp link
  const copyBtn = qs("#copyWhatsApp");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = copyBtn.getAttribute("data-copy") || "http://wa.me/7788340233";
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = "Скопировано ✓";
        setTimeout(() => (copyBtn.textContent = "Скопировать WhatsApp ссылку"), 1200);
      } catch {
        // fallback
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        copyBtn.textContent = "Скопировано ✓";
        setTimeout(() => (copyBtn.textContent = "Скопировать WhatsApp ссылку"), 1200);
      }
    });
  }

  // Drawer (mobile)
  const burger = qs("#burger");
  const drawer = qs("#drawer");
  const drawerClose = qs("#drawerClose");
  const drawerBackdrop = qs("#drawerBackdrop");

  const openDrawer = () => {
    if (!drawer || !burger) return;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    burger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  };

  const closeDrawer = () => {
    if (!drawer || !burger) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  if (burger) burger.addEventListener("click", openDrawer);
  if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener("click", closeDrawer);

  qsa(".drawer__link").forEach((a) => a.addEventListener("click", closeDrawer));

  // Modals
  const openModal = (id) => {
    const m = qs(`#${id}`);
    if (!m) return;
    m.classList.add("is-open");
    m.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeModal = (m) => {
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  qsa(".serviceMore").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open");
      if (id) openModal(id);
    });
  });

  qsa(".modal").forEach((m) => {
    qsa(".modalClose", m).forEach((x) => x.addEventListener("click", () => closeModal(m)));
  });

  // Lightbox
  const lightbox = qs("#lightbox");
  const lightboxImg = qs("#lightboxImg");
  const lightboxCaption = qs("#lightboxCaption");
  const lightboxClose = qs("#lightboxClose");
  const lightboxBackdrop = qs("#lightboxBackdrop");

  const openLightboxFrom = (trigger) => {
    if (!lightbox || !lightboxImg) return;

    // Try to find image inside card
    const img = trigger.closest("article,button,.work-card,.gallery__item")?.querySelector("img");
    if (img && img.src) {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || "KURSIV visual";
      if (lightboxCaption) lightboxCaption.textContent = img.alt || "";
    } else {
      // fallback: svg snapshot not possible; show caption only
      lightboxImg.removeAttribute("src");
      lightboxImg.alt = "KURSIV visual";
      if (lightboxCaption) lightboxCaption.textContent = "White label brandbook preview";
    }

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  qsa("[data-lightbox]").forEach((btn) => {
    btn.addEventListener("click", () => openLightboxFrom(btn));
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      // Close modal if open
      const openedModal = qs(".modal.is-open");
      if (openedModal) closeModal(openedModal);
      const openedLB = qs(".lightbox.is-open");
      if (openedLB) closeLightbox();
      closeDrawer();
    }
  });

  // Form -> WhatsApp
  const leadForm = qs("#leadForm");
  if (leadForm) {
    leadForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(leadForm);
      const name = String(fd.get("name") || "").trim();
      const phone = String(fd.get("phone") || "").trim();
      const goal = String(fd.get("goal") || "").trim();
      const msg = String(fd.get("msg") || "").trim();

      if (!name || !phone || !goal) {
        alert("Заполни имя, контакт и цель.");
        return;
      }

      const text =
        `Здравствуйте! Меня зовут ${name}.\n` +
        `Контакт: ${phone}\n` +
        `Интересует: ${goal}\n` +
        (msg ? `Комментарий: ${msg}\n` : "") +
        `\nСсылка на Instagram KURSIV: @kursiv_kz`;

      const url = `https://wa.me/7788340233?text=${encodeURIComponent(text)}`;
      window.open(url, "_blank", "noopener,noreferrer");
      leadForm.reset();
    });
  }

  // Theme toggle
  const themeToggle = qs("#themeToggle");
  const stored = localStorage.getItem("kursiv_theme");
  if (stored === "light") document.body.classList.add("theme-light");
  if (stored === "dark") document.body.classList.remove("theme-light");

  const applyTheme = (mode) => {
    if (mode === "light") {
      document.body.classList.add("theme-light");
      localStorage.setItem("kursiv_theme", "light");
    } else {
      document.body.classList.remove("theme-light");
      localStorage.setItem("kursiv_theme", "dark");
    }
  };

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isLight = document.body.classList.contains("theme-light");
      applyTheme(isLight ? "dark" : "light");
    });
  }

  // ============================================================
  // Particles background (lightweight)
  // ============================================================
  const canvas = qs("#bgParticles");
  const ctx = canvas ? canvas.getContext("2d") : null;
  if (!canvas || !ctx) return;

  let w = 0, h = 0;
  const DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

  const resize = () => {
    w = Math.floor(window.innerWidth);
    h = Math.floor(window.innerHeight);
    canvas.width = Math.floor(w * DPR);
    canvas.height = Math.floor(h * DPR);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };

  window.addEventListener("resize", resize, { passive: true });
  resize();

  const rand = (a, b) => a + Math.random() * (b - a);

  const COUNT = Math.round((w * h) / 42000); // density
  const particles = Array.from({ length: COUNT }, () => ({
    x: rand(0, w),
    y: rand(0, h),
    r: rand(1.0, 2.6),
    vx: rand(-0.18, 0.18),
    vy: rand(-0.14, 0.14),
    o: rand(0.05, 0.18),
  }));

  let mouseX = w / 2;
  let mouseY = h / 2;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  const draw = () => {
    ctx.clearRect(0, 0, w, h);

    const isLight = document.body.classList.contains("theme-light");

    // subtle gradient fog
    const g = ctx.createRadialGradient(mouseX, mouseY, 40, mouseX, mouseY, Math.max(w, h) * 0.75);
    if (!isLight) {
      g.addColorStop(0, "rgba(255,255,255,0.10)");
      g.addColorStop(1, "rgba(255,255,255,0.00)");
    } else {
      g.addColorStop(0, "rgba(0,0,0,0.08)");
      g.addColorStop(1, "rgba(0,0,0,0.00)");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // particles
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20;
      if (p.y > h + 20) p.y = -20;

      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const influence = Math.max(0, 1 - dist / 260);

      const rr = p.r + influence * 1.6;
      const alpha = p.o + influence * 0.10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, rr, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? `rgba(0,0,0,${alpha})` : `rgba(255,255,255,${alpha})`;
      ctx.fill();
    }

    requestAnimationFrame(draw);
  };

  draw();
})();
