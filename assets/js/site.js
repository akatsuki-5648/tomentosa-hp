/* SANSEI Paulownia Tomentosa — site.js（v3.1・2026-09-10）
   ★依存0。①上部バーの透過→ガラス ②全画面メニュー＋背景追従 ③ステージ（sticky背景の切替・.stage--split も同じ）
   ④出現 ⑤粒子 canvas（[data-particles]＝ヒーローと .field） ⑥NCCC注記の開閉 ⑦ホバー一覧（隣の縦枠が替わる）
   ⑧パネル（E/S/G・タップで開く） ⑨フォームの mailto（送信先は未接続・02番） ⑩画面外の動画停止 ⑪地図（Leaflet・植林プロジェクト頁だけ）
   ★数字は HTML に実値で書いてある（JSカウントアップに頼らない＝WeGrow の静的HTMLが空だった件・親台帳 2-2）。 */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ① 上部バー：スクロール検知で透過 → クリームのガラス */
  const nav = $('.nav');
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* スクロール進捗（animation-timeline 非対応ブラウザの代替） */
  const prog = $('.progress');
  if (prog && !CSS.supports('animation-timeline: scroll()')) {
    const upd = () => { const h = document.documentElement; prog.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight) || 0})`; };
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* 共通：data-bg の一致で .is-on を付け替える */
  const swapper = imgs => id => imgs.forEach(im => im.classList.toggle('is-on', im.dataset.bg === id));

  /* ② 全画面メニュー ＋ 背景追従 */
  const burger = $('.nav__burger'), menu = $('.menu');
  if (burger && menu) {
    const show = swapper($$('.menu__bg img', menu));
    burger.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open);
      menu.setAttribute('aria-hidden', !open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) show($('.menu__item', menu)?.dataset.bg);
    });
    $$('.menu__item', menu).forEach(a => ['mouseenter', 'focus'].forEach(ev => a.addEventListener(ev, () => show(a.dataset.bg))));
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) burger.click(); });
  }

  /* ③ ステージ：流れてくる .stage__step の data-bg に合わせて sticky 背景の figure を切り替える */
  $$('.stage').forEach(stage => {
    const on = swapper($$('.stage__bg figure', stage));
    const steps = $$('.stage__step', stage);
    on(steps[0]?.dataset.bg);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) on(e.target.dataset.bg); }), { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    steps.forEach(s => io.observe(s));
  });

  /* ④ 出現（.reveal と .bars） */
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal, .bars').forEach(el => ro.observe(el));

  /* ⑤ 粒子 canvas：若葉色の光の粒。★WebGLではなく 2D。reduce なら描かない。画面外・非表示では止める */
  const particles = cv => {
    const ctx = cv.getContext('2d'); let w, h, pts = [], raf = 0, live = false;
    const size = () => { w = cv.width = Math.max(1, cv.clientWidth * devicePixelRatio); h = cv.height = Math.max(1, cv.clientHeight * devicePixelRatio); };
    const seed = () => { pts = Array.from({ length: Math.min(90, Math.floor(w / 22)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.6 + .4) * devicePixelRatio, vx: (Math.random() - .5) * .15, vy: -(Math.random() * .25 + .08), a: Math.random() })); };
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      pts.forEach(p => {
        p.x += p.vx * devicePixelRatio; p.y += p.vy * devicePixelRatio; p.a += .01;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        const al = (Math.sin(p.a) + 1) / 2 * .55 + .1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(143,207,139,${al})`; ctx.fill();
      });
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!live) { live = true; tick(); } };
    const stop = () => { live = false; cancelAnimationFrame(raf); };
    size(); seed();
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? start() : stop()), { threshold: 0 }).observe(cv);
    addEventListener('resize', () => { size(); seed(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  };
  if (!reduce) $$('canvas[data-particles]').forEach(particles);

  /* ⑥ NCCC 注記：見出しで開閉（★文面は隠さない＝初期は開いた状態。閉じても見出しと日付は残る） */
  $$('.nccc-notice-2026').forEach(n => {
    const head = $('.nccc-notice-2026__head', n), tgl = $('.tgl', head);
    if (!head) return;
    head.addEventListener('click', () => { const c = n.dataset.collapsed === '1' ? '0' : '1'; n.dataset.collapsed = c; if (tgl) tgl.textContent = c === '1' ? '開く' : '閉じる'; });
  });

  /* ⑦ ホバー一覧：項目に触れると隣の縦枠の写真が替わる（mount／Cuberto 型） */
  $$('.hoverlist').forEach(hl => {
    const show = swapper($$('.hoverlist__preview img', hl));
    const items = $$('.hoverlist__item', hl);
    show(items[0]?.dataset.bg);
    items.forEach(a => ['mouseenter', 'focus'].forEach(ev => a.addEventListener(ev, () => show(a.dataset.bg))));
  });

  /* ⑧ パネル（E／S／G）：ホバーはCSS。タップ端末は click で開く */
  $$('.panels').forEach(ps => $$('.panel', ps).forEach(p => p.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const open = p.classList.contains('is-open');
    $$('.panel', ps).forEach(q => q.classList.remove('is-open'));
    if (!open) p.classList.add('is-open');
  })));

  /* ⑨ フォーム：送信先は未接続（02番 §5）。内容を mailto に組み立てる。★宛先は確定後に差し替え */
  $$('form[data-mailto]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(f); let body = '';
    d.forEach((v, k) => { body += `${k}: ${v}\n`; });
    location.href = `mailto:${f.dataset.mailto}?subject=${encodeURIComponent(f.dataset.subject || 'お問い合わせ')}&body=${encodeURIComponent(body)}`;
    const ok = $('.form__ok', f); if (ok) ok.hidden = false;
  }));

  /* ⑩ 動画：画面外では止める（重さ対策） */
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: .1 });
  $$('video[autoplay]').forEach(v => vio.observe(v));

  /* ⑪ 地図：Leaflet ＋ OpenStreetMap（APIキー不要・v2 の④をそのまま。ページに leaflet.js がある時だけ動く） */
  const maps = $$('.map__el[data-lat]');
  if (maps.length && window.L) {
    maps.forEach(el => {
      const lat = +el.dataset.lat, lng = +el.dataset.lng, label = el.dataset.label || '';
      const map = L.map(el, { scrollWheelZoom: true }).setView([lat, lng], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19 }).addTo(map);
      L.marker([lat, lng]).addTo(map).bindPopup(label).openPopup();
      /* CSS Grid 内で初期化すると高さ0で確定して地図が出ない既知の問題（v2 9b3e83b）→ 複数回 invalidateSize */
      [100, 500, 1500].forEach(ms => setTimeout(() => map.invalidateSize(), ms));
    });
  }
})();
