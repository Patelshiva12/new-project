const canvas = document.getElementById('magic-canvas');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

const COLORS = ['#ffd166', '#ff5d9e', '#38bdf8', '#a855f7', '#4ade80', '#fff2c6'];
const particles = [];
const lanterns = [];
const shootingStars = [];
const stars = Array.from({ length: 120 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  r: Math.random() * 1.6 + 0.4,
  phase: Math.random() * Math.PI * 2,
}));

let soundEnabled = false;
let audioCtx = null;

function playSparkleSound(freq = 680) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.6, audioCtx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.32);
  } catch (_) {}
}

function launchFirework(x, y, count = 56) {
  const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = Math.random() * 4.8 + 1.6;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: Math.random() * 0.015 + 0.012,
      color: Math.random() > 0.3 ? baseColor : COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.random() * 2.4 + 1.2,
    });
  }
  playSparkleSound(480 + Math.random() * 420);
}

function releaseLantern() {
  lanterns.push({
    x: Math.random() * (width * 0.8) + width * 0.1,
    y: height + 30,
    vy: -(Math.random() * 0.7 + 0.65),
    sway: Math.random() * Math.PI * 2,
    scale: Math.random() * 0.4 + 0.85,
  });
}

for (let i = 0; i < 6; i++) {
  lanterns.push({
    x: Math.random() * width,
    y: Math.random() * height,
    vy: -(Math.random() * 0.55 + 0.45),
    sway: Math.random() * Math.PI * 2,
    scale: Math.random() * 0.35 + 0.8,
  });
}

window.addEventListener('mousemove', (e) => {
  if (Math.random() > 0.45) return;
  particles.push({
    x: e.clientX,
    y: e.clientY,
    vx: (Math.random() - 0.5) * 1.2,
    vy: (Math.random() - 0.5) * 1.2 - 0.4,
    alpha: 0.9,
    decay: 0.03,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: Math.random() * 2 + 1,
  });
});

canvas.addEventListener('click', (e) => {
  launchFirework(e.clientX, e.clientY, 68);
});

setInterval(() => {
  if (document.hidden) return;
  launchFirework(
    Math.random() * (width * 0.75) + width * 0.12,
    Math.random() * (height * 0.45) + height * 0.1,
    46
  );
}, 2400);

setInterval(() => {
  if (document.hidden) return;
  shootingStars.push({
    x: Math.random() * width * 0.7,
    y: Math.random() * height * 0.3,
    vx: 10 + Math.random() * 6,
    vy: 3 + Math.random() * 3,
    life: 1,
  });
}, 3000);

function animate() {
  ctx.fillStyle = 'rgba(3, 5, 16, 0.24)';
  ctx.fillRect(0, 0, width, height);

  const now = Date.now() * 0.002;
  for (const s of stars) {
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(now + s.phase));
    ctx.fillStyle = `rgba(255, 245, 214, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = lanterns.length - 1; i >= 0; i--) {
    const l = lanterns[i];
    l.y += l.vy;
    l.sway += 0.02;
    const x = l.x + Math.sin(l.sway) * 14;
    const w = 20 * l.scale;
    const h = 28 * l.scale;

    const grad = ctx.createRadialGradient(x, l.y, 2, x, l.y, w * 1.6);
    grad.addColorStop(0, 'rgba(255, 214, 110, 0.92)');
    grad.addColorStop(0.55, 'rgba(255, 130, 60, 0.45)');
    grad.addColorStop(1, 'rgba(255, 130, 60, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, l.y, w * 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 224, 138, 0.88)';
    ctx.beginPath();
    ctx.roundRect(x - w / 2, l.y - h / 2, w, h, 6);
    ctx.fill();

    if (l.y < -60) {
      l.y = height + 40;
      l.x = Math.random() * width;
    }
  }

  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const st = shootingStars[i];
    ctx.strokeStyle = `rgba(255, 242, 198, ${st.life})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(st.x, st.y);
    ctx.lineTo(st.x - st.vx * 3.5, st.y - st.vy * 3.5);
    ctx.stroke();
    st.x += st.vx;
    st.y += st.vy;
    st.life -= 0.03;
    if (st.life <= 0) shootingStars.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.035;
    p.vx *= 0.985;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  requestAnimationFrame(animate);
}
animate();

// LOGIN PORTAL LOGIC
const loginScreen = document.getElementById('login-screen');
const magicStage = document.getElementById('magic-stage');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('bestie-name').value.trim();
  const code = document.getElementById('magic-code').value.trim();

  if (!name || code !== '2027') {
    loginError.hidden = false;
    return;
  }

  loginError.hidden = true;
  document.getElementById('personal-greeting').textContent = `For You, ${name}`;
  document.getElementById('welcome-pill').textContent = `✦ Welcome, ${name}`;

  loginScreen.hidden = true;
  magicStage.hidden = false;

  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      launchFirework(
        Math.random() * (width * 0.7) + width * 0.15,
        Math.random() * (height * 0.4) + height * 0.12,
        75
      );
    }, i * 200);
  }
});

// COMPACT LEFT COUNTDOWN
function updateCountdown() {
  const target = new Date('2027-01-01T00:00:00');
  const diff = target - new Date();
  if (diff <= 0) {
    document.getElementById('cd-title').textContent = 'HAPPY';
    document.getElementById('cd-hours').textContent = '20';
    document.getElementById('cd-mins').textContent = '27';
    document.getElementById('cd-secs').textContent = '✨';
    return;
  }
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
  document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
  document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

// BUTTONS & LIGHTBOX
document.getElementById('btn-finale').addEventListener('click', () => {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      launchFirework(
        Math.random() * (width * 0.7) + width * 0.15,
        Math.random() * (height * 0.45) + height * 0.1,
        75
      );
    }, i * 200);
  }
});

document.getElementById('btn-magic-hug').addEventListener('click', () => {
  releaseLantern();
  for (let i = 0; i < 4; i++) {
    setTimeout(() => {
      launchFirework(
        Math.random() * (width * 0.65) + width * 0.18,
        Math.random() * (height * 0.4) + height * 0.12,
        72
      );
    }, i * 180);
  }
});

const soundBtn = document.getElementById('btn-sound');
soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundBtn.setAttribute('aria-pressed', String(soundEnabled));
  soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
  if (soundEnabled) playSparkleSound(820);
});

const lightbox = document.getElementById('lightbox');
document.getElementById('featured-frame').addEventListener('click', () => {
  lightbox.hidden = false;
});
document.getElementById('lightbox-close').addEventListener('click', () => {
  lightbox.hidden = true;
});
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.hidden = true;
});
