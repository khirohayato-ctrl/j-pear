/* =========================================================
   J-pear 共通スクリプト（完成版）
   ・外部リンクの target="_blank" / rel="noopener noreferrer" 保証
   ・絵とボタンの認証（時計ボタンを押すと認証完了）
   ・お問い合わせフォームのバリデーションと Google Apps Script 送信
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  // 1. 外部リンク（http/httpsで始まり自サイト以外）の安全設定
  var links = document.querySelectorAll("a[href]");
  links.forEach(function (link) {
    var href = link.getAttribute("href");
    if (!href) return;
    var isExternalHttp =
      (href.indexOf("http://") === 0 || href.indexOf("https://") === 0) &&
      href.indexOf("khirohayato-ctrl.github.io/j-pear") === -1;

    if (isExternalHttp) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    }
  });

  // 2. 絵とボタン認証の制御
  var verifyButtons = document.querySelectorAll(".verify-choice-btn");
  var humanVerifiedInput = document.getElementById("humanVerified");
  var verifyMessage = document.getElementById("verifyMessage");

  verifyButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var choice = btn.getAttribute("data-choice");

      verifyButtons.forEach(function (b) {
        b.style.backgroundColor = "#ffffff";
        b.style.color = "#223046";
        b.style.borderColor = "#b8c7da";
      });

      if (choice === "clock") {
        btn.style.backgroundColor = "#162844";
        btn.style.color = "#ffffff";
        btn.style.borderColor = "#162844";
        if (humanVerifiedInput) {
          humanVerifiedInput.value = "verified_clock";
        }
        if (verifyMessage) {
          verifyMessage.style.color = "#155736";
          verifyMessage.textContent = "認証が完了しました（時計を確認）。";
        }
      } else {
        btn.style.backgroundColor = "#fdecea";
        btn.style.color = "#8a1f17";
        btn.style.borderColor = "#e09b93";
        if (humanVerifiedInput) {
          humanVerifiedInput.value = "";
        }
        if (verifyMessage) {
          verifyMessage.style.color = "#8a1f17";
          verifyMessage.textContent = "別の絵が選択されています。「🕒 時計」のボタンを押してください。";
        }
      }
    });
  });

  // 3. お問い合わせフォーム送信処理
  var form = document.getElementById("jpearContactForm");
  var submitBtn = document.getElementById("submitBtn");
  var statusBox = document.getElementById("formStatus");

  function showStatus(type, text) {
    if (!statusBox) return;
    statusBox.className = "form-status is-visible form-status--" + type;
    statusBox.textContent = text;
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var company = document.getElementById("company");
      var name = document.getElementById("name");
      var role = document.getElementById("role");
      var email = document.getElementById("email");
      var phone = document.getElementById("phone");
      var message = document.getElementById("message");

      if (!company || !company.value.trim()) {
        showStatus("error", "会社名を入力してください。");
        if (company) company.focus();
        return;
      }
      if (!name || !name.value.trim()) {
        showStatus("error", "お名前を入力してください。");
        if (name) name.focus();
        return;
      }
      if (!role || !role.value.trim()) {
        showStatus("error", "役職を入力してください。");
        if (role) role.focus();
        return;
      }
      if (!email || !email.value.trim() || email.value.indexOf("@") === -1) {
        showStatus("error", "有効なメールアドレスを入力してください。");
        if (email) email.focus();
        return;
      }
      if (!message || !message.value.trim()) {
        showStatus("error", "相談内容を入力してください。");
        if (message) message.focus();
        return;
      }
      if (!humanVerifiedInput || humanVerifiedInput.value !== "verified_clock") {
        showStatus("error", "スパム・不正送信防止のため、「🕒 時計」のボタンを押して認証を完了してください。");
        return;
      }

      var checkedTopics = [];
      var checkboxes = form.querySelectorAll('input[name="topics[]"]:checked');
      checkboxes.forEach(function (cb) {
        checkedTopics.push(cb.value);
      });

      var params = new URLSearchParams();
      params.append("company", company.value.trim());
      params.append("name", name.value.trim());
      params.append("role", role.value.trim());
      params.append("email", email.value.trim());
      params.append("phone", phone ? phone.value.trim() : "");
      params.append("topics", checkedTopics.join("、"));
      params.append("message", message.value.trim());
      params.append("pageUrl", window.location.href);
      params.append("submittedAt", new Date().toISOString());

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "送信中...";
      }

      var endpoint = form.getAttribute("action");

      fetch(endpoint, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
        },
        body: params.toString()
      })
        .then(function () {
          showStatus(
            "success",
            "お問い合わせを受け付けました。内容を確認のうえ、担当者よりご連絡いたします。"
          );
          form.reset();
          if (humanVerifiedInput) humanVerifiedInput.value = "";
          if (verifyMessage) verifyMessage.textContent = "";
          verifyButtons.forEach(function (b) {
            b.style.backgroundColor = "#ffffff";
            b.style.color = "#223046";
            b.style.borderColor = "#b8c7da";
          });
        })
        .catch(function () {
          showStatus(
            "error",
            "送信処理中に通信エラーが発生しました。時間をおいて再度お試しください。"
          );
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "送信する";
          }
        });
    });
  }
});
