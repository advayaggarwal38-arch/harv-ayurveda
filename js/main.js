(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGSAP = !!window.gsap;
  var hasST = !!(window.gsap && window.ScrollTrigger);
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ------------------------------------------------------------------ */
  /* Safe localStorage wrapper                                          */
  /* ------------------------------------------------------------------ */
  var storage = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ------------------------------------------------------------------ */
  /* Language toggle                                                     */
  /* ------------------------------------------------------------------ */
  function setLang(lang) {
    var html = document.documentElement;
    if (lang === "hi") html.classList.add("lang-hi"); else html.classList.remove("lang-hi");
    html.setAttribute("data-lang", lang);
    document.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-lang") === lang);
    });
    storage.set("harv-lang", lang);
    renderIngredients(lang);
  }
  document.querySelectorAll(".lang-toggle button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });
  var footerLangBtn = document.getElementById("footerLangBtn");
  if (footerLangBtn) {
    footerLangBtn.addEventListener("click", function (e) {
      e.preventDefault();
      setLang(document.documentElement.classList.contains("lang-hi") ? "en" : "hi");
    });
  }
  (function initLang() {
    var saved = storage.get("harv-lang");
    if (saved === "hi" || saved === "en") setLang(saved);
  })();

  /* ------------------------------------------------------------------ */
  /* Loader                                                               */
  /* ------------------------------------------------------------------ */
  (function loader() {
    var loaderEl = document.getElementById("loader");
    if (!loaderEl) return;
    var seenKey = "harv-loader-seen";
    var skipBtn = document.getElementById("skipLoader");

    function hide() {
      loaderEl.classList.add("hide");
      document.body.style.overflow = "";
      setTimeout(function () { if (loaderEl.parentNode) loaderEl.remove(); }, 700);
    }

    if (storage.get(seenKey) === "1" || reduceMotion) {
      hide();
      return;
    }
    storage.set(seenKey, "1");
    document.body.style.overflow = "hidden";

    var leaflets = loaderEl.querySelectorAll(".harv-leaflet, #loaderStem");
    leaflets.forEach(function (p) {
      try {
        var len = p.getTotalLength();
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
      } catch (e) {}
    });

    if (hasGSAP) {
      var tl = gsap.timeline({ onComplete: hide });
      tl.to(leaflets, { strokeDashoffset: 0, fillOpacity: 1, duration: 0.5, stagger: 0.12, ease: "power2.out" })
        .to(".loader-bar i", { width: "100%", duration: 0.5 }, "-=0.3")
        .to(".loader-word", { opacity: 1, y: 0, duration: 0.5 }, "-=0.2")
        .to("#loader", { opacity: 1 }, "+=0.35");
    } else {
      leaflets.forEach(function (p) { p.style.transition = "stroke-dashoffset .5s ease"; p.style.strokeDashoffset = 0; p.style.fillOpacity = 1; });
      document.querySelector(".loader-bar i").style.transition = "width .6s ease";
      document.querySelector(".loader-bar i").style.width = "100%";
      var w = document.querySelector(".loader-word");
      if (w) { w.style.transition = "opacity .5s ease, transform .5s ease"; w.style.opacity = 1; w.style.transform = "none"; }
      setTimeout(hide, 1200);
    }
    if (skipBtn) skipBtn.addEventListener("click", hide);
    setTimeout(hide, 2200); // hard safety cap, keeps loader under ~1.5s typical + skip option
  })();

  /* ------------------------------------------------------------------ */
  /* Hero intro reveal (progressive enhancement — hero is fully visible   */
  /* by default in CSS; this only runs the animated entrance)             */
  /* ------------------------------------------------------------------ */
  (function heroIntro() {
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var lineSpans = hero.querySelectorAll("h1 .line span");
    var eyebrow = hero.querySelector(".hero-copy .eyebrow");
    var subs = hero.querySelectorAll("p.sub");
    var cta = hero.querySelector(".cta");
    var badges = hero.querySelector(".badges");
    var targets = [eyebrow, cta, badges].concat(Array.prototype.slice.call(subs)).filter(Boolean);

    function fallbackReveal() {
      lineSpans.forEach(function (s) {
        s.style.transition = "transform .8s " + "cubic-bezier(.22,.86,.36,1)";
        s.style.transform = "none";
      });
      targets.forEach(function (el) {
        el.style.transition = "opacity .7s ease, transform .7s ease";
        el.style.opacity = 1;
        el.style.transform = "none";
      });
    }

    if (hasGSAP && !reduceMotion) {
      var tl = gsap.timeline({ delay: 0.15 });
      if (eyebrow) tl.to(eyebrow, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" });
      tl.to(lineSpans, { y: "0%", duration: 0.9, stagger: 0.12, ease: "power3.out" }, "-=0.3");
      subs.forEach(function (s) { tl.to(s, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, "-=0.45"); });
      if (cta) tl.to(cta, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.4");
      if (badges) tl.to(badges, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.35");
    } else {
      fallbackReveal();
    }
  })();

  /* ------------------------------------------------------------------ */
  /* Header: scroll shrink + mobile menu                                  */
  /* ------------------------------------------------------------------ */
  var header = document.getElementById("siteHeader");
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 30);
  }
  document.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  var burger = document.getElementById("burgerBtn");
  var menu = document.getElementById("menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Footer year                                                          */
  /* ------------------------------------------------------------------ */
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------ */
  /* Scroll reveal (GSAP ScrollTrigger if present, else IntersectionObserver) */
  /* ------------------------------------------------------------------ */
  var revealEls = document.querySelectorAll(".rv");
  if (hasST && !reduceMotion) {
    revealEls.forEach(function (el, i) {
      gsap.fromTo(el, { opacity: 0, y: 32 }, {
        opacity: 1, y: 0, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el); });
  }

  /* ------------------------------------------------------------------ */
  /* Magnetic buttons                                                     */
  /* ------------------------------------------------------------------ */
  if (!reduceMotion && window.matchMedia("(hover:hover)").matches) {
    document.querySelectorAll(".magnetic").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + (x * 0.18) + "px," + (y * 0.3) + "px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Hero floating leaves parallax                                       */
  /* ------------------------------------------------------------------ */
  if (!reduceMotion) {
    var floaters = document.querySelectorAll(".hero-bg-leaves .fl");
    if (floaters.length && window.matchMedia("(hover:hover)").matches) {
      document.querySelector(".hero").addEventListener("mousemove", function (e) {
        var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
        var dx = (e.clientX - cx) / cx, dy = (e.clientY - cy) / cy;
        floaters.forEach(function (f) {
          var depth = parseFloat(f.getAttribute("data-depth")) || 0.2;
          f.style.transform = (f.style.transform || "").split(" translate")[0] + " translate(" + (dx * depth * 40) + "px," + (dy * depth * 40) + "px)";
        });
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Bottle tilt (mousemove + device orientation)                        */
  /* ------------------------------------------------------------------ */
  (function bottleTilt() {
    if (reduceMotion) return;
    var bottle = document.getElementById("bottleSvg");
    var stage = document.querySelector(".bottle-stage");
    if (!bottle || !stage) return;
    stage.addEventListener("mousemove", function (e) {
      var r = stage.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      bottle.style.transform = "rotate(" + (px * 8) + "deg) translateY(" + (py * -6) + "px)";
    });
    stage.addEventListener("mouseleave", function () { bottle.style.transform = ""; });
    if (window.DeviceOrientationEvent) {
      window.addEventListener("deviceorientation", function (e) {
        if (e.gamma == null) return;
        var g = Math.max(-18, Math.min(18, e.gamma));
        bottle.style.transform = "rotate(" + (g * 0.4) + "deg)";
      });
    }
  })();

  /* ------------------------------------------------------------------ */
  /* Product scroll story: pin bottle, step through panels               */
  /* ------------------------------------------------------------------ */
  (function productStory() {
    var panels = document.querySelectorAll(".story-panel");
    var dotsWrap = document.getElementById("storyDots");
    if (!panels.length || !dotsWrap) return;
    panels.forEach(function (_, i) {
      var dot = document.createElement("i");
      if (i === 0) dot.className = "on";
      dotsWrap.appendChild(dot);
    });
    var dots = dotsWrap.querySelectorAll("i");

    function activate(i) {
      dots.forEach(function (d, di) { d.classList.toggle("on", di === i); });
    }

    if (hasST) {
      var stage = document.querySelector(".story-stage");
      var grid = document.querySelector(".story-grid");
      if (window.innerWidth > 1024 && stage && grid) {
        ScrollTrigger.create({
          trigger: grid, start: "top top+=100", end: "bottom bottom", pin: stage, pinSpacing: false
        });
      }
      panels.forEach(function (p, i) {
        ScrollTrigger.create({
          trigger: p, start: "top center", end: "bottom center",
          onEnter: function () { activate(i); }, onEnterBack: function () { activate(i); }
        });
      });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            var i = Array.prototype.indexOf.call(panels, e.target);
            activate(i);
          }
        });
      }, { threshold: 0.5 });
      panels.forEach(function (p) { io.observe(p); });
    }
  })();

  /* ------------------------------------------------------------------ */
  /* Ingredient data + wheel + carousel                                   */
  /* ------------------------------------------------------------------ */
  var INGREDIENTS = [
    { common: "Karela", commonHi: "करेला", trad: "करेला · कारवेल्लक", latin: "Momordica charantia" },
    { common: "Jamun", commonHi: "जामुन", trad: "जामुन · जम्बू", latin: "Syzygium cumini" },
    { common: "Methi", commonHi: "मेथी", trad: "मेथी · मेथिका", latin: "Trigonella foenum-graecum" },
    { common: "Gudmar", commonHi: "गुड़मार", trad: "गुड़मार · मधुनाशिनी", latin: "Gymnema sylvestre" },
    { common: "Vijaysar", commonHi: "विजयसार", trad: "विजयसार · पीतसार", latin: "Pterocarpus marsupium" },
    { common: "Giloy", commonHi: "गिलोय", trad: "गिलोय · गुडूची", latin: "Tinospora cordifolia" },
    { common: "Neem", commonHi: "नीम", trad: "नीम · निम्ब", latin: "Azadirachta indica" },
    { common: "Daruharidra", commonHi: "दारुहल्दी", trad: "दारुहल्दी · दारुहरिद्रा", latin: "Berberis aristata" },
    { common: "Punarnava", commonHi: "पुनर्नवा", trad: "पुनर्नवा", latin: "Boerhavia diffusa" },
    { common: "Triphala", commonHi: "त्रिफला", trad: "त्रिफला (तीन फलों का मिश्रण)", latin: "Emblica officinalis, Terminalia bellirica & T. chebula" },
    { common: "Shilajit (purified)", commonHi: "शिलाजीत (शुद्ध)", trad: "शिलाजीत · शिलाजतु", latin: "Mineral-origin exudate — not a botanical" }
  ];
  var leafIconSVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M11 20A7 7 0 0 1 4 13c0-6 7-9 16-9 0 9-3 16-9 16z"/><path d="M4 21c3-6 6-9 10-11"/></svg>';

  function detailHTML(ing, idx) {
    if (!ing) {
      return '<div class="ic">' + leafIconSVG + '</div>' +
        '<h3><span lang="en">Carefully Selected Botanicals</span><span lang="hi">सावधानीपूर्वक चुनी गई वनस्पतियाँ</span></h3>' +
        '<p><span lang="en">10 additional botanicals complete the 21-ingredient HB A1CARE blend, inspired by traditional Ayurvedic knowledge.</span>' +
        '<span lang="hi">10 अतिरिक्त वनस्पतियाँ HB A1CARE के 21-सामग्री मिश्रण को पूरा करती हैं, जो पारंपरिक आयुर्वेदिक ज्ञान से प्रेरित हैं।</span></p>';
    }
    return '<div class="ic">' + leafIconSVG + '</div>' +
      '<h3>' + ing.common + '</h3>' +
      '<div class="hindi">' + ing.trad + '</div>' +
      '<div class="latin">' + ing.latin + '</div>';
  }

  var wheelStage = document.getElementById("wheelStage");
  var ingDetail = document.getElementById("ingDetail");
  var ingCarousel = document.getElementById("ingCarousel");
  var total = INGREDIENTS.length + 1; // + "more" card

  function buildWheelSegments() {
    if (!wheelStage) return;
    wheelStage.querySelectorAll(".seg").forEach(function (s) { s.remove(); });
    var rect = wheelStage.getBoundingClientRect();
    var r = rect.width * 0.4;
    for (var i = 0; i < total; i++) {
      var ing = INGREDIENTS[i];
      var btn = document.createElement("button");
      btn.className = "seg" + (ing ? "" : " more");
      btn.type = "button";
      btn.dataset.idx = i;
      btn.setAttribute("aria-label", ing ? ing.common : "10 more botanicals");
      btn.textContent = ing ? ing.common : "+10";
      var angle = (i / total) * Math.PI * 2 - Math.PI / 2;
      var x = 50 + (r / rect.width) * 100 * Math.cos(angle);
      var y = 50 + (r / rect.height) * 100 * Math.sin(angle);
      btn.style.left = x + "%";
      btn.style.top = y + "%";
      btn.style.transform = "translate(-50%,-50%)";
      btn.addEventListener("click", function () { selectIngredient(parseInt(this.dataset.idx, 10)); });
      wheelStage.appendChild(btn);
    }
  }

  function selectIngredient(i) {
    if (!ingDetail) return;
    var ing = INGREDIENTS[i];
    ingDetail.innerHTML = detailHTML(ing, i);
    wheelStage.querySelectorAll(".seg").forEach(function (s) {
      s.classList.toggle("active", parseInt(s.dataset.idx, 10) === i);
    });
  }

  function renderIngredients() {
    if (ingDetail && !ingDetail.innerHTML.trim()) selectIngredient(0);
    if (ingCarousel && !ingCarousel.children.length) {
      var html = "";
      for (var i = 0; i < total; i++) {
        var ing = INGREDIENTS[i];
        html += '<div class="ing-card">' + detailHTML(ing, i) + '</div>';
      }
      ingCarousel.innerHTML = html;
    }
  }

  buildWheelSegments();
  selectIngredient(0);
  renderIngredients();
  window.addEventListener("resize", debounce(buildWheelSegments, 200));

  function debounce(fn, ms) {
    var t;
    return function () { clearTimeout(t); t = setTimeout(fn, ms); };
  }

  /* ------------------------------------------------------------------ */
  /* Booklet flip                                                         */
  /* ------------------------------------------------------------------ */
  var book = document.getElementById("bookEl");
  if (book) {
    function toggleBook() {
      var open = book.classList.toggle("open");
      book.setAttribute("aria-pressed", open ? "true" : "false");
    }
    book.addEventListener("click", toggleBook);
    book.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleBook(); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Journey icon draw-on                                                 */
  /* ------------------------------------------------------------------ */
  (function journeyDraw() {
    var paths = document.querySelectorAll(".j-node svg path");
    paths.forEach(function (p) {
      try {
        var len = p.getTotalLength();
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = reduceMotion ? 0 : len;
      } catch (e) {}
    });
    if (reduceMotion) return;
    if (hasST) {
      document.querySelectorAll(".j-node").forEach(function (node) {
        var path = node.querySelectorAll("path");
        gsap.to(path, {
          strokeDashoffset: 0, duration: 1.1, ease: "power2.out", stagger: 0.1,
          scrollTrigger: { trigger: node, start: "top 85%" }
        });
      });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.querySelectorAll("path").forEach(function (p) {
              p.style.transition = "stroke-dashoffset 1s ease";
              p.style.strokeDashoffset = 0;
            });
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.4 });
      document.querySelectorAll(".j-node").forEach(function (n) { io.observe(n); });
    }
  })();

  /* ------------------------------------------------------------------ */
  /* FAQ accordion                                                        */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    q.setAttribute("aria-expanded", "false");
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function (o) {
        if (o !== item) { o.classList.remove("open"); o.querySelector(".faq-a").style.maxHeight = null; o.querySelector(".faq-q").setAttribute("aria-expanded", "false"); }
      });
      item.classList.toggle("open", !isOpen);
      q.setAttribute("aria-expanded", (!isOpen).toString());
      a.style.maxHeight = !isOpen ? a.scrollHeight + "px" : null;
    });
  });

  /* ------------------------------------------------------------------ */
  /* Enquiry wizard                                                       */
  /* ------------------------------------------------------------------ */
  (function wizard() {
    var wiz = document.getElementById("wizard");
    if (!wiz) return;
    var form = document.getElementById("wizForm");
    var steps = wiz.querySelectorAll(".wiz-steps .ws");
    var panels = wiz.querySelectorAll(".wiz-panel");
    var nextBtn = document.getElementById("wizNext");
    var backBtn = document.getElementById("wizBack");
    var roleErr = document.getElementById("roleErr");
    var current = 1;

    function show(step) {
      current = step;
      panels.forEach(function (p) { p.classList.toggle("on", parseInt(p.dataset.step, 10) === step); });
      steps.forEach(function (s, i) {
        var n = i + 1;
        s.classList.toggle("on", n === step);
        s.classList.toggle("done", n < step);
      });
      backBtn.style.visibility = step === 1 ? "hidden" : "visible";
      nextBtn.style.display = step === 3 ? "none" : "";
      if (step === 3) buildSummary();
    }

    function validateStep(step) {
      if (step === 1) {
        var picked = form.querySelector('input[name="role"]:checked');
        if (!picked) {
          roleErr.textContent = document.documentElement.classList.contains("lang-hi") ? "कृपया एक भूमिका चुनें।" : "Please choose a role.";
          return false;
        }
        roleErr.textContent = "";
        return true;
      }
      if (step === 2) {
        var name = document.getElementById("wName");
        var phone = document.getElementById("wPhone");
        var ok = true;
        [name, phone].forEach(function (input) {
          var field = input.closest(".field");
          var valid = input.value.trim().length > (input === phone ? 6 : 0);
          field.classList.toggle("invalid", !valid);
          if (!valid) ok = false;
        });
        return ok;
      }
      return true;
    }

    function buildSummary() {
      var role = (form.querySelector('input[name="role"]:checked') || {}).value || "";
      var name = document.getElementById("wName").value.trim();
      var phone = document.getElementById("wPhone").value.trim();
      var city = document.getElementById("wCity").value.trim();
      var isHi = document.documentElement.classList.contains("lang-hi");
      var summary = document.getElementById("wizSummary");
      summary.innerHTML =
        "<div><b>" + (isHi ? "भूमिका" : "Role") + ":</b> " + role + "</div>" +
        "<div><b>" + (isHi ? "नाम" : "Name") + ":</b> " + escapeHtml(name) + "</div>" +
        "<div><b>" + (isHi ? "फ़ोन" : "Phone") + ":</b> " + escapeHtml(phone) + "</div>" +
        (city ? "<div><b>" + (isHi ? "शहर" : "City") + ":</b> " + escapeHtml(city) + "</div>" : "");
    }

    function escapeHtml(s) {
      return s.replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }

    nextBtn.addEventListener("click", function () {
      if (!validateStep(current)) return;
      if (current < 3) show(current + 1);
    });
    backBtn.addEventListener("click", function () {
      if (current > 1) show(current - 1);
    });

    document.querySelectorAll('input[name="role"]').forEach(function (r) {
      r.addEventListener("change", function () { roleErr.textContent = ""; });
    });

    document.querySelectorAll("[data-send]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var role = (form.querySelector('input[name="role"]:checked') || {}).value || "";
        var name = document.getElementById("wName").value.trim();
        var phone = document.getElementById("wPhone").value.trim();
        var city = document.getElementById("wCity").value.trim();
        var msg = document.getElementById("wMsg").value.trim();
        var status = document.getElementById("wizStatus");
        var body = "Hello HARV Ayurveda,\nI am a: " + role + "\nName: " + name + "\nPhone: " + phone +
          (city ? "\nCity: " + city : "") + (msg ? "\nMessage: " + msg : "") + "\n\n(Partner enquiry via website wizard)";
        var isHi = document.documentElement.classList.contains("lang-hi");
        if (btn.dataset.send === "wa") {
          window.open("https://wa.me/917011492692?text=" + encodeURIComponent(body), "_blank");
          status.textContent = isHi ? "WhatsApp खुल गया है — कृपया भेजने से पहले समीक्षा करें।" : "WhatsApp opened — please review and send.";
        } else {
          location.href = "mailto:harvayurveda@gmail.com?subject=" + encodeURIComponent("Business Enquiry – " + role) + "&body=" + encodeURIComponent(body);
          status.textContent = isHi ? "आपका ईमेल ऐप खुल गया है — कृपया समीक्षा करें और भेजें।" : "Your email app has opened — please review and send.";
        }
      });
    });

    show(1);
  })();

  /* ------------------------------------------------------------------ */
  /* Active nav highlight (polish, not required but harmless)            */
  /* ------------------------------------------------------------------ */
  if (hasST) {
    ScrollTrigger.addEventListener("refreshInit", function () {});
  }
})();
