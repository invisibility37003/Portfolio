/* ============================================================
   Roblox worlds & systems — reveals + screenshot viewer
   ============================================================ */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------
     Scroll reveals
     ------------------------------------------------------------ */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if (reveals.length) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
      );

      document.documentElement.classList.add("reveal-ready");
      reveals.forEach(function (el) {
        revealObserver.observe(el);
      });
    } else {
      reveals.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }
  }

  /* ------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------ */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbTitle = document.getElementById("lbTitle");
  var lbMeta = document.getElementById("lbMeta");
  var lbClose = lightbox ? lightbox.querySelector(".lb-close") : null;
  var lbPrev = lightbox ? lightbox.querySelector(".lb-prev") : null;
  var lbNext = lightbox ? lightbox.querySelector(".lb-next") : null;

  if (!lightbox || !lbImg) return;

  var triggers = [];
  var seen = Object.create(null);

  Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]")).forEach(function (trigger) {
    var key = trigger.getAttribute("data-full");
    if (!key || seen[key]) return;
    seen[key] = true;
    triggers.push(trigger);
  });

  var current = 0;
  var lastFocused = null;

  function triggerIndex(trigger) {
    var key = trigger.getAttribute("data-full");
    for (var i = 0; i < triggers.length; i++) {
      if (triggers[i].getAttribute("data-full") === key) return i;
    }
    return 0;
  }

  function render(index) {
    if (!triggers.length) return;

    current = (index + triggers.length) % triggers.length;
    var trigger = triggers[current];
    var source = trigger.querySelector("img");
    var full = trigger.getAttribute("data-full");

    lbImg.src = full || (source ? source.getAttribute("src") : "");
    lbImg.alt = (source && source.getAttribute("alt")) || "Screenshot";

    if (lbTitle) lbTitle.textContent = trigger.getAttribute("data-title") || "";
    if (lbMeta) lbMeta.textContent = trigger.getAttribute("data-meta") || "";
  }

  function openLightbox(index, opener) {
    lastFocused = opener || document.activeElement;
    render(index);

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");

    window.setTimeout(function () {
      if (lbClose) lbClose.focus();
    }, 40);
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    lbImg.removeAttribute("src");

    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openLightbox(triggerIndex(trigger), trigger);
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);

  if (lbPrev) {
    lbPrev.addEventListener("click", function () {
      render(current - 1);
    });
  }

  if (lbNext) {
    lbNext.addEventListener("click", function () {
      render(current + 1);
    });
  }

  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (event) {
    if (!lightbox.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      render(current - 1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      render(current + 1);
      return;
    }

    if (event.key === "Tab") {
      var focusable = [lbClose, lbPrev, lbNext].filter(Boolean);
      if (!focusable.length) return;

      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ------------------------------------------------------------
     Keep arrow keys from scrolling the page while viewing
     ------------------------------------------------------------ */
  document.addEventListener("keydown", function (event) {
    if (!lightbox.classList.contains("is-open")) return;
    if (event.key === " " || event.key === "PageDown" || event.key === "PageUp") {
      event.preventDefault();
    }
  });
})();
