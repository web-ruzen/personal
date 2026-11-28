/*
  PARTICLE TYPOGRAPHY — V3

  So'zlarni o'zgartirish:
  const TEXTS = ["OZODBEK", "KOMILOV", "YANGI SO'Z"];

  Ekranga bosilganda zarrachalar tarqalib, navbatdagi so'zga yig'iladi.
*/
const TEXTS = ["Shoxruza", "mayda" , "narsalarni" , "deb" , "urushishimiz" , "to'g'ri" , "emas" , 'pastga' , 'tush'];

let currentTextIndex = 0;

const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d", {
  alpha: false,
  desynchronized: true
});

const CONFIG = {
  particleGap: 6,       // 5 = zichroq; 7-8 = tezroq
  particleRadius: 1.35,
  starCount: 280,
  mouseRadius: 110,
  mouseStrength: 0.8,
  drift: 0.11,
  textWidthRatio: 0.82,
  textHeightRatio: 0.34,
  spring: 0.019,
  friction: 0.855
};

let width = 0;
let height = 0;
let dpr = 1;
let particles = [];
let stars = [];
let frameId = 0;
let previousFrameTime = 0;
let resizeTimer = 0;

const pointer = {
  x: -1000,
  y: -1000,
  active: false
};

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  width = rect.width;
  height = rect.height;

  // DPR cheklovi yuqori aniqlikdagi ekranlarda ishlashni yengillashtiradi.
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createStars();
  updateTextTargets(TEXTS[currentTextIndex], false);
}

function createStars() {
  stars = Array.from({ length: CONFIG.starCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.15 + 0.3,
    opacity: Math.random() * 0.28 + 0.06,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.0017 + 0.00035
  }));
}

function buildTextPoints(text) {
  const offscreen = document.createElement("canvas");
  const offCtx = offscreen.getContext("2d", { willReadFrequently: true });

  offscreen.width = Math.ceil(width);
  offscreen.height = Math.ceil(height);

  const maxWidth = width * (width < 650 ? 0.9 : CONFIG.textWidthRatio);
  let minSize = 18;
  let maxSize = Math.min(height * CONFIG.textHeightRatio, 250);
  let fontSize = maxSize;

  offCtx.textAlign = "center";
  offCtx.textBaseline = "middle";

  // Binary search — har qanday uzunlikdagi so'zni ekranga sig'dirish.
  while (minSize <= maxSize) {
    const candidate = Math.floor((minSize + maxSize) / 2);
    offCtx.font = `500 ${candidate}px "Playfair Display", Georgia, serif`;

    if (offCtx.measureText(text).width <= maxWidth) {
      fontSize = candidate;
      minSize = candidate + 1;
    } else {
      maxSize = candidate - 1;
    }
  }

  offCtx.clearRect(0, 0, offscreen.width, offscreen.height);
  offCtx.fillStyle = "#fff";
  offCtx.font = `500 ${fontSize}px "Playfair Display", Georgia, serif`;
  offCtx.fillText(text, width / 2, height * 0.49);

  const pixels = offCtx.getImageData(
    0, 0, offscreen.width, offscreen.height
  ).data;

  const gap = width < 600 ? 5 : CONFIG.particleGap;
  const points = [];

  for (let y = 0; y < offscreen.height; y += gap) {
    for (let x = 0; x < offscreen.width; x += gap) {
      const alpha = pixels[(y * offscreen.width + x) * 4 + 3];
      if (alpha > 105) points.push({ x, y });
    }
  }

  return points;
}

function updateTextTargets(text, scatter = true) {
  const points = buildTextPoints(text);
  if (!points.length) return;

  const oldCount = particles.length;
  const targetCount = points.length;

  // Yangi so'z ko'proq nuqtaga ega bo'lsa, yetishmayotgan zarrachalarni yaratamiz.
  for (let i = oldCount; i < targetCount; i++) {
    particles.push({
      x: width / 2 + (Math.random() - 0.5) * 80,
      y: height / 2 + (Math.random() - 0.5) * 80,
      vx: 0,
      vy: 0,
      tx: 0,
      ty: 0,
      size: Math.random() * 0.45 + CONFIG.particleRadius * 0.75,
      gold: Math.random() < 0.13,
      phase: Math.random() * Math.PI * 2,
      active: true
    });
  }

  // Nuqtalarni yangi harf shakliga qayta taqsimlaymiz.
  for (let i = 0; i < particles.length; i++) {
    const particle = particles[i];

    if (i < targetCount) {
      const target = points[i];
      particle.active = true;
      particle.tx = target.x;
      particle.ty = target.y;

      if (scatter && i < oldCount) {
        const centerX = width / 2;
        const centerY = height * 0.49;
        let dx = particle.x - centerX;
        let dy = particle.y - centerY;
        const length = Math.hypot(dx, dy) || 1;
        const impulse = 2.8 + Math.random() * 4.5;

        particle.vx += (dx / length) * impulse + (Math.random() - 0.5) * 2.2;
        particle.vy += (dy / length) * impulse + (Math.random() - 0.5) * 2.2;
      }
    } else {
      particle.active = false;
    }
  }
}

function changeWord() {
  if (TEXTS.length <= 1) return;

  currentTextIndex = (currentTextIndex + 1) % TEXTS.length;
  updateTextTargets(TEXTS[currentTextIndex], true);
}

function drawBackground(time) {
  ctx.fillStyle = "#070912";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#c09d68";
  for (const star of stars) {
    const opacity = Math.max(
      0.025,
      star.opacity + Math.sin(time * star.speed + star.phase) * 0.045
    );
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawParticles(time, deltaTime) {
  const step = Math.min(deltaTime / 16.67, 2);
  const lightDots = new Path2D();
  const goldDots = new Path2D();

  for (const particle of particles) {
    if (!particle.active) continue;

    const dx = particle.tx - particle.x;
    const dy = particle.ty - particle.y;

    particle.vx += dx * CONFIG.spring * step;
    particle.vy += dy * CONFIG.spring * step;

    if (pointer.active) {
      const mx = particle.x - pointer.x;
      const my = particle.y - pointer.y;
      const distanceSquared = mx * mx + my * my;
      const radiusSquared = CONFIG.mouseRadius * CONFIG.mouseRadius;

      if (distanceSquared < radiusSquared && distanceSquared > 1) {
        const distance = Math.sqrt(distanceSquared);
        const force = (1 - distance / CONFIG.mouseRadius) *
          CONFIG.mouseStrength * step;

        particle.vx += (mx / distance) * force;
        particle.vy += (my / distance) * force;
      }
    }

    const friction = Math.pow(CONFIG.friction, step);
    particle.vx *= friction;
    particle.vy *= friction;

    particle.x += particle.vx * step +
      Math.sin(time * 0.00032 + particle.phase) * CONFIG.drift;
    particle.y += particle.vy * step +
      Math.cos(time * 0.00029 + particle.phase) * CONFIG.drift;

    const path = particle.gold ? goldDots : lightDots;
    path.moveTo(particle.x + particle.size, particle.y);
    path.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
  }

  // Path2D bilan nuqtalar guruh bo'lib chiziladi — tezroq render.
  ctx.fillStyle = "rgba(238, 232, 218, 0.94)";
  ctx.fill(lightDots);
  ctx.fillStyle = "rgba(255, 199, 105, 0.98)";
  ctx.fill(goldDots);
}

function animate(time = 0) {
  const deltaTime = previousFrameTime
    ? Math.min(time - previousFrameTime, 40)
    : 16.67;

  previousFrameTime = time;

  drawBackground(time);
  drawParticles(time, deltaTime);
  frameId = requestAnimationFrame(animate);
}

function onPointerMove(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = event.clientX - rect.left;
  pointer.y = event.clientY - rect.top;
  pointer.active = true;
}

canvas.addEventListener("pointermove", onPointerMove, { passive: true });
canvas.addEventListener("pointerleave", () => {
  pointer.active = false;
});
canvas.addEventListener("click", changeWord);

window.addEventListener("resize", () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    resizeCanvas();
  }, 120);
});

document.fonts.ready.then(() => {
  resizeCanvas();
  cancelAnimationFrame(frameId);
  animate();
});


function checkPassword() {
    const password = document.getElementById("password").value;
    const error = document.getElementById("error");
    const intro = document.getElementById("intro");

    if (password === "2609") {
        intro.style.display = "none";
    } else {
        error.textContent = "Parol noto‘g‘ri. Qayta urinib ko'r.";
    }
}

function checkPassword() {
    const password = document.getElementById("password").value;
    const error = document.getElementById("error");
    const intro = document.getElementById("intro");

    if (password === "2609") {

        intro.classList.add("closing");

        setTimeout(() => {
            intro.style.display = "none";
        }, 800);

    } else {
        error.textContent = "Parol noto‘g‘ri. Qayta urinib ko‘ring.";
    }
}