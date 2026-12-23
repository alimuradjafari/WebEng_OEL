(function (global) {
  let audioCtx = null;

  function playTone(type, options) {
    const enabled = Boolean(options && options.enabled);
    const mode = options && options.mode;
    if (!enabled || mode !== "arcade") return;

    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const now = audioCtx.currentTime;
      const map = {
        add: [520, 680, 0.08],
        done: [660, 990, 0.14],
        level: [523, 1046, 0.28],
        mode: [380, 540, 0.09],
      };
      const spec = map[type] || [440, 440, 0.06];
      osc.type = type === "level" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(spec[0], now);
      osc.frequency.exponentialRampToValueAtTime(spec[1], now + spec[2]);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + spec[2]);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + spec[2]);
    } catch (_) {}
  }

  function spawnXpFloat(x, y, text) {
    const el = document.createElement("div");
    el.className = "xp-float";
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }

  function burstParticles(canvas, mode, x, y, count) {
    const total = count || 26;
    if (
      mode !== "arcade" ||
      !canvas ||
      (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = global.innerWidth;
    canvas.height = global.innerHeight;

    const colors = ["#22d3ee", "#a855f7", "#f59e0b", "#34d399"];
    const particles = Array.from({ length: total }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        life: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      };
    });

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const p of particles) {
        if (p.life <= 0) continue;
        alive += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.life -= 0.03;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (alive > 0) global.requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    global.requestAnimationFrame(tick);
  }

  global.TaskFlow = global.TaskFlow || {};
  global.TaskFlow.fx = { playTone, spawnXpFloat, burstParticles };
})(window);