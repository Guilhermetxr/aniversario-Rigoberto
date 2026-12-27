// ===== Ajuste aqui =====
const FESTA = {
  hora: "",            // ex.: "15:00". Vazio mostra "A confirmar"
  data: "2027-01-31",
  prazo: "20/01/2027", // prazo para confirmar presença
};
// =======================

const $ = (s) => document.querySelector(s);
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (FESTA.hora) $("[data-hora]").textContent = FESTA.hora.replace(":00", "h");
$("[data-prazo]").textContent = FESTA.prazo;

// Agenda do Google
const dia = FESTA.data.replaceAll("-", "");
let datas = `${dia}/20270201`; // dia inteiro
if (FESTA.hora) {
  const ini = new Date(`${FESTA.data}T${FESTA.hora}:00-03:00`);
  const fmt = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  datas = `${fmt(ini)}/${fmt(new Date(+ini + 5 * 36e5))}`;
}
$("#agenda").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
  action: "TEMPLATE",
  text: "50 anos do Rigoberto",
  dates: datas,
  location: "Associação dos Oficiais do Corpo de Bombeiros Militar do Maranhão, Paço do Lumiar - MA",
  details: "Vai ter piscina! Traga roupa de banho.",
});

// Ramos dourados
function ramo(svg) {
  let folhas = `<path d="M50 158 Q42 90 52 8" fill="none" stroke="url(#ouro)" stroke-width="2.5"/>`;
  const folha = (x, y, ang, t) =>
    `<path transform="translate(${x} ${y}) rotate(${ang}) scale(${t})" d="M0 0 C10 -10 14 -28 0 -46 C-14 -28 -10 -10 0 0Z"/>`;
  [[47, 130], [46, 102], [47, 74], [49, 48]].forEach(([x, y], i) => {
    const t = 1 - i * 0.09;
    folhas += folha(x, y, -52, t) + folha(x, y - 6, 52, t);
  });
  svg.innerHTML = folhas + folha(52, 30, 4, 0.65);
}
document.querySelectorAll("[data-ramo]").forEach(ramo);

// ---------- Poeira dourada e confete ----------
const po = $("#po"), ctx = po.getContext("2d");
let L, A, particulas = [];
const cores = ["#f7e3a1", "#d8b25a", "#b8903a", "#fff6d6"];
function medir() {
  const r = Math.min(devicePixelRatio, 2);
  L = innerWidth; A = innerHeight;
  po.width = L * r; po.height = A * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
}
addEventListener("resize", medir); medir();

const poeira = () => ({ x: Math.random() * L, y: Math.random() * A, vx: (Math.random() - .5) * .15, vy: -.1 - Math.random() * .25,
  t: .5 + Math.random() * 1.6, f: Math.random() * 6.28, cor: cores[Math.random() * 4 | 0] });
if (!calmo) particulas = Array.from({ length: Math.min(70, L / 10) }, poeira);

window.confete = (x = L / 2, y = A / 2, n = 160) => {
  if (calmo) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = 2 + Math.random() * 9;
    particulas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, t: 3 + Math.random() * 5,
      f: Math.random() * 6.28, cor: cores[Math.random() * 4 | 0], vida: 160 });
  }
};

(function quadro() {
  ctx.clearRect(0, 0, L, A);
  particulas = particulas.filter((p) => p.vida === undefined || p.vida-- > 0);
  for (const p of particulas) {
    p.x += p.vx; p.y += p.vy; p.f += .05;
    ctx.fillStyle = p.cor;
    if (p.vida !== undefined) {
      p.vx *= .97; p.vy = p.vy * .97 + .18;
      ctx.globalAlpha = Math.min(1, p.vida / 40);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.f);
      ctx.fillRect(-p.t / 2, -p.t / 4, p.t, p.t / 2 * Math.abs(Math.sin(p.f * 2)) + 1);
      ctx.restore();
    } else {
      if (p.y < -5) { p.y = A + 5; p.x = Math.random() * L; }
      ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(p.f));
      ctx.beginPath(); ctx.arc(p.x, p.y, p.t, 0, 6.28); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(quadro);
})();

// ---------- Abertura ----------
$("#abrir").addEventListener("click", () => {
  $("#abertura").classList.add("sai");
  document.body.classList.remove("fechado");
  setTimeout(() => { $("#cartao").classList.add("aberto"); confete(L / 2, A * .45); }, 700);
}, { once: true });

// Cartão inclina com o mouse
const cartao = $("#cartao");
if (!calmo && matchMedia("(hover: hover)").matches) {
  cartao.addEventListener("pointermove", (e) => {
    const r = cartao.getBoundingClientRect();
    cartao.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 10}deg`);
    cartao.style.setProperty("--rx", `${(.5 - (e.clientY - r.top) / r.height) * 10}deg`);
  });
  cartao.addEventListener("pointerleave", () => { cartao.style.setProperty("--rx", "0deg"); cartao.style.setProperty("--ry", "0deg"); });
}

// ---------- Contagem regressiva ----------
const alvo = new Date(`${FESTA.data}T${FESTA.hora || "00:00"}:00-03:00`).getTime();
function contar() {
  const s = Math.max(0, Math.floor((alvo - Date.now()) / 1000));
  const v = { d: s / 86400, h: (s / 3600) % 24, m: (s / 60) % 60, s: s % 60 };
  for (const k in v) {
    const el = $("#" + k), txt = String(Math.floor(v[k])).padStart(2, "0");
    if (el.textContent !== txt) {
      el.textContent = txt;
      el.classList.remove("troca"); void el.offsetWidth; el.classList.add("troca");
    }
  }
  if (!s) $("#contagem .titulo").textContent = "É hoje!";
}
contar(); setInterval(contar, 1000);

// ---------- Revelar ao rolar ----------
const obs = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("visivel"); obs.unobserve(e.target); }
}), { threshold: .12 });
document.querySelectorAll(".revela").forEach((el) => obs.observe(el));

// ---------- Piscina ----------
const agua = $("#agua"), w = agua.getContext("2d");
let W, H, ondas = [], visivel = false, t = 0;
function medirAgua() {
  const r = Math.min(devicePixelRatio, 2);
  W = agua.clientWidth; H = agua.clientHeight;
  agua.width = W * r; agua.height = H * r;
  w.setTransform(r, 0, 0, r, 0, 0);
  desenharAgua();
}
function desenharAgua() {
  const g = w.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1693b3"); g.addColorStop(1, "#07506e");
  w.fillStyle = g; w.fillRect(0, 0, W, H);
  // reflexos de luz no fundo (cáusticas)
  w.strokeStyle = "#c9f6ff"; w.lineWidth = 2;
  for (let y = 10, i = 0; y < H + 30; y += 34, i++) {
    w.globalAlpha = .13;
    w.beginPath();
    for (let x = 0; x <= W; x += 12) {
      const yy = y + Math.sin(x / 38 + t + i) * 9 + Math.sin(x / 17 - t * 1.4 + i * 2) * 5;
      x ? w.lineTo(x, yy) : w.moveTo(x, yy);
    }
    w.stroke();
  }
  for (const o of ondas) {
    o.r += 2.2; o.a *= .965;
    w.globalAlpha = o.a;
    w.beginPath(); w.ellipse(o.x, o.y, o.r, o.r * .55, 0, 0, 6.28); w.stroke();
  }
  ondas = ondas.filter((o) => o.a > .03);
  w.globalAlpha = 1;
}
const respingo = (e) => {
  const r = agua.getBoundingClientRect();
  if (ondas.length < 40) ondas.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 4, a: .8 });
};
agua.addEventListener("pointerdown", respingo);
let ultimo = 0;
agua.addEventListener("pointermove", (e) => { if (e.timeStamp - ultimo > 120) { ultimo = e.timeStamp; respingo(e); } });
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(agua);
addEventListener("resize", medirAgua); medirAgua();
if (!calmo) (function animar() {
  if (visivel) { t += .025; desenharAgua(); }
  requestAnimationFrame(animar);
})();
