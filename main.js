/* ============================================================
   Owais Khan — landing page interactions
   Vanilla JS, no dependencies. Restrained, editorial motion.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Theme toggle (light/dark) ---------- */
  // Initial theme is set by an inline <head> script to avoid a flash.
  var themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var isDark = document.documentElement.getAttribute("data-theme") === "dark";
      var next = isDark ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------- Nav: scrolled state + mobile menu ---------- */
  var nav = document.getElementById("nav");
  var hamburger = document.getElementById("hamburger");
  var mobileMenu = document.getElementById("mobileMenu");

  function onScroll() {
    if (window.scrollY > 8) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeMobile() {
    hamburger.classList.remove("is-open");
    mobileMenu.classList.remove("is-open");
    hamburger.setAttribute("aria-expanded", "false");
  }
  hamburger.addEventListener("click", function () {
    var open = mobileMenu.classList.toggle("is-open");
    hamburger.classList.toggle("is-open", open);
    hamburger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.querySelectorAll("[data-nav-mobile]").forEach(function (a) {
    a.addEventListener("click", closeMobile);
  });

  /* ---------- Scroll reveal (staggered children) ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    // stagger siblings sharing a parent
    reveals.forEach(function (el) {
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(idx, 5) * 0.07 + "s";
      revObs.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Audience bars: animate width on scroll-in ---------- */
  var fills = document.querySelectorAll(".bar__fill");
  if ("IntersectionObserver" in window) {
    var barObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.style.width = (el.getAttribute("data-pct") || 0) + "%";
          barObs.unobserve(el);
        }
      });
    }, { threshold: 0.4 });
    fills.forEach(function (el) { barObs.observe(el); });
  } else {
    fills.forEach(function (el) { el.style.width = (el.getAttribute("data-pct") || 0) + "%"; });
  }

  /* ---------- Active-section highlighting in nav ---------- */
  var sectionIds = ["work", "audience", "for-hotels", "inquire"];
  var navLinks = {};
  document.querySelectorAll(".nav__links a[data-nav]").forEach(function (a) {
    navLinks[a.getAttribute("href").slice(1)] = a;
  });
  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          Object.keys(navLinks).forEach(function (k) { navLinks[k].classList.remove("is-active"); });
          var link = navLinks[entry.target.id];
          if (link) link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { secObs.observe(s); });
  }

  /* ---------- Inquiry form: client-side validation + success state ---------- */
  var form = document.getElementById("inquiryForm");
  var success = document.getElementById("formSuccess");

  function setError(field, msg) {
    field.classList.add("has-error");
    var slot = field.querySelector("[data-error]");
    if (slot) slot.textContent = msg;
  }
  function clearError(field) {
    field.classList.remove("has-error");
    var slot = field.querySelector("[data-error]");
    if (slot) slot.textContent = "";
  }
  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  function validate() {
    var ok = true;
    form.querySelectorAll(".field").forEach(function (field) {
      var input = field.querySelector("input, select");
      if (!input) return;
      clearError(field);
      var val = (input.value || "").trim();
      if (!val) {
        setError(field, "This field is required.");
        ok = false;
      } else if (input.type === "email" && !validEmail(val)) {
        setError(field, "Enter a valid email address.");
        ok = false;
      }
    });
    return ok;
  }

  if (form) {
    // clear errors as the user corrects
    form.querySelectorAll("input, select").forEach(function (input) {
      input.addEventListener("input", function () {
        clearError(input.closest(".field"));
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) {
        var firstErr = form.querySelector(".field.has-error input, .field.has-error select");
        if (firstErr) firstErr.focus();
        return;
      }

      var btn = form.querySelector(".form__submit");
      var endpoint = form.getAttribute("action");
      var data = new FormData(form);

      function showSuccess() {
        form.querySelectorAll(".form__row, .form__submit").forEach(function (el) {
          el.style.display = "none";
        });
        success.hidden = false;
      }

      // If the endpoint is still the placeholder, just show success locally.
      if (!endpoint || endpoint === "REPLACE_WITH_FORM_ENDPOINT") {
        showSuccess();
        return;
      }

      btn.disabled = true;
      btn.textContent = "Sending…";

      fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" }
      })
        .then(function (res) {
          if (res.ok) {
            showSuccess();
          } else {
            btn.disabled = false;
            btn.textContent = "Request media kit & rates";
            alert("Something went wrong. Please email hello@owaiskhan.co directly.");
          }
        })
        .catch(function () {
          btn.disabled = false;
          btn.textContent = "Request media kit & rates";
          alert("Network error. Please email hello@owaiskhan.co directly.");
        });
    });
  }

  /* ---------- Hero video wall: pause when off-screen (saves CPU/battery) ---------- */
  var hero = document.getElementById("hero");
  var heroVids = document.querySelectorAll(".hero__vid");
  if (hero && heroVids.length) {
    var playAll = function (play) {
      heroVids.forEach(function (v) {
        if (play) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {}); // ignore: no source yet / autoplay blocked
        } else {
          v.pause();
        }
      });
    };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        playAll(entries[0].isIntersecting);
      }, { threshold: 0.01 }).observe(hero);
    }
  }
})();
