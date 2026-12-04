(function () {
  "use strict";

  /* ---------- Scroll reveal ---------- */

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- Depth meter ---------- */

  const depthFill = document.getElementById("depthFill");

  function updateDepth() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    depthFill.style.height = (progress * 100).toFixed(1) + "%";
  }

  window.addEventListener("scroll", updateDepth, { passive: true });
  updateDepth();

  /* ---------- Floating particles (marine snow) ---------- */

  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  const particles = [];
  const PARTICLE_COUNT = 90;

  let width, height;

  function resize() {
    width = canvas.width = window.innerWidth * window.devicePixelRatio;
    height = canvas.height = window.innerHeight * window.devicePixelRatio;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
  }

  function createParticle() {
    return {
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2 + 0.4,
      speed: Math.random() * 0.4 + 0.1,
      drift: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.5 + 0.1,
      phase: Math.random() * Math.PI * 2
    };
  }

  function tick(t) {
    ctx.clearRect(0, 0, width, height);
    const dpr = window.devicePixelRatio;

    for (const p of particles) {
      p.y += p.speed;
      p.x += p.drift + Math.sin(t / 1600 + p.phase) * 0.15;

      if (p.y > window.innerHeight + 5) {
        Object.assign(p, createParticle(), { y: -5 });
      }
      if (p.x < -5) p.x = window.innerWidth + 5;
      if (p.x > window.innerWidth + 5) p.x = -5;

      ctx.beginPath();
      ctx.arc(p.x * dpr, p.y * dpr, p.r * dpr, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(140, 210, 255, " + p.alpha + ")";
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize);
  resize();
  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(createParticle());
  requestAnimationFrame(tick);

  /* ---------- 3D tilt cards ---------- */

  const MAX_TILT = 10;

  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform =
        "rotateY(" + (px * MAX_TILT * 2) + "deg) rotateX(" + (-py * MAX_TILT * 2) + "deg)";
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  });

  /* ---------- Draggable 3D cube ---------- */

  const cube = document.getElementById("cube");
  const scene = cube.parentElement;

  let rotX = -18;
  let rotY = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let velY = 0.15;

  function renderCube() {
    cube.style.transform = "rotateX(" + rotX + "deg) rotateY(" + rotY + "deg)";
  }

  function inertiaLoop() {
    if (!dragging) {
      rotY += velY;
      rotX += (-(18 - 8) - rotX) * 0.02;
      renderCube();
    }
    requestAnimationFrame(inertiaLoop);
  }

  scene.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    cube.classList.add("dragging");
    scene.setPointerCapture(e.pointerId);
  });

  scene.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    rotY += dx * 0.4;
    rotX = Math.max(-80, Math.min(40, rotX - dy * 0.3));
    velY = dx * 0.05;
    lastX = e.clientX;
    lastY = e.clientY;
    renderCube();
  });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    cube.classList.remove("dragging");
    velY = Math.max(-1.2, Math.min(1.2, velY || 0.15));
  }

  scene.addEventListener("pointerup", endDrag);
  scene.addEventListener("pointercancel", endDrag);

  requestAnimationFrame(inertiaLoop);
})();
