(() => {
  const start = () => {
  const pages = [
    ["02-concept.html","concept"],
    ["03-management-issues.html","issues"],
    ["04-advisory-services.html","services"],
    ["05-consultation-flow.html","flow"],
    ["06-profile.html","profile"],
    ["07-faq.html","faq"],
    ["08-contact.html","contact"]
  ];

  const menu = document.getElementById("mainNav");
  const toggle = document.getElementById("menuToggle");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const opened = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(opened));
    });
    menu.addEventListener("click", event => {
      if (event.target.closest("a")) {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded","false");
      }
    });
  }

  async function loadSections() {
    const host = document.getElementById("pageSections");
    if (!host) return;
    if (host.querySelector(".content-section")) {
      initializeReveal();
      initializeContactForm();
      return;
    }
    try {
      const fragments = await Promise.all(pages.map(async ([url]) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`ページを読み込めません: ${url}`);
        return response.text();
      }));
      host.innerHTML = fragments.join("\n");
      initializeReveal();
      initializeContactForm();
    } catch (error) {
      host.innerHTML = '<div class="loading-state">ページの読み込みに失敗しました。GitHub Pages上で公開されているか、ファイル名とフォルダ構成をご確認ください。</div>';
      console.error(error);
    }
  }

  function initializeReveal() {
    const items = [...document.querySelectorAll(".reveal:not([data-reveal-ready])")];
    if (!items.length) return;
    items.forEach(item => { item.dataset.revealReady = "1"; });
    if (!("IntersectionObserver" in window)) {
      items.forEach(item => item.classList.add("visible"));
      return;
    }
    items.forEach((item, index) => {
      item.style.transitionDelay = `${(index % 4) * 90}ms`;
      // 画面より下のものだけ隠して浮き上がらせる。JSが動かない場合は文字が最初から見える。
      if (item.getBoundingClientRect().top >= window.innerHeight * 0.88) {
        item.classList.add("armed");
      } else {
        item.classList.add("visible");
      }
    });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0.05, rootMargin: "0px 0px -12% 0px"});
    items.forEach(item => observer.observe(item));
    // failsafe: スクロール位置で定期確認し、画面内・近く・通り過ぎた文字は必ず表示
    const checkVisible = () => items.forEach(item => { const r=item.getBoundingClientRect(); if (r.bottom < 0 || r.top < window.innerHeight * 0.88) item.classList.add("visible"); });
    window.addEventListener("scroll", checkVisible, {passive:true});
    window.addEventListener("resize", checkVisible);
    setInterval(checkVisible, 700);
    setTimeout(checkVisible, 300);
  }

  function initializeContactForm() {
    const form = document.getElementById("jpearContactForm");
    if (!form) return;
    const status = document.getElementById("formStatus");
    const endpoint = "https://script.google.com/macros/s/AKfycbwTvhpYDbP7W_FGgsh7VxjfdCVhQpMF0nz7csRcLDoxDFT6I7zQ92aOTDilZi_oBVxYIw/exec";
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      if (document.getElementById("website-hp")?.value.trim()) return;
      if (!document.getElementById("robot-check")?.checked) {
        status.textContent = "送信前に確認チェックを入れてください。";
        status.style.color = "#b42318";
        return;
      }
      const data = new FormData(form);
      const payload = Object.fromEntries(["companyName","personName","roleTitle","senderEmail","phoneNumber","consultationField","inquiryMessage"].map(key => [key, String(data.get(key) || "").trim()]));
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      status.textContent = "送信しています。しばらくお待ちください…";
      status.style.color = "#536174";
      try {
        await fetch(endpoint, {method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)});
        status.textContent = "送信処理を受け付けました。ありがとうございます。";
        status.style.color = "#18794e";
        form.reset();
      } catch (error) {
        status.textContent = "送信中にエラーが発生しました。時間をおいて再度お試しください。";
        status.style.color = "#b42318";
      } finally {
        button.disabled = false;
      }
    });
  }


  function initializeArticles() {
    const stage = document.getElementById("articleStage");
    if (!stage) return;
    const cards = [...stage.querySelectorAll(".article-card")];
    const dotsHost = document.getElementById("articleDots");
    const reader = document.getElementById("articleReader");
    const articleCards = cards.filter(c => c.dataset.articleId);
    let active = Math.max(0, articleCards.length - 1); // 最初は一番新しい記事を真ん中に
    let timer = null;
    const visible = () => cards.filter(c => !c.classList.contains("is-hidden"));
    function layout() {
      const list = visible();
      active = Math.max(0, Math.min(active, list.length - 1));
      list.forEach((card, i) => {
        const off = i - active;
        const rot = off === 0 ? 0 : (off < 0 ? 42 : -42);
        const scale = off === 0 ? 1 : Math.max(.72, 1 - Math.abs(off) * .13);
        card.style.transform = `translateX(calc(-50% + ${off * 58}%)) rotateY(${rot}deg) scale(${scale})`;
        card.style.zIndex = String(20 - Math.abs(off));
        card.style.opacity = Math.abs(off) > 2 ? "0" : (off === 0 ? "1" : ".82");
        card.style.pointerEvents = Math.abs(off) > 2 ? "none" : "auto";
      });
      dotsHost.innerHTML = list.map((_, i) => `<span class="${i === active ? "is-active" : ""}"></span>`).join("");
    }
    function go(delta, wrap=false) {
      const list = visible();
      active += delta;
      if (wrap && active >= list.length) active = 0;
      active = Math.max(0, Math.min(active, list.length - 1));
      layout();
    }
    function restartAuto() {
      clearInterval(timer);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = setInterval(() => { if (reader.hidden) go(1, true); }, 4500);
    }
    stage.querySelector(".article-prev").addEventListener("click", () => { go(-1); restartAuto(); });
    stage.querySelector(".article-next").addEventListener("click", () => { go(1); restartAuto(); });
    let startX = null;
    stage.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, {passive:true});
    stage.addEventListener("touchend", e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 42) { go(dx < 0 ? 1 : -1); restartAuto(); }
      startX = null;
    }, {passive:true});
    document.querySelectorAll("[data-article-filter]").forEach(btn => btn.addEventListener("click", () => {
      document.querySelectorAll("[data-article-filter]").forEach(b => b.classList.toggle("is-active", b === btn));
      const f = btn.dataset.articleFilter;
      cards.forEach(c => c.classList.toggle("is-hidden", f !== "すべて" && c.dataset.category !== f && !c.classList.contains("article-all")));
      const list = visible();
      active = Math.max(0, list.filter(c => c.dataset.articleId).length - 1);
      layout(); restartAuto();
    }));
    async function openReader(card) {
      const img = card.querySelector("img");
      const cover = document.getElementById("readerCover");
      cover.src = img ? img.src : "";
      cover.style.display = img ? "block" : "none";
      document.getElementById("readerMeta").textContent = card.querySelector(".article-meta")?.textContent || "note";
      document.getElementById("readerTitle").textContent = card.querySelector("strong").textContent;
      const bodyHost = document.getElementById("readerBody");
      bodyHost.innerHTML = "<p>読み込んでいます…</p>";
      reader.hidden = false;
      reader.querySelector(".article-reader-panel").scrollTop = 0;
      document.body.style.overflow = "hidden";
      const id = card.dataset.articleId;
      try {
        if (window.__ARTICLE_BODIES__ && window.__ARTICLE_BODIES__[id]) {
          bodyHost.innerHTML = window.__ARTICLE_BODIES__[id];
        } else {
          const res = await fetch(`assets/articles/${id}.html`);
          if (!res.ok) throw new Error("load failed");
          bodyHost.innerHTML = await res.text();
        }
      } catch (e) {
        bodyHost.innerHTML = "<p>全文を読み込めませんでした。下のリンクからnoteで読んでください。</p>";
      }
    }
    cards.forEach(card => card.addEventListener("click", event => {
      const list = visible();
      const idx = list.indexOf(card);
      if (idx !== active) { event.preventDefault(); active = idx; layout(); restartAuto(); return; }
      if (!card.dataset.articleId) return; // 「すべて見る」はnote一覧へ
      event.preventDefault();
      openReader(card);
    }));
    function closeReader() { reader.hidden = true; document.body.style.overflow = ""; }
    reader.querySelectorAll("[data-reader-close]").forEach(el => el.addEventListener("click", closeReader));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !reader.hidden) closeReader(); });
    layout(); restartAuto();
  }
  initializeArticles();
  initializeReveal();
  loadSections();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, {once:true});
  } else {
    start();
  }
})();