(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  // ---- Team ----
  const team = [
    { name: "Dahmani Mohamed", role: "creater" },
    { name: "Boukhchem Achref Yasser", role: "Apex Founders" },
    { name: "Abd Ellah Elhadj Rafik", role: "Apex Founders" },
    { name: "Alladin Fenchoche", role: "cartographie encadreur" },
    { name: "Benmezzal Alaarbi Abderrahman", role: "informatique encadreur" },
    { name: "Abbaci Djihan", role: "Apex Founders" },
    { name: "Incubateur EPAU", role: "Apex Founders" },
    { name: "Merrad Djamel", role: "Apex Founders" },
  ];
  const palettes = [
    ["#5b82ff", "#1d4ef5"], ["#8f7bff", "#5a45f0"], ["#4cc9ff", "#1d8cf5"],
    ["#6a8dff", "#3047d8"], ["#a48bff", "#6d4cff"], ["#5ad1ff", "#2a7bf2"],
    ["#ff9fd8", "#c86cff"], ["#7aa2ff", "#1d4ef5"], ["#66b2ff", "#3a5cff"],
  ];
  const grid = document.getElementById("teamGrid");
  team.forEach(({ name, role }, i) => {
    const parts = name.split(/\s+/);
    const initials = (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
    const [c1, c2] = palettes[i % palettes.length];
    const el = document.createElement("article");
    el.className = "member glass tilt reveal";
    el.dataset.tilt = "";
    el.style.setProperty("--d", `${(i % 3) * 0.08}s`);
    el.innerHTML = `
      <span class="shine" aria-hidden="true"></span>
      <div class="avatar" style="background:linear-gradient(135deg,${c1},${c2})">${initials}</div>
      <h3></h3>
      <span class="role"></span>`;
    el.querySelector("h3").textContent = name;
    el.querySelector(".role").textContent = role;
    grid.appendChild(el);
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  // ---- Reveal on scroll ----
  const reveals = document.querySelectorAll(".reveal");
  document.querySelectorAll(".hero .reveal").forEach((el, i) => el.style.setProperty("--d", `${0.1 + i * 0.12}s`));
  document.querySelectorAll(".cards .reveal, .steps .reveal").forEach((el, i) => el.style.setProperty("--d", `${(i % 4) * 0.1}s`));
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => io.observe(el));
  }

  // ---- Specular highlight + 3D tilt ----
  if (fine && !reduce) {
    document.querySelectorAll("[data-tilt], .download, .final-card").forEach((el) => {
      const tilt = el.hasAttribute("data-tilt");
      el.addEventListener("pointermove", (ev) => {
        const r = el.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width;
        const y = (ev.clientY - r.top) / r.height;
        el.style.setProperty("--mx", `${x * 100}%`);
        el.style.setProperty("--my", `${y * 100}%`);
        if (tilt && el.classList.contains("in")) {
          el.style.transition = "transform .15s ease-out";
          el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg) scale(1.02)`;
        }
      });
      el.addEventListener("pointerleave", () => {
        if (!tilt) return;
        el.style.transition = "transform .7s cubic-bezier(.22,1,.36,1)";
        el.style.transform = "";
      });
    });

    // Cursor glow
    const glow = document.querySelector(".cursor-glow");
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; glow.style.opacity = 1; });
    const loop = () => {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.transform = `translate(${gx - 260}px, ${gy - 260}px)`;
      requestAnimationFrame(loop);
    };
    glow.style.left = glow.style.top = "0";
    loop();

    // Magnetic buttons
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${dx * 0.18}px, ${dy * 0.25}px) scale(1.04)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });

    // Parallax blobs
    const blobs = document.querySelector(".blobs");
    addEventListener("pointermove", (e) => {
      const x = (e.clientX / innerWidth - 0.5) * 30;
      const y = (e.clientY / innerHeight - 0.5) * 30;
      blobs.style.translate = `${x}px ${y}px`;
    });
  }

  // ---- Download feedback ----
  const toast = document.getElementById("toast");
  let t;
  document.querySelectorAll(".btn-download").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      // ripple
      const r = btn.getBoundingClientRect();
      const ripple = document.createElement("span");
      const size = Math.max(r.width, r.height) * 2;
      Object.assign(ripple.style, {
        position: "absolute", zIndex: 1, borderRadius: "50%", pointerEvents: "none",
        width: `${size}px`, height: `${size}px`,
        left: `${e.clientX - r.left - size / 2}px`, top: `${e.clientY - r.top - size / 2}px`,
        background: "radial-gradient(circle, rgba(255,255,255,.55), rgba(255,255,255,0) 60%)",
        transform: "scale(0)", transition: "transform .7s cubic-bezier(.22,1,.36,1), opacity .9s",
      });
      btn.appendChild(ripple);
      requestAnimationFrame(() => { ripple.style.transform = "scale(1)"; ripple.style.opacity = "0"; });
      setTimeout(() => ripple.remove(), 900);

      toast.classList.add("show");
      clearTimeout(t);
      t = setTimeout(() => toast.classList.remove("show"), 3800);
    });
  });
})();
