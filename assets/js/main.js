// Elim website — small progressive enhancements (site works without JS).
(function () {
  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "✕" : "☰";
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
    const visible = () => figures.filter((f) => !f.hidden);
    const show = (i) => {
      const list = visible();
      idx = (i + list.length) % list.length;
      const f = list[idx];
      const src = f.querySelector("img");
      img.src = src.src; img.alt = src.alt;
      cap.textContent = f.querySelector("figcaption")?.textContent || "";
      lb.classList.add("open");
    };
    figures.forEach((f) => f.addEventListener("click", () => show(visible().indexOf(f))));
    lb.querySelector(".lb-close").addEventListener("click", () => lb.classList.remove("open"));
    lb.querySelector(".lb-prev").addEventListener("click", (e) => { e.stopPropagation(); show(idx - 1); });
    lb.querySelector(".lb-next").addEventListener("click", (e) => { e.stopPropagation(); show(idx + 1); });
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.classList.remove("open"); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") lb.classList.remove("open");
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

    form.addEventListener("submit", (e) => {
      e.preventDefault();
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
        window.open(`https://wa.me/27712961179?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
      }
    });
  }
})();
