/* SANSEI PAULOWNIA TOMENTOSA ── 型（2026-12-02）。ほかの読み込みは無し
   ①メニューの開け閉め ②ヘッダーの影 ③出る時の動き ④施設の写真の切り替え（押した写真を大きい所に出す） */
(function () {
  var root = document.querySelector(".spt");
  if (!root) return;

  var btn = root.querySelector(".menu-btn");
  var panel = root.querySelector(".menu-panel");
  var headEl = root.querySelector(".site-head");
  function setMenu(open) {
    // ヘッダーの下端を測って、メニューの1行目が隠れないようにする（上に型の帯や WP の管理バーがあっても）
    if (open && panel && headEl) panel.style.paddingTop = Math.round(headEl.getBoundingClientRect().bottom + 24) + "px";
    root.classList.toggle("menu-open", open);
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (panel) panel.setAttribute("aria-hidden", open ? "false" : "true");
    document.documentElement.style.overflow = open ? "hidden" : "";
  }
  if (btn) btn.addEventListener("click", function () { setMenu(!root.classList.contains("menu-open")); });
  if (panel) panel.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  var head = root.querySelector(".site-head");
  function onScroll() { if (head) head.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var items = root.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  root.querySelectorAll("[data-gallery]").forEach(function (g) {
    var stage = g.querySelector(".stage img");
    var cap = g.querySelector(".stage .ph-cap");
    g.querySelectorAll(".thumbs button").forEach(function (b) {
      b.addEventListener("click", function () {
        stage.src = b.dataset.m;
        stage.srcset = b.dataset.m + " 820w, " + b.dataset.l + " 1600w";
        stage.alt = b.dataset.alt;
        if (cap) cap.textContent = b.dataset.alt;
        g.querySelectorAll(".thumbs button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
    });
  });
})();
