/* =====================================================
   ROMANTIC WEBSITE — script.js
   ===================================================== */

/* ─── 1. CANVAS PARTICLE BACKGROUND ─── */
(function initCanvas() {
  const canvas = document.getElementById('bgCanvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COLORS = ['#ff4f7b','#ff85a1','#c084fc','#f5c518','#ffd6e0','#8b2252'];

  function randomColor() {
    return COLORS[Math.floor(Math.random() * COLORS.length)];
  }

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x     = Math.random() * (W || window.innerWidth);
      this.y     = init
        ? Math.random() * (H || window.innerHeight)
        : (H || window.innerHeight) + 10;
      this.r     = Math.random() * 2 + 0.5;
      this.color = randomColor();
      this.alpha = Math.random() * 0.5 + 0.1;
      this.speed = Math.random() * 0.4 + 0.15;
      this.drift = (Math.random() - 0.5) * 0.3;
      this.twinkle = Math.random() * Math.PI * 2;
    }
    update() {
      this.y -= this.speed;
      this.x += this.drift;
      this.twinkle += 0.04;
      this.alpha = (Math.sin(this.twinkle) * 0.2 + 0.35);
      if (this.y < -10) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle   = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur  = 6;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Create 160 particles
  for (let i = 0; i < 160; i++) particles.push(new Particle());

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();
})();


/* ─── 2. FLOATING HEARTS & BUTTERFLIES ─── */
(function initFloating() {
  const layer = document.getElementById('floatingLayer');
  const EMOJIS = ['❤️','💖','💗','💓','💕','🌸','🦋','✨','💫','🌹','💝'];

  function spawn() {
    const el   = document.createElement('span');
    el.className = 'float-el';
    el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

    const size     = Math.random() * 20 + 14;   // 14–34px
    const left     = Math.random() * 100;        // % across
    const dur      = Math.random() * 10 + 8;     // 8–18s
    const delay    = Math.random() * 4;

    el.style.cssText = `
      left: ${left}%;
      font-size: ${size}px;
      animation-duration: ${dur}s;
      animation-delay: ${delay}s;
      opacity: 0;
    `;

    layer.appendChild(el);

    // Remove after animation completes to avoid DOM bloat
    setTimeout(() => el.remove(), (dur + delay) * 1000 + 500);
  }

  // Spawn continuously
  setInterval(spawn, 600);
  // Initial burst
  for (let i = 0; i < 18; i++) {
    setTimeout(spawn, i * 120);
  }
})();


/* ─── 3. INTERSECTION OBSERVER — SCROLL REVEALS ─── */
(function initObserver() {
  const opts = { threshold: 0.2 };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, opts);

  // Quote lines with stagger
  document.querySelectorAll('.quote-line').forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.5}s`;
    observer.observe(el);
  });

  // Timeline cards
  document.querySelectorAll('.timeline-card').forEach(el => observer.observe(el));

  // Birthday wrap
  const bdWrap = document.querySelector('.birthday-wrap');
  if (bdWrap) observer.observe(bdWrap);
})();


/* ─── 4. CURSOR TRAIL ─── */
(function initCursorTrail() {
  const TRAIL_EMOJIS = ['❤','💗','✨','🌸'];
  let lastX = 0, lastY = 0, ticking = false;

  document.addEventListener('mousemove', (e) => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const dx = Math.abs(e.clientX - lastX);
      const dy = Math.abs(e.clientY - lastY);
      if (dx + dy > 20) {
        spawnTrail(e.clientX, e.clientY);
        lastX = e.clientX;
        lastY = e.clientY;
      }
      ticking = false;
    });
  });

  function spawnTrail(x, y) {
    const el = document.createElement('div');
    el.textContent = TRAIL_EMOJIS[Math.floor(Math.random() * TRAIL_EMOJIS.length)];
    el.style.cssText = `
      position: fixed;
      left: ${x}px;
      top: ${y}px;
      pointer-events: none;
      z-index: 9999;
      font-size: ${Math.random() * 10 + 10}px;
      transform: translate(-50%, -50%);
      transition: opacity 0.8s ease, transform 0.8s ease;
      opacity: 1;
    `;
    document.body.appendChild(el);

    requestAnimationFrame(() => {
      el.style.opacity = '0';
      el.style.transform = `translate(-50%, -${50 + 40}px) scale(0.5)`;
    });

    setTimeout(() => el.remove(), 900);
  }
})();


/* ─── 5. HERO NAME SHIMMER ON HOVER ─── */
(function initHoverShimmer() {
  ['.name-biba', '.name-abdo'].forEach(sel => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.addEventListener('mouseenter', () => {
      el.style.filter = 'brightness(1.5) saturate(1.3)';
      el.style.transition = 'filter 0.3s';
    });
    el.addEventListener('mouseleave', () => {
      el.style.filter = '';
    });
  });
})();


/* ─── 6. BIRTHDAY CONFETTI BURST ─── */
(function initBirthdayConfetti() {
  const section = document.getElementById('birthday');
  if (!section) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        burst();
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  observer.observe(section);

  function burst() {
    const CONF = ['🎊','🎉','✨','💖','🌸','🎀','🎁','💫'];
    for (let i = 0; i < 28; i++) {
      setTimeout(() => {
        const el = document.createElement('span');
        el.textContent = CONF[Math.floor(Math.random() * CONF.length)];
        const startX = 20 + Math.random() * 60;   // % width
        const endX   = startX + (Math.random() - 0.5) * 30;
        const size   = Math.random() * 18 + 12;
        const dur    = Math.random() * 1.5 + 1.5;

        el.style.cssText = `
          position: fixed;
          left: ${startX}vw;
          top: 100vh;
          font-size: ${size}px;
          z-index: 9998;
          pointer-events: none;
          transition: all ${dur}s cubic-bezier(0.22,1,0.36,1);
          opacity: 1;
        `;
        document.body.appendChild(el);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.style.top = `${20 + Math.random() * 50}vh`;
            el.style.left = `${endX}vw`;
            el.style.opacity = '0';
            el.style.transform = `rotate(${Math.random() * 720}deg) scale(0.3)`;
          });
        });

        setTimeout(() => el.remove(), (dur + 0.5) * 1000);
      }, i * 80);
    }
  }
})();
