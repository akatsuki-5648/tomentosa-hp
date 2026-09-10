/* SANSEI Paulownia Tomentosa — site.js
   ★依存0。①上部バーの透過→ガラス（02番）②全画面メニュー＋背景追従 ③ステージ（sticky背景の切替）
   ④出現 ⑤ヒーローの2D canvas（光の粒＝Lama Lama型の「描画と映像の重ね」）⑥NCCC注記の開閉 ⑦フォームの mailto（送信先は未接続・02番）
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

  /* ② 全画面メニュー ＋ 背景追従（項目にホバー／フォーカスで背景画像を差し替える） */
  const burger = $('.nav__burger'), menu = $('.menu');
  if (burger && menu) {
    const bgs = $$('.menu__bg img', menu);
    const show = id => bgs.forEach(im => im.classList.toggle('is-on', im.dataset.bg === id));
    burger.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open);
      menu.setAttribute('aria-hidden', !open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) show(bgs[0]?.dataset.bg);
    });
    $$('.menu__item', menu).forEach(a => {
      ['mouseenter', 'focus'].forEach(ev => a.addEventListener(ev, () => show(a.dataset.bg)));
    });
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) burger.click(); });
  }

  /* ③ ステージ：流れてくる .stage__step の data-bg に合わせて sticky 背景の figure を切り替える */
  $$('.stage').forEach(stage => {
    const figs = $$('.stage__bg figure', stage);
    const on = id => figs.forEach(f => f.classList.toggle('is-on', f.dataset.bg === id));
    const steps = $$('.stage__step', stage);
    if (figs.length) on(steps[0]?.dataset.bg || figs[0].dataset.bg);
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) on(e.target.dataset.bg); });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    steps.forEach(s => io.observe(s));
  });

  /* ④ 出現 */
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(el => ro.observe(el));

  /* ⑤ ヒーローの 2D canvas：光の粒（若葉色）。★WebGLではなく 2D（Rive/Lando 型）。reduce なら描かない */
  const cv = $('.hero__media canvas');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d'); let w, h, pts = [], raf;
    const size = () => { w = cv.width = cv.clientWidth * devicePixelRatio; h = cv.height = cv.clientHeight * devicePixelRatio; };
    const seed = () => { pts = Array.from({ length: Math.min(90, Math.floor(w / 22)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.6 + .4) * devicePixelRatio, vx: (Math.random() - .5) * .15, vy: -(Math.random() * .25 + .08), a: Math.random() })); };
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      pts.forEach(p => {
        p.x += p.vx * devicePixelRatio; p.y += p.vy * devicePixelRatio; p.a += .01;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        const al = (Math.sin(p.a) + 1) / 2 * .55 + .1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(143,207,139,${al})`; ctx.fill();
      });
      raf = requestAnimationFrame(tick);
    };
    size(); seed(); tick();
    addEventListener('resize', () => { cancelAnimationFrame(raf); size(); seed(); tick(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else tick(); });
  }

  /* ⑥ NCCC 注記：見出しで開閉（★文面は隠さない＝初期は開いた状態。閉じても見出しと日付は残る） */
  $$('.nccc-notice-2026').forEach(n => {
    const head = $('.nccc-notice-2026__head', n), tgl = $('.tgl', head);
    if (!head) return;
    head.addEventListener('click', () => {
      const c = n.dataset.collapsed === '1' ? '0' : '1';
      n.dataset.collapsed = c; if (tgl) tgl.textContent = c === '1' ? '開く' : '閉じる';
    });
  });

  /* ⑦ フォーム：送信先は未接続（02番 §5）。内容を mailto に組み立てる。★宛先は確定後に差し替え */
  $$('form[data-mailto]').forEach(f => {
    f.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(f); let body = '';
      d.forEach((v, k) => { body += `${k}: ${v}\n`; });
      location.href = `mailto:${f.dataset.mailto}?subject=${encodeURIComponent(f.dataset.subject || 'お問い合わせ')}&body=${encodeURIComponent(body)}`;
      const ok = $('.form__ok', f); if (ok) ok.hidden = false;
    });
  });

  /* 動画：画面外では止める（重さ対策） */
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: .1 });
  $$('video[autoplay]').forEach(v => vio.observe(v));
})();
