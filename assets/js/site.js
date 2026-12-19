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

  initializeReveal();
  loadSections();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, {once:true});
  } else {
    start();
  }
})();