// Elim website — small progressive enhancements (site works without JS).
(function () {
  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    const setOpen = (open) => {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "✕" : "☰";
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    // Close the menu after choosing a link, pressing Escape, or tapping outside it
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("open") && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Reveal on scroll
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("in"));
  }

  // Gallery filters
  const filterBtns = document.querySelectorAll(".filters button");
  const figures = Array.from(document.querySelectorAll(".masonry figure"));
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      const f = btn.dataset.filter;
      figures.forEach((fig) => { fig.hidden = !(f === "all" || fig.dataset.cat === f); });
    });
  });

  // Lightbox
  const lb = document.querySelector(".lightbox");
  if (lb && figures.length) {
    const img = lb.querySelector("img");
    const cap = lb.querySelector("p");
    let idx = 0;
    let opener = null;
    const close = () => { lb.classList.remove("open"); document.body.style.overflow = ""; opener?.focus(); };
    const visible = () => figures.filter((f) => !f.hidden);
    const show = (i) => {
      const list = visible();
      idx = (i + list.length) % list.length;
      const f = list[idx];
      const src = f.querySelector("img");
      img.src = src.src; img.alt = src.alt;
      cap.textContent = f.querySelector("figcaption")?.textContent || "";
      if (!lb.classList.contains("open")) {
        opener = f;
        lb.classList.add("open");
        document.body.style.overflow = "hidden";
        lb.querySelector(".lb-close").focus();
      }
    };
    figures.forEach((f) => {
      f.setAttribute("role", "button");
      f.setAttribute("aria-label", "View photo: " + (f.querySelector("figcaption")?.textContent || ""));
      f.addEventListener("click", () => show(visible().indexOf(f)));
      f.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(visible().indexOf(f)); }
      });
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    // Swipe left/right on phones
    let x0 = null;
    lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    lb.querySelector(".lb-prev").addEventListener("click", (e) => { e.stopPropagation(); show(idx - 1); });
    lb.querySelector(".lb-next").addEventListener("click", (e) => { e.stopPropagation(); show(idx + 1); });
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  // Enquiry form -> opens WhatsApp (or email) with the message pre-filled. No server needed.
  const form = document.querySelector("form.enquiry");
  if (form) {
    const params = new URLSearchParams(location.search);
    const pre = params.get("branch");
    if (pre && form.branch) form.branch.value = pre;

    form.noValidate = true; // we show our own, friendlier messages
    const status = form.querySelector(".form-status");
    const setError = (field, msg) => {
      const err = form.querySelector(`[data-err-for="${field.name}"]`);
      field.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg || "";
    };
    const validate = () => {
      let firstBad = null;
      const name = form.elements.name, phone = form.elements.phone;
      const nameMsg = name.value.trim().length < 2 ? "Please enter your name." : "";
      // South African numbers: 0XX XXX XXXX or +27 XX XXX XXXX (spaces and dashes allowed)
      const digits = phone.value.replace(/[\s\-()]/g, "");
      const phoneMsg = /^(\+27|0)\d{9}$/.test(digits) ? "" : "Please enter a valid phone number, e.g. 071 234 5678.";
      setError(name, nameMsg); setError(phone, phoneMsg);
      if (nameMsg) firstBad = name; else if (phoneMsg) firstBad = phone;
      return firstBad;
    };
    ["name", "phone"].forEach((n) => form.elements[n].addEventListener("blur", () => {
      if (form.elements[n].getAttribute("aria-invalid") !== null) validate();
    }));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = validate();
      if (bad) { bad.focus(); return; }
      const d = new FormData(form);
      const branchLabel = {
        ecd: "Elim Daycare & ECD Centre (Ga Moloi)",
        primary: "Elim Private Primary School (Mohlarekoma)",
        unsure: "Not sure yet — please advise",
      }[d.get("branch")] || d.get("branch");
      const msg =
        `Hello Elim! I'd like to enquire about 2027 registration.\n\n` +
        `Branch: ${branchLabel}\n` +
        `Parent / guardian: ${d.get("name")}\n` +
        `Phone: ${d.get("phone")}\n` +
        `Child's age: ${d.get("age") || "-"}\n` +
        (d.get("message") ? `\nMessage: ${d.get("message")}` : "");
      const via = e.submitter?.value || "whatsapp";
      if (via === "email") {
        location.href = `mailto:elimdaycare1973@gmail.com?subject=${encodeURIComponent("2027 Registration enquiry — " + branchLabel)}&body=${encodeURIComponent(msg)}`;
      } else {
        const url = `https://wa.me/27712961179?text=${encodeURIComponent(msg)}`;
        // Note: window.open with "noopener" always returns null, so detach the opener manually.
        // If a popup blocker stops the new tab, open WhatsApp in this tab instead.
        const w = window.open(url, "_blank");
        if (w) w.opener = null; else location.href = url;
      }
      if (status) {
        status.hidden = false;
        status.textContent = via === "email"
          ? "Your email app should now open with your message. Just press Send."
          : "WhatsApp should now open with your message. Just press Send.";
      }
    });
  }
})();
