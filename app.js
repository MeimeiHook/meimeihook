(function () {
  "use strict";
  var toast = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 5200);
  }
  function friendlyError(body, status) {
    if (status === 404 || status === 405 || status === 503) return "Checkout isn't open yet - join our Discord for access in the meantime.";
    if (body && typeof body.error === "string") {
      if (/not configured|missing|unavailable|not open/i.test(body.error)) return "Checkout opens very soon - join our Discord for access in the meantime.";
      if (body.error.length < 140) return body.error;
    }
    return "Checkout isn't available right now - please try again shortly or join our Discord.";
  }
  document.querySelectorAll("[data-plan]:not([disabled])").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var plan = btn.getAttribute("data-plan");
      var original = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Opening checkout...";
      fetch("api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan })
      }).then(function (r) {
        return r.text().then(function (t) {
          var j = null;
          try { j = JSON.parse(t); } catch (e) {}
          return { ok: r.ok, status: r.status, body: j };
        });
      }).then(function (res) {
        if (res.ok && res.body && res.body.url) { window.location.href = res.body.url; return; }
        btn.disabled = false; btn.textContent = original;
        showToast(friendlyError(res.body, res.status));
      }).catch(function () {
        btn.disabled = false; btn.textContent = original;
        showToast("Could not reach checkout. Check your connection and try again.");
      });
    });
  });
  var reveal = document.querySelectorAll(".feature, .price, .shot, .faq details");
  if ("IntersectionObserver" in window) {
    reveal.forEach(function (el) { el.style.opacity = "0"; el.style.transform = "translateY(10px)"; el.style.transition = "opacity .5s ease, transform .5s ease"; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.style.opacity = "1"; e.target.style.transform = "none"; io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveal.forEach(function (el) { io.observe(el); });
  }
})();
