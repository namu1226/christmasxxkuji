"use strict";

const { title, prizes, lastOne } = self.KUJI_CONFIG;
const $ = (id) => document.getElementById(id);
const prizeOf = (grade) => prizes.find((p) => p.grade === grade);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── 효과음 ── */

const audio = new AudioContext();
const sfx = createSfx(audio);
// iPad 무음 모드에서도 소리가 나게 한다 (Safari 16.4+)
if (navigator.audioSession) navigator.audioSession.type = "playback";
// 브라우저는 터치가 있어야 소리를 허용하고, 앱을 나갔다 오면 다시 멈춘다
for (const type of ["click", "touchend"]) {
  addEventListener(type, () => { if (audio.state !== "running") audio.resume(); }, true);
}

/* ── 진행 상태 (새로고침·앱 종료 후에도 유지) ── */

const STORE_KEY = "kuji-state";
const signature = prizes.map((p) => p.grade + p.count).join(",");

function newState() {
  const deck = prizes.flatMap((p) => Array(p.count).fill(p.grade));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return { signature, deck, opened: deck.map(() => false), lastOneShown: false };
}

function loadState() {
  const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
  return saved && saved.signature === signature ? saved : newState();
}

const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(state));
const remaining = () => state.opened.filter((o) => !o).length;

let state = loadState();
save();

/* ── 격자판 ── */

const coverHTML = (i) => `<span class="mark">🎄</span><span class="no">${i + 1}</span>`;
const insideHTML = (grade) => `<span class="grade">${grade}<small>상</small></span>`;

function renderBoard(justOpened = -1) {
  $("grid").innerHTML = state.deck.map((grade, i) => {
    if (!state.opened[i]) {
      return `<button class="cell" type="button" data-i="${i}" aria-label="${i + 1}번 쿠지"><div class="cover">${coverHTML(i)}</div></button>`;
    }
    const p = prizeOf(grade);
    return `<button class="cell${i === justOpened ? " just" : ""}" type="button" disabled aria-label="${i + 1}번 ${grade}상"><div class="inside" style="--c:${p.color}">${insideHTML(grade)}</div></button>`;
  }).join("");

  $("remain").innerHTML = prizes.map((p) => {
    const left = state.deck.filter((g, i) => g === p.grade && !state.opened[i]).length;
    return `<li class="${left ? "" : "out"}" style="--c:${p.color}"><b>${p.grade}상</b>${left}</li>`;
  }).join("");
  $("count").innerHTML = `남은 쿠지 <b>${remaining()}</b> / ${state.deck.length}`;
  layoutGrid();
}

// 칸이 가장 커지는 열 수를 고르되, 크기 차이가 20% 이내면 줄이 딱 떨어지는 쪽을 우선한다
function layoutGrid() {
  const { clientWidth: W, clientHeight: H } = $("gridArea");
  const n = state.deck.length, gap = 8, ratio = 1.5;
  let best = { score: 0, w: 0, cols: 1 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const w = Math.min((W - gap * (cols - 1)) / cols, ((H - gap * (rows - 1)) / rows) * ratio);
    const score = n % cols ? w * 0.8 : w;
    if (score > best.score) best = { score, w, cols };
  }
  $("grid").style.gridTemplateColumns = `repeat(${best.cols}, ${best.w}px)`;
  $("grid").style.gridAutoRows = `${best.w / ratio}px`;
}

/* ── 뜯기 ── */

const ticket = $("ticket");
let current = -1;      // 지금 뜯고 있는 쿠지 번호
let ready = false;     // 뜯을 수 있는 상태인지
let peel = 0;          // 뜯긴 폭(px)
let drag = null;
let tornAt = 0;        // 마지막으로 뜯는 소리를 낸 위치(px)

function setPeel(px) {
  peel = Math.max(0, Math.min(ticket.clientWidth, px));
  ticket.style.setProperty("--p", peel + "px");
  ticket.classList.toggle("peeling", peel > 0);
  $("cancelBtn").style.visibility = peel > 0 ? "hidden" : "";
}

async function pick(cell) {
  if (current !== -1) return;
  current = Number(cell.dataset.i);
  sfx.pick();
  const p = prizeOf(state.deck[current]);
  const from = cell.getBoundingClientRect();

  ticket.className = "";
  ticket.style.setProperty("--c", p.color);
  ticket.style.setProperty("--lv", p.level);
  $("inside").className = "inside" + (p.level >= 5 ? " top" : "");
  $("inside").style.setProperty("--c", p.color);
  $("inside").innerHTML = insideHTML(p.grade);
  $("cover").innerHTML = coverHTML(current);
  $("stage").classList.add("locked");
  $("stage").hidden = false;
  $("board").classList.add("away");
  setPeel(0);

  const to = ticket.getBoundingClientRect();
  const dx = from.x + from.width / 2 - (to.x + to.width / 2);
  const dy = from.y + from.height / 2 - (to.y + to.height / 2);
  await ticket.animate([
    { transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` },
    { transform: "translate(0, 0) scale(1.08) rotate(360deg)", offset: 0.8 },
    { transform: "translate(0, 0) scale(1) rotate(360deg)" },
  ], { duration: reducedMotion ? 1 : 750, easing: "cubic-bezier(.3,.7,.3,1)" }).finished;

  $("stage").classList.remove("locked");
  ready = true;
}

function backToBoard(justOpened) {
  current = -1;
  ready = false;
  $("stage").hidden = true;
  $("result").hidden = true;
  $("board").classList.remove("away");
  renderBoard(justOpened);
}

async function finishPeel() {
  if (!ready) return;
  ready = false;
  drag = null;
  const i = current;
  const p = prizeOf(state.deck[i]);
  state.opened[i] = true;
  save();
  $("stage").classList.add("locked");
  sfx.open(p.level);

  const start = peel, dist = ticket.clientWidth - start, t0 = performance.now();
  await new Promise((done) => requestAnimationFrame(function step(t) {
    const k = Math.max(0, Math.min(1, (t - t0) / 220));
    setPeel(start + dist * k);
    k < 1 ? requestAnimationFrame(step) : done();
  }));

  ticket.classList.add("open");
  if (p.level >= 4) ticket.classList.add("suspense");
  await wait(p.level >= 4 ? 1300 : 750);
  showResult({ ...p, label: p.grade + "상" }, i);
}

ticket.addEventListener("pointerdown", (e) => {
  if (!ready || drag) return;
  ticket.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, from: peel };
});
ticket.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  setPeel(drag.from + e.clientX - drag.x);
  if (Math.abs(peel - tornAt) > 7) { tornAt = peel; sfx.tear(); }
  if (peel >= ticket.clientWidth * 0.9) finishPeel();
});
function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  drag = null;
  if (peel >= ticket.clientWidth * 0.6) finishPeel();
}
ticket.addEventListener("pointerup", endDrag);
ticket.addEventListener("pointercancel", endDrag);
ticket.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") finishPeel();
});

/* ── 결과와 등급별 연출 ── */

function showResult(p, index) {
  const el = $("result");
  el.style.setProperty("--c", p.color);
  el.dataset.lv = p.level;
  el.classList.toggle("last", index === -1);
  $("seal").textContent = p.label;
  $("headline").textContent = p.level >= 3 ? "축하합니다!" : "당첨!";
  $("prizeImg").src = p.image;
  $("prizeImg").alt = p.name;
  $("prizeName").textContent = p.name;
  const lastOneNext = index !== -1 && remaining() === 0 && !state.lastOneShown;
  $("nextBtn").textContent = lastOneNext ? "라스트원상 확인하기" : "돌아가기";
  $("nextBtn").onclick = () => {
    stopFx();
    if (lastOneNext) return showLastOne();
    backToBoard(index);
  };

  $("stage").hidden = true;
  el.hidden = true;
  void el.offsetWidth;   // 등장 애니메이션을 처음부터 다시 재생
  el.hidden = false;
  $("board").classList.add("away");
  playFx(p);
  sfx.result(p.level, index === -1);
}

function showLastOne() {
  state.lastOneShown = true;
  save();
  showResult({ ...lastOne, label: "라스트원상" }, -1);
}

const canvas = $("fx");
const ctx = canvas.getContext("2d");
let particles = [];
let fxTimers = [];
let fxFrame = 0;

function burst(x, y, count, power, colors) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, v = power * (0.3 + Math.random() * 0.7);
    particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.35,
      size: 5 + Math.random() * 8, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      life: 1, fade: 0.005 + Math.random() * 0.007,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
  if (!fxFrame) { lastFrame = performance.now(); fxFrame = requestAnimationFrame(drawFx); }
}

let lastFrame = 0;
function drawFx(now) {
  const dt = Math.min(3, Math.max(0, (now - lastFrame) / 16.7));  // 60/120Hz 모두 같은 속도
  lastFrame = now;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  particles = particles.filter((p) => p.life > 0 && p.y < innerHeight + 30);
  for (const p of particles) {
    const drag = Math.pow(0.97, dt);
    p.vx *= drag;
    p.vy = p.vy * drag + 0.22 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.life -= p.fade * dt;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    ctx.restore();
  }
  fxFrame = particles.length ? requestAnimationFrame(drawFx) : 0;
}

function playFx({ level, color }) {
  const W = innerWidth, H = innerHeight;
  const colors = level >= 5 ? [color, "#fff3c4", "#ff7f6b", "#fff", "#5fb3a1"] : [color, "#fff", "#fbf1dc"];
  if (reducedMotion) return burst(W / 2, H / 2, 20, 8, colors);

  burst(W / 2, H * 0.48, [0, 14, 40, 90, 150, 220][level], 6 + level * 4, colors);
  if (level >= 4) {
    $("flash").animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 500 });
  }
  const extra = { 4: 4, 5: 12 }[level] || 0;
  for (let i = 1; i <= extra; i++) {
    fxTimers.push(setTimeout(() => {
      burst(W * (0.12 + Math.random() * 0.76), H * (0.12 + Math.random() * 0.45), 55, 13, colors);
      sfx.firework();
    }, i * 380));
  }
}

function stopFx() {
  fxTimers.forEach(clearTimeout);
  fxTimers = [];
  particles = [];
  sfx.stop();
}

/* ── 시작 ── */

function onResize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  layoutGrid();
  setPeel(peel);
}

$("grid").addEventListener("click", (e) => {
  const cell = e.target.closest(".cell:not(:disabled)");
  if (cell) pick(cell);
});
$("cancelBtn").addEventListener("click", () => { if (ready && !peel) backToBoard(); });
$("resetBtn").addEventListener("click", () => $("resetDialog").showModal());
$("resetNo").addEventListener("click", () => $("resetDialog").close());
$("resetYes").addEventListener("click", () => {
  $("resetDialog").close();
  state = newState();
  save();
  renderBoard();
});
addEventListener("resize", onResize);

document.title = title;
$("title").textContent = title;
[...prizes, lastOne].forEach((p) => { new Image().src = p.image; });
renderBoard();
onResize();
if (remaining() === 0 && !state.lastOneShown) showLastOne();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
