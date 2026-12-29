/* =====================================================================
   Hôm nay ăn gì? — slideshow + quay random + pháo hoa
   Dữ liệu món ăn nằm trong data.js (FOODS, CATEGORIES)
   ===================================================================== */

const SLIDE_MS = 1500; // thời gian mỗi ảnh trên banner
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------------------------------------------------------------
   Random "xịn": dùng crypto thay vì Math.random cho phần chọn món
   --------------------------------------------------------------------- */
function randInt(n) {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % n;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* =====================================================================
   PHÁO HOA + CONFETTI (canvas, không cần thư viện)
   ===================================================================== */
const Celebration = (() => {
  const fw = document.getElementById("fireworks");
  const cf = document.getElementById("confetti");
  const fctx = fw.getContext("2d");
  const cctx = cf.getContext("2d");

  const COLORS = ["#ffd23f", "#ff6b1a", "#ff3d6e", "#4dd8ff", "#7cff6b", "#c77dff", "#fff3b0"];
  const G_ROCKET = 0.22;

  let W = 0, H = 0;
  let rockets = [], sparks = [], flashes = [], confetti = [];
  let rafId = 0, last = 0, launchUntil = 0, nextLaunch = 0, fadeFrames = 0;

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    for (const [c, ctx] of [[fw, fctx], [cf, cctx]]) {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  window.addEventListener("resize", resize);
  resize();

  function launchRocket() {
    const sx = rand(W * 0.1, W * 0.9);
    const tx = sx + rand(-W * 0.12, W * 0.12);
    const ty = rand(H * 0.08, H * 0.4);
    const vy = -Math.sqrt(2 * G_ROCKET * (H - ty));
    const t = -vy / G_ROCKET;
    rockets.push({ x: sx, y: H, px: sx, py: H, vx: (tx - sx) / t, vy, color: pick(COLORS) });
  }

  function explode(x, y, color) {
    const type = pick(["peony", "peony", "ring", "willow", "duo"]);
    const color2 = pick(COLORS);
    const count = type === "ring" ? 70 : Math.round(rand(90, 130));
    const power = rand(4.5, 7.5) * Math.min(1.25, Math.max(0.7, H / 850));

    for (let i = 0; i < count; i++) {
      let angle, speed;
      if (type === "ring") {
        angle = (i / count) * Math.PI * 2;
        speed = power * rand(0.92, 1);
      } else {
        angle = Math.random() * Math.PI * 2;
        speed = power * Math.sqrt(Math.random());
      }
      const willow = type === "willow";
      sparks.push({
        x, y, px: x, py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: willow ? rand(0.006, 0.01) : rand(0.011, 0.02),
        gravity: willow ? 0.07 : 0.05,
        friction: willow ? 0.955 : 0.965,
        size: rand(1.4, 2.6),
        color: willow ? "#ffcf6b" : type === "duo" && i % 2 ? color2 : color,
        flicker: Math.random() < 0.35,
      });
    }
    flashes.push({ x, y, life: 1, r: rand(35, 60), color });
  }

  function burstConfetti(n) {
    const power = Math.sqrt(H / 900);
    for (let i = 0; i < n; i++) {
      const fromLeft = i % 2 === 0;
      const deg = fromLeft ? rand(-78, -38) : rand(-142, -102);
      const rad = (deg * Math.PI) / 180;
      const speed = rand(11, 21) * power;
      confetti.push({
        x: fromLeft ? -10 : W + 10,
        y: H * rand(0.6, 0.9),
        vx: Math.cos(rad) * speed,
        vy: Math.sin(rad) * speed,
        w: rand(7, 12),
        h: rand(5, 9),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.2, 0.2),
        tilt: rand(0, Math.PI * 2),
        vt: rand(0.08, 0.22),
        color: pick(COLORS),
      });
    }
  }

  function frame(now) {
    const dt = Math.min((now - last) / 16.667, 3);
    last = now;

    if (now < launchUntil && now >= nextLaunch) {
      launchRocket();
      if (Math.random() < 0.3) launchRocket();
      nextLaunch = now + rand(220, 520);
    }

    /* --- Pháo hoa: làm mờ dần khung trước để tạo vệt sáng --- */
    fctx.globalCompositeOperation = "destination-out";
    fctx.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.8, dt)})`;
    fctx.fillRect(0, 0, W, H);
    fctx.globalCompositeOperation = "lighter";
    fctx.lineCap = "round";

    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      const g = fctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, `rgba(255,240,200,${0.3 * f.life})`);
      g.addColorStop(1, "rgba(255,200,120,0)");
      fctx.fillStyle = g;
      fctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      f.life -= 0.2 * dt;
      if (f.life <= 0) flashes.splice(i, 1);
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.px = r.x; r.py = r.y;
      r.vy += G_ROCKET * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;

      fctx.globalAlpha = 1;
      fctx.strokeStyle = "#ffe6b8";
      fctx.lineWidth = 2.6;
      fctx.beginPath();
      fctx.moveTo(r.px, r.py);
      fctx.lineTo(r.x, r.y);
      fctx.stroke();

      // đuôi lấp lánh
      sparks.push({
        x: r.x, y: r.y, px: r.x, py: r.y,
        vx: rand(-0.4, 0.4), vy: rand(0.5, 1.5),
        life: 0.7, decay: 0.05, gravity: 0.02, friction: 0.95,
        size: 1.2, color: "#ffc98a", flicker: true,
      });

      if (r.vy >= -0.6) {
        explode(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.px = s.x; s.py = s.y;
      const fr = Math.pow(s.friction, dt);
      s.vx *= fr;
      s.vy = s.vy * fr + s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= s.decay * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      if (s.flicker && s.life < 0.5 && Math.random() < 0.5) continue;

      fctx.globalAlpha = Math.min(1, s.life * 1.3);
      fctx.strokeStyle = s.color;
      fctx.lineWidth = s.size;
      fctx.beginPath();
      fctx.moveTo(s.px, s.py);
      fctx.lineTo(s.x + 0.01, s.y + 0.01);
      fctx.stroke();
    }
    fctx.globalAlpha = 1;

    /* --- Confetti --- */
    cctx.clearRect(0, 0, W, H);
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      const drag = Math.pow(0.975, dt);
      p.vx *= drag;
      p.vy = Math.min(p.vy * drag + 0.3 * dt, 4.2);
      p.tilt += p.vt * dt;
      p.rot += p.vr * dt;
      p.x += (p.vx + Math.sin(p.tilt) * 0.8) * dt;
      p.y += p.vy * dt;
      if (p.y > H + 40) { confetti.splice(i, 1); continue; }

      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rot);
      cctx.scale(1, Math.cos(p.tilt));
      cctx.fillStyle = p.color;
      cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cctx.restore();
    }

    const alive = rockets.length || sparks.length || flashes.length || confetti.length || now < launchUntil;
    if (alive) {
      fadeFrames = 30;
      rafId = requestAnimationFrame(frame);
    } else if (fadeFrames-- > 0) {
      rafId = requestAnimationFrame(frame);
    } else {
      fctx.clearRect(0, 0, W, H);
      cctx.clearRect(0, 0, W, H);
      rafId = 0;
    }
  }

  function fire() {
    const now = performance.now();
    // nổ ngay 2 quả cho có không khí, rồi bắn thêm pháo trong vài giây
    explode(W * rand(0.2, 0.35), H * rand(0.15, 0.3), pick(COLORS));
    explode(W * rand(0.65, 0.8), H * rand(0.12, 0.28), pick(COLORS));
    if (reduceMotion) {
      burstConfetti(60);
    } else {
      burstConfetti(180);
      for (let i = 0; i < 3; i++) launchRocket();
      launchUntil = now + 4200;
      nextLaunch = now + 300;
    }
    if (!rafId) {
      last = now;
      rafId = requestAnimationFrame(frame);
    }
  }

  return { fire };
})();

/* =====================================================================
   ỨNG DỤNG
   ===================================================================== */
(() => {
  const els = {
    banner: document.getElementById("banner"),
    slides: document.getElementById("slides"),
    progress: document.getElementById("progress"),
    resultName: document.getElementById("resultName"),
    resultTags: document.getElementById("resultTags"),
    closeResult: document.getElementById("closeResult"),
    spinBtn: document.getElementById("spinBtn"),
    poolInfo: document.getElementById("poolInfo"),
    chips: document.getElementById("chips"),
  };

  const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  const selected = new Set(); // rỗng = tất cả
  const slides = [];
  const chipButtons = [];

  let pool = [];        // chỉ số các món đang được chọn theo thể loại
  let pos = 0;          // vị trí hiện tại trong pool
  let activeIdx = -1;   // món đang hiển thị trên banner
  let mode = "slideshow";
  let slideTimer = 0;
  let lastWinner = -1;

  document.documentElement.style.setProperty("--slide-ms", SLIDE_MS + "ms");

  /* ---------- Dựng giao diện ---------- */
  function renderTags(container, food) {
    container.replaceChildren(
      ...food.categories
        .filter((id) => catById[id])
        .map((id) => {
          const span = document.createElement("span");
          span.className = "tag";
          span.textContent = `${catById[id].icon} ${catById[id].label}`;
          return span;
        })
    );
  }

  function buildSlides() {
    FOODS.forEach((food) => {
      const src = encodeURI(food.image);

      const fig = document.createElement("figure");
      fig.className = "slide";

      const bg = document.createElement("img");
      bg.className = "slide-bg";
      bg.src = src;
      bg.alt = "";
      bg.setAttribute("aria-hidden", "true");

      const img = document.createElement("img");
      img.className = "slide-img";
      img.src = src;
      img.alt = food.name;

      const cap = document.createElement("figcaption");
      cap.className = "slide-caption";
      const name = document.createElement("span");
      name.className = "name";
      name.textContent = food.name;
      const tags = document.createElement("div");
      tags.className = "tags";
      renderTags(tags, food);
      cap.append(name, tags);

      fig.append(bg, img, cap);
      els.slides.append(fig);
      slides.push(fig);
    });
  }

  function buildChips() {
    const all = { id: "all", label: "Tất cả", icon: "✨" };
    [all, ...CATEGORIES].forEach((c) => {
      const count = c.id === "all"
        ? FOODS.length
        : FOODS.filter((f) => f.categories.includes(c.id)).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.dataset.id = c.id;

      const label = document.createElement("span");
      label.textContent = `${c.icon} ${c.label}`;
      const badge = document.createElement("span");
      badge.className = "count";
      badge.textContent = count;

      btn.append(label, badge);
      btn.addEventListener("click", () => toggleCategory(c.id));
      els.chips.append(btn);
      chipButtons.push(btn);
    });
    updateChips();
  }

  function updateChips() {
    chipButtons.forEach((btn) => {
      const on = btn.dataset.id === "all" ? selected.size === 0 : selected.has(btn.dataset.id);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  function updatePoolInfo() {
    els.poolInfo.replaceChildren();
    if (!pool.length) {
      els.poolInfo.textContent = "Không có món nào để chọn 😢";
      return;
    }
    const b = document.createElement("b");
    b.textContent = pool.length;
    const labels = [...selected].map((id) => catById[id].label.toLowerCase()).join(", ");
    els.poolInfo.append(
      "Đang chọn ngẫu nhiên trong ",
      b,
      selected.size ? ` món (${labels})` : " món"
    );
  }

  /* ---------- Thể loại ---------- */
  function toggleCategory(id) {
    if (mode === "rolling") return;
    if (id === "all") selected.clear();
    else if (selected.has(id)) selected.delete(id);
    else selected.add(id);

    updateChips();
    rebuildPool();
    hideResult();
    startSlideshow();
  }

  function rebuildPool() {
    pool = FOODS
      .map((_, i) => i)
      .filter((i) => selected.size === 0 || FOODS[i].categories.some((c) => selected.has(c)));
    shuffle(pool);
    const k = pool.indexOf(activeIdx); // giữ nguyên ảnh đang xem nếu vẫn thuộc nhóm
    pos = k >= 0 ? k : 0;
    updatePoolInfo();
    els.spinBtn.disabled = !pool.length;
  }

  /* ---------- Banner slideshow ---------- */
  function show(i) {
    if (i === activeIdx) return;
    if (activeIdx >= 0) slides[activeIdx].classList.remove("active");
    if (i >= 0) slides[i].classList.add("active");
    activeIdx = i;
  }

  function restartProgress() {
    els.progress.classList.remove("run");
    void els.progress.offsetWidth; // reset animation
    els.progress.classList.add("run");
  }

  function startSlideshow() {
    stopSlideshow();
    mode = "slideshow";
    els.spinBtn.textContent = "Bấm đê";
    els.banner.classList.toggle("is-empty", !pool.length);
    els.banner.classList.toggle("single", pool.length === 1);
    if (!pool.length) { show(-1); return; }

    show(pool[pos]);
    if (pool.length > 1) {
      restartProgress();
      slideTimer = setInterval(nextSlide, SLIDE_MS);
    }
  }

  function stopSlideshow() {
    clearInterval(slideTimer);
    slideTimer = 0;
    els.progress.classList.remove("run");
  }

  function nextSlide() {
    pos = (pos + 1) % pool.length;
    show(pool[pos]);
    restartProgress();
  }

  /* ---------- Quay random ---------- */
  function pickWinner() {
    const candidates = pool.length > 1 ? pool.filter((i) => i !== lastWinner) : pool;
    return candidates[randInt(candidates.length)];
  }

  function setBusy(busy) {
    els.spinBtn.disabled = busy || !pool.length;
    chipButtons.forEach((b) => (b.disabled = busy));
  }

  function spin() {
    if (mode === "rolling" || !pool.length) return;
    stopSlideshow();
    hideResult();
    mode = "rolling";
    setBusy(true);
    els.spinBtn.textContent = "Đang chọn…";
    els.banner.classList.add("rolling");

    const winner = pickWinner();
    const steps = pool.length === 1 ? 1 : reduceMotion ? 8 : 22;
    let step = 0;

    const tick = () => {
      step++;
      if (step >= steps) {
        show(winner);
        finish(winner);
        return;
      }
      // ảnh tiếp theo: khác ảnh đang hiện, và khung cuối trước khi lộ kết quả không phải món thắng
      const avoid = new Set([activeIdx]);
      if (step === steps - 1) avoid.add(winner);
      let candidates = pool.filter((i) => !avoid.has(i));
      if (!candidates.length) candidates = pool.filter((i) => i !== winner);
      show(candidates[randInt(candidates.length)]);

      const t = step / steps;
      setTimeout(tick, 45 + Math.pow(t, 2.6) * 360); // chậm dần như vòng quay
    };
    tick();
  }

  function finish(winner) {
    els.banner.classList.remove("rolling");
    lastWinner = winner;
    pos = Math.max(0, pool.indexOf(winner));

    const food = FOODS[winner];
    els.resultName.textContent = food.name;
    renderTags(els.resultTags, food);

    els.banner.classList.remove("show-result");
    void els.banner.offsetWidth; // chạy lại hiệu ứng
    els.banner.classList.add("show-result");

    mode = "result";
    setBusy(false);
    els.spinBtn.textContent = "Bấm lại đê";
    Celebration.fire();
  }

  function hideResult() {
    els.banner.classList.remove("show-result");
  }

  function closeResult() {
    if (mode !== "result") return;
    hideResult();
    startSlideshow();
  }

  /* ---------- Sự kiện ---------- */
  els.spinBtn.addEventListener("click", spin);
  els.closeResult.addEventListener("click", closeResult);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeResult();
  });

  buildSlides();
  buildChips();
  rebuildPool();
  startSlideshow();
})();
