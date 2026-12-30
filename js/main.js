(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = document.body.dataset.page;

  /* ---------- ШАПКА, ШТОРКА, КУРСОР ---------- */
  const nav = [
    ["index.html", "Главная", "home"],
    ["works.html", "Работы", "works"],
    ["about.html", "Обо мне", "about"],
  ];
  document.body.insertAdjacentHTML("afterbegin", `
    <header class="header">
      <nav class="nav" id="nav">${nav.map(([h, t, k]) =>
        `<a href="${h}" class="${page === k || (page === "case" && k === "works") ? "active" : ""}">${t}</a>`).join("")}
      </nav>
      <a href="index.html" class="logo">${SITE.name}</a>
      <a href="#contact" data-scroll class="header-cta">Связаться</a>
      <button class="menu-btn" aria-label="Меню" aria-expanded="false" aria-controls="nav"><i></i><i></i></button>
    </header>
    <div class="curtain"><span></span><span></span><span></span><span></span><span></span><b class="curtain-label" aria-hidden="true"></b></div>
    <div class="cursor"></div>`);

  // мобильное меню: открыть, закрыть по ссылке, по Esc и при росте окна
  const mbtn = $(".menu-btn");
  const setMenu = o => {
    document.body.classList.toggle("menu-open", o);
    mbtn.setAttribute("aria-expanded", String(o));
    mbtn.setAttribute("aria-label", o ? "Закрыть меню" : "Меню");
  };
  mbtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $("#nav").addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  matchMedia("(min-width: 861px)").addEventListener("change", () => setMenu(false));

  const curtain = $(".curtain");
  const label = $(".curtain-label");
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const entering = sessionStorage.getItem("tr") === "1";
  sessionStorage.removeItem("tr");

  function start() {
    $$(".hero, .page-hero, .case-hero").forEach(e => e.classList.add("in"));
    document.body.classList.add("loaded");
  }
  if (entering) {
    label.textContent = sessionStorage.getItem("trl") || "";
    curtain.classList.add("enter");
    document.documentElement.classList.remove("tr");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      curtain.classList.remove("enter");
      curtain.classList.add("leave");
      setTimeout(start, 350);
      setTimeout(() => curtain.classList.remove("leave"), 1400);
    }));
  } else {
    document.documentElement.classList.remove("tr");
    setTimeout(start, 150);
  }

  // переход по внутренним ссылкам
  document.addEventListener("click", e => {
    const a = e.target.closest("a");
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href) return;
    if (a.hasAttribute("data-scroll") || href.startsWith("#")) {
      if (href.length > 1 && $(href)) { e.preventDefault(); $(href).scrollIntoView({ behavior: "smooth" }); }
      return;
    }
    if (a.target === "_blank" || /^(https?:|mailto:|tel:)/.test(href)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (href.split("?")[0] === location.pathname.split("/").pop() && !href.includes("?")) { e.preventDefault(); return; }
    e.preventDefault();
    if (RM) { location.href = href; return; }
    // на шторке пишем, куда идём: переход несёт смысл, а не просто красоту
    const pages = { "works.html": "Работы", "about.html": "Обо мне", "index.html": "Главная" };
    const src = a.dataset.label || pages[href] || (a.querySelector("h3, h2, .t") || a).textContent;
    const name = src.trim().replace(/\s*[→↗]\s*$/, "").slice(0, 28);
    label.textContent = name;
    sessionStorage.setItem("trl", name);
    curtain.classList.remove("leave");
    curtain.classList.add("cover");
    sessionStorage.setItem("tr", "1");
    setTimeout(() => (location.href = href), 700);
  });
  window.addEventListener("pageshow", e => {
    if (e.persisted) { curtain.classList.remove("cover"); start(); }
  });

  /* ---------- КУРСОР ---------- */
  const cur = $(".cursor");
  if (matchMedia("(hover:hover)").matches) {
    document.body.classList.add("has-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; });
    (function loop() {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      cur.style.left = cx + "px"; cur.style.top = cy + "px";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", e => {
      cur.classList.toggle("big", !!e.target.closest(".case, .next-case"));
    });
  }

  /* ---------- ДАННЫЕ ---------- */
  const art = c => `style="--c1:${c.c1};--c2:${c.c2};--c3:${c.c3}"`;
  const card = (c, i) => `
    <a class="case reveal" data-cat="${c.category}" href="case.html?id=${c.id}" ${art(c)}>
      <div class="case-media">
        ${c.cover ? `<img src="${c.cover}" alt="${c.title}" loading="lazy">` : `<div class="case-art"></div>`}
        <div class="case-num">${String(i + 1).padStart(2, "0")}</div>
        ${c.note ? `<div class="note">${c.note}</div>` : ""}
      </div>
      <div class="case-info"><div><h3>${c.title}</h3><span>${c.category} · ${c.year}</span></div><span class="pill">Смотреть</span></div>
    </a>`;

  // текстовые подстановки
  $$("[data-site]").forEach(el => (el.textContent = SITE[el.dataset.site]));
  $$("[data-mail]").forEach(el => { el.href = "mailto:" + SITE.email; el.textContent = el.dataset.mail === "text" ? SITE.email : el.textContent; });

  // портрет: если файла нет — красивая заглушка
  $$(".portrait").forEach(p => {
    p.innerHTML = `<div class="ph"><div><b>${SITE.name[0]}</b>Здесь будет<br>твоё фото</div></div>`;
    const img = new Image();
    img.alt = SITE.name;
    img.onload = () => { p.innerHTML = ""; p.appendChild(img); };
    img.src = SITE.photo;
  });

  // бегущая строка
  const mq = $(".marquee-track");
  if (mq) {
    const set = SITE.marquee.map(t => `<span>${t}</span><span>✦</span>`).join("");
    mq.innerHTML = set.repeat(4);
  }

  // кейсы на главной / странице работ
  const grid = $("#cases");
  if (grid) {
    const list = page === "home" ? CASES.slice(0, 6) : CASES;
    if (page === "home") {
      const rows = list.slice(1, 4).map((c, i) => `<a class="row reveal" href="case.html?id=${c.id}"><span class="n">${String(i + 2).padStart(2, "0")}</span><span class="t">${c.title}</span><span class="m">${c.category} · ${c.note || c.year}</span><span class="go">→</span></a>`).join("");
      grid.innerHTML = `<div class="feat-main">${card(list[0], 0)}</div><div class="feat-list">${rows}</div>`;
    } else grid.innerHTML = list.map(card).join("");
    if (grid.classList.contains("rail")) {
      const band = grid.parentElement;
      band.insertAdjacentHTML("beforeend", `<button class="rail-btn prev" aria-label="Назад">←</button><button class="rail-btn next" aria-label="Вперёд">→</button>`);
      const step = () => (grid.querySelector(".case")?.offsetWidth || 300) + 30;
      $(".rail-btn.prev", band).onclick = () => grid.scrollBy({ left: -step(), behavior: "smooth" });
      $(".rail-btn.next", band).onclick = () => grid.scrollBy({ left: step(), behavior: "smooth" });
    }
  }

    // огромное слово над футером
  const ft = $(".footer");
  if (ft) ft.insertAdjacentHTML("beforebegin", `<div class="wordmark"><span>${SITE.wordmark}</span></div>`);

  // фильтры
  const fl = $(".filters");
  if (fl) {
    const cats = ["Все", ...new Set(CASES.map(c => c.category))];
    fl.innerHTML = cats.map((c, i) => `<button class="chip ${i ? "" : "active"}" data-f="${c}" aria-pressed="${i ? "false" : "true"}">${c}</button>`).join("");
    fl.addEventListener("click", e => {
      const b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", fl).forEach(x => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      $$("#cases .case").forEach(c => c.classList.toggle("hide", b.dataset.f !== "Все" && c.dataset.cat !== b.dataset.f));
    });
  }

  // «Обо мне»
  const ab = $("#about-text");
  if (ab) ab.innerHTML = `<h2 class="serif">${SITE.aboutTitle}</h2>` + SITE.about.map(p => `<p>${p}</p>`).join("");
  const sk = $("#skills"); if (sk) sk.innerHTML = SITE.skills.map(s => `<span>${s}</span>`).join("");
  const tl = $("#timeline"); if (tl) tl.innerHTML = SITE.timeline.map(t => `<div><b>${t.y}</b><span>${t.t}</span></div>`).join("");
  const st = $("#stats"); if (st) st.innerHTML = SITE.stats.map(s => `<div class="stat reveal"><b data-count="${s.n}">${s.n}</b><span>${s.t}</span></div>`).join("");

  // страница кейса
  if (page === "case") {
    const id = new URLSearchParams(location.search).get("id");
    const i = Math.max(0, CASES.findIndex(c => c.id === id));
    const c = CASES[i], next = CASES[(i + 1) % CASES.length];
    document.title = `${c.title} — ${SITE.name}`;
    $("#case").innerHTML = `
      <section class="case-hero">
        <div class="eyebrow">${c.category} — ${c.year}</div>
        <h1 class="serif" style="margin-top:22px"><span class="line"><span>${c.title}</span></span></h1>
      </section>
      <div class="case-meta">
        <div><small>Клиент</small><b>${c.client}</b></div>
        <div><small>Роль</small><b>${c.role}</b></div>
        <div><small>Категория</small><b>${c.category}</b></div>
        <div><small>Год</small><b>${c.year}</b></div>
      </div>
      <div class="case-cover reveal" ${art(c)}>${c.cover ? `<img src="${c.cover}" alt="${c.title}">` : `<div class="case-art"></div>`}</div>
      <section class="case-body">
        <div class="reveal"><div class="eyebrow">Обзор</div><h3 style="margin-top:10px">${c.intro}</h3></div>
        <div>
          <div class="reveal"><div class="eyebrow">Задача</div><p style="margin:8px 0 40px">${c.task}</p></div>
          <div class="reveal"><div class="eyebrow">Процесс</div><p style="margin:8px 0 40px">${c.process}</p></div>
          <div class="reveal"><div class="eyebrow">Результат</div><p style="margin:8px 0 0">${c.result}</p></div>
        </div>
      </section>
      <section class="case-gallery">
        ${(c.gallery.length ? c.gallery : [null, null, null]).map(g =>
          `<figure class="reveal" ${art(c)}>${g ? `<img src="${g}" alt="" loading="lazy">` : `<div class="case-art"></div>`}</figure>`).join("")}
      </section>
      <a class="next-case" href="case.html?id=${next.id}" ${art(next)}>
        <div class="eyebrow">Следующий кейс</div>
        <h2 class="serif"><em>${next.title}</em> →</h2>
      </a>`;
  }

  // соцсети + футер
  $$("[data-socials]").forEach(el => (el.innerHTML = SITE.socials.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join("")));
  $$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- АНИМАЦИИ ПРИ СКРОЛЛЕ ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    const n = $("[data-count]", e.target) || (e.target.matches("[data-count]") ? e.target : null);
    if (n) count(n);
    io.unobserve(e.target);
  }), { threshold: 0.15 });
  const observe = () => $$(".reveal, .line-group").forEach(el => io.observe(el));
  observe();
  // разные задержки для соседних карточек
  $$(".reveal").forEach((el, i) => (el.style.transitionDelay = (i % 4) * 0.04 + "s"));

  function count(el) {
    const m = el.dataset.count.match(/^(\d+)(.*)$/); if (!m) return;
    const end = +m[1], t0 = performance.now();
    (function tick(t) {
      const p = Math.min((t - t0) / 1600, 1), v = Math.round(end * (1 - Math.pow(1 - p, 4)));
      el.textContent = v + m[2];
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  // параллакс фото
  const pw = $(".portrait-wrap");
  if (pw && page === "home" && !RM) {
    addEventListener("scroll", () => { pw.style.transform = `translateY(${scrollY * -0.08}px)`; }, { passive: true });
  }

  // магнитные кнопки
  if (!RM && matchMedia("(hover:hover)").matches) $$(".btn, .header-cta").forEach(b => {
    b.addEventListener("mousemove", e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    b.addEventListener("mouseleave", () => (b.style.transform = ""));
  });
})();

// форма на главной: открывает письмо Асеме с адресом посетителя
(function(){
  const f = document.getElementById("hvForm"); if (!f) return;
  f.addEventListener("submit", e => {
    e.preventDefault();
    const v = document.getElementById("hvEmail").value.trim();
    if (v) location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent("Сообщение с портфолио") + "&body=" + encodeURIComponent("Здравствуйте! Мой email для связи: " + v);
  });
})();

// бегущие строки главной: двигаются при прокрутке
(function(){
  const r1 = document.getElementById("row1"), r2 = document.getElementById("row2");
  if (!r1 || !r2) return;
  [r1, r2].forEach(r => { const t = r.dataset.text + " "; r.textContent = t.repeat(8); });
  const sec = document.getElementById("fits");
  const m = (a, b) => ((a % b) + b) % b;
  function tick(){
    const top = sec.getBoundingClientRect().top;
    const w1 = r1.scrollWidth / 8, w2 = r2.scrollWidth / 8, d = -top * 0.45 + performance.now() * 0.03;
    r1.style.transform = `translate3d(${m(d, w1) - w1}px,0,0)`;
    r2.style.transform = `translate3d(${-m(d, w2)}px,0,0)`;
    requestAnimationFrame(tick);
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) tick();
})();
