/* =========================================================
   Автоаптека Брест — demo interactions (vanilla JS)
   ========================================================= */
(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* ---------- 1. Header: scroll state ---------- */
  var hdr = $("#hdr");
  var onScroll = function () {
    if (!hdr) return;
    if (window.scrollY > 6) hdr.classList.add("is-scrolled");
    else hdr.classList.remove("is-scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Burger / mobile nav ---------- */
  var burger = $("#burger");
  var nav = $("#nav");

  var closeNav = function () {
    if (!nav) return;
    nav.classList.remove("is-open");
    if (burger) {
      burger.classList.remove("is-on");
      burger.setAttribute("aria-expanded", "false");
    }
  };

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.classList.toggle("is-on", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".nav__lk", nav).forEach(function (a) {
      a.addEventListener("click", closeNav);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024) closeNav();
    });
  }

  /* ---------- 3. Phone dropdown ---------- */
  var phones = $("#phones");
  var phonesToggle = $("#phonesToggle");

  var closePhones = function () {
    if (!phones) return;
    phones.classList.remove("is-open");
    if (phonesToggle) phonesToggle.setAttribute("aria-expanded", "false");
  };

  if (phones && phonesToggle) {
    phonesToggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = phones.classList.toggle("is-open");
      phonesToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (phones && !phones.contains(e.target)) closePhones();
    });
  }

  /* ---------- 4. Hero starter tabs ---------- */
  var tabs = $$(".tab[data-tab]");
  var panes = $$(".pane[data-form]");
  var doneBox = $("#doneBox");

  var activateTab = function (name) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-tab") === name;
      t.classList.toggle("is-on", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    panes.forEach(function (p) {
      p.classList.toggle("is-on", p.getAttribute("data-form") === name);
    });
    if (doneBox) doneBox.hidden = true;
  };

  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      activateTab(t.getAttribute("data-tab"));
    });
  });

  /* ---------- 5. Validation helpers ---------- */
  var PHONE_RE = /^\+?[\d\s()\-]{9,20}$/;

  var digitsCount = function (s) { return (s.match(/\d/g) || []).length; };

  var isPhone = function (v) {
    return PHONE_RE.test(v) && digitsCount(v) >= 9;
  };

  var markErr = function (input, bad) {
    if (!input) return;
    input.classList.toggle("is-err", !!bad);
    input.setAttribute("aria-invalid", bad ? "true" : "false");
  };

  var clearErrs = function (form) {
    $$("input, select, textarea", form).forEach(function (i) { markErr(i, false); });
  };

  /* ---------- 6. Generic summary renderer ---------- */
  var renderDone = function (listEl, rows) {
    if (!listEl) return;
    listEl.innerHTML = "";
    rows.forEach(function (r) {
      var li = document.createElement("li");
      var s = document.createElement("span");
      s.textContent = r[0];
      var b = document.createElement("b");
      b.textContent = r[1];
      li.appendChild(s);
      li.appendChild(b);
      listEl.appendChild(li);
    });
  };

  /* ---------- 7. Hero shop form ---------- */
  var paneShop = $("#paneShop");
  if (paneShop) {
    paneShop.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrs(paneShop);

      var vin = $("#shopVin");
      var need = $("#shopNeed");
      var ph = $("#shopPhone");
      var bad = false;

      if (!vin.value.trim() || vin.value.trim().length < 3) { markErr(vin, true); bad = true; }
      if (!need.value) { markErr(need, true); bad = true; }
      if (!isPhone(ph.value.trim())) { markErr(ph, true); bad = true; }

      if (bad) {
        var first = $(".is-err", paneShop);
        if (first) first.focus();
        return;
      }

      renderDone($("#doneList"), [
        ["Направление", "Магазин запчастей"],
        ["Запрос", vin.value.trim()],
        ["Категория", need.value],
        ["Телефон", ph.value.trim()],
        ["Ответ", "в течение 15 минут"]
      ]);

      $$(".pane", paneShop.parentNode).forEach(function (p) { p.classList.remove("is-on"); });
      if (doneBox) doneBox.hidden = false;
    });
  }

  /* ---------- 8. Hero STO form ---------- */
  var paneSto = $("#paneSto");
  if (paneSto) {
    paneSto.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrs(paneSto);

      var svc = $("#stoService");
      var car = $("#stoCar");
      var day = $("#stoDay");
      var ph = $("#stoPhone");
      var bad = false;

      if (!svc.value) { markErr(svc, true); bad = true; }
      if (!car.value.trim()) { markErr(car, true); bad = true; }
      if (!isPhone(ph.value.trim())) { markErr(ph, true); bad = true; }

      if (bad) {
        var first = $(".is-err", paneSto);
        if (first) first.focus();
        return;
      }

      var rows = [
        ["Направление", "СТО «АвтоАптека»"],
        ["Услуга", svc.value],
        ["Авто", car.value.trim()],
        ["Телефон", ph.value.trim()]
      ];
      if (day.value) rows.push(["Дата", day.value]);
      rows.push(["Адрес", "Янки Купалы, 19А/2"]);

      renderDone($("#doneList"), rows);

      $$(".pane", paneSto.parentNode).forEach(function (p) { p.classList.remove("is-on"); });
      if (doneBox) doneBox.hidden = false;
    });
  }

  var doneReset = $("#doneReset");
  if (doneReset) {
    doneReset.addEventListener("click", function () {
      if (doneBox) doneBox.hidden = true;
      var active = $(".tab.is-on");
      activateTab(active ? active.getAttribute("data-tab") : "shop");
      if (paneShop) paneShop.reset();
      if (paneSto) paneSto.reset();
      if (paneShop) clearErrs(paneShop);
      if (paneSto) clearErrs(paneSto);
    });
  }

  /* ---------- 9. Shop category -> prefills hero tab ---------- */
  $$(".cat[data-need]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var need = btn.getAttribute("data-need");
      activateTab("shop");
      var sel = $("#shopNeed");
      if (sel) {
        var found = false;
        $$("option", sel).forEach(function (o) {
          if (o.value === need || o.textContent === need) { sel.value = o.value || o.textContent; found = true; }
        });
        if (!found) sel.selectedIndex = 0;
      }
      var starter = $("#starter");
      if (starter) {
        starter.scrollIntoView({ behavior: "smooth", block: "center" });
        var vin = $("#shopVin");
        if (vin) setTimeout(function () { vin.focus({ preventScroll: true }); }, 420);
      }
    });
  });

  /* ---------- 10. STO work builder ---------- */
  var opts = $("#opts");
  var sumList = $("#sumList");
  var sumEmpty = $("#sumEmpty");
  var sumFree = $("#sumFree");
  var sumParts = $("#sumParts");

  var updateSummary = function () {
    if (!opts || !sumList) return;

    var checked = $$("input[name='work']:checked", opts);
    var old = $$("li:not(#sumEmpty)", sumList);
    old.forEach(function (li) { li.parentNode.removeChild(li); });

    if (checked.length === 0) {
      if (sumEmpty) sumEmpty.style.display = "";
    } else {
      if (sumEmpty) sumEmpty.style.display = "none";
      checked.forEach(function (c) {
        var li = document.createElement("li");
        li.textContent = c.value;
        sumList.appendChild(li);
      });
    }

    var hasFree = checked.some(function (c) {
      return c.getAttribute("data-free") === "1";
    });
    if (sumFree) sumFree.textContent = hasFree ? "0 BYN" : "по факту";

    var partsEl = $("input[name='parts']:checked");
    var stock = partsEl && partsEl.value === "stock";
    if (sumParts) sumParts.textContent = stock ? "со склада" : "свои";

    var warr = $("#warranty");
    if (warr) warr.classList.toggle("is-on", stock);
  };

  if (opts) {
    opts.addEventListener("change", updateSummary);
    $$("input[name='parts']").forEach(function (r) {
      r.addEventListener("change", updateSummary);
    });
    updateSummary();
  }

  /* ---------- 11. STO estimate form ---------- */
  var estimateForm = $("#estimateForm");
  if (estimateForm) {
    estimateForm.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrs(estimateForm);

      var vin = $("#estVin");
      var ph = $("#estPhone");
      var bad = false;

      var vv = vin.value.trim().replace(/\s+/g, "");
      if (vv.length !== 0 && vv.length !== 17) { markErr(vin, true); bad = true; }
      if (!isPhone(ph.value.trim())) { markErr(ph, true); bad = true; }

      if (bad) {
        var first = $(".is-err", estimateForm);
        if (first) first.focus();
        return;
      }

      var works = $$("input[name='work']:checked", opts).map(function (c) { return c.value; });
      var partsEl = $("input[name='parts']:checked");
      var stock = partsEl && partsEl.value === "stock";

      var openLead = function (dir, rows) {
        if (typeof window.__openModal === "function") window.__openModal(dir);
        renderDone($("#leadDoneList"), rows);
        var lf = $("#leadForm");
        if (lf) lf.hidden = true;
        var ld = $("#leadDone");
        if (ld) ld.hidden = false;
      };

      var rows = [
        ["Направление", "СТО «АвтоАптека»"],
        ["Работ", works.length ? String(works.length) : "не выбрано"],
        ["Запчасти", stock ? "со склада Автоаптеки" : "свои"],
        ["VIN", vv || "не указан"],
        ["Телефон", ph.value.trim()],
        ["Смета", "в течение 15 минут"]
      ];
      if (works.length) rows.splice(2, 0, ["Работы", works.join("; ")]);

      openLead("sto", rows);
    });
  }

  /* ---------- 12. Modals ---------- */
  var modalLead = $("#modalLead");
  var modalPrivacy = $("#modalPrivacy");
  var lastFocus = null;

  var openModal = function (el) {
    if (!el) return;
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = "hidden";
    var focusable = el.querySelector("input, button, textarea, select, a[href]");
    if (focusable) setTimeout(function () { focusable.focus(); }, 60);
  };

  var closeModal = function (el) {
    if (!el) return;
    el.hidden = true;
    var anyOpen = $$(".modal").some(function (m) { return !m.hidden; });
    if (!anyOpen) document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  var openLeadModal = function (dir) {
    if (!modalLead) return;
    var lf = $("#leadForm");
    var ld = $("#leadDone");
    if (lf) lf.hidden = false;
    if (ld) ld.hidden = true;
    if (lf) lf.reset();
    if (lf) clearErrs(lf);
    $$("input[name='leadDir']", modalLead).forEach(function (r) {
      r.checked = r.value === (dir || "shop");
    });
    openModal(modalLead);
  };
  window.__openModal = openLeadModal;

  $$("[data-modal-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var which = btn.getAttribute("data-modal-open");
      if (which === "privacy") openModal(modalPrivacy);
      else openLeadModal(which === "sto" ? "sto" : "shop");
    });
  });

  $$("[data-modal-close]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeModal(btn.closest(".modal"));
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var open = $$(".modal").filter(function (m) { return !m.hidden; });
      open.forEach(closeModal);
      closeNav();
      closePhones();
    }
  });

  /* ---------- 13. Lead modal form ---------- */
  var leadForm = $("#leadForm");
  if (leadForm) {
    leadForm.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrs(leadForm);

      var name = $("#leadName");
      var ph = $("#leadPhone");
      var comment = $("#leadComment");
      var bad = false;

      if (!name.value.trim()) { markErr(name, true); bad = true; }
      if (!isPhone(ph.value.trim())) { markErr(ph, true); bad = true; }

      if (bad) {
        var first = $(".is-err", leadForm);
        if (first) first.focus();
        return;
      }

      var dirEl = $("input[name='leadDir']:checked");
      var dir = dirEl && dirEl.value === "sto" ? "СТО «АвтоАптека»" : "Магазин запчастей";

      var rows = [
        ["Направление", dir],
        ["Имя", name.value.trim()],
        ["Телефон", ph.value.trim()]
      ];
      if (comment.value.trim()) rows.push(["Комментарий", comment.value.trim()]);

      renderDone($("#leadDoneList"), rows);
      leadForm.hidden = true;
      var ld = $("#leadDone");
      if (ld) ld.hidden = false;
    });
  }

  /* ---------- 14. Route switcher ---------- */
  var routeLink = $("#routeLink");
  var routeLabel = $("#routeLabel");
  var ROUTES = {
    sto: {
      label: "ул. Янки Купалы, 19А/2",
      url: "https://yandex.by/maps/?text=" + encodeURIComponent("Брест, улица Янки Купалы, 19А/2")
    },
    shop: {
      label: "ул. Ленинградская, 35",
      url: "https://yandex.by/maps/?text=" + encodeURIComponent("Брест, улица Ленинградская, 35")
    }
  };

  $$("input[name='route']").forEach(function (r) {
    r.addEventListener("change", function () {
      var cfg = ROUTES[r.value];
      if (!cfg) return;
      if (routeLink) routeLink.href = cfg.url;
      if (routeLabel) routeLabel.textContent = cfg.label;
    });
  });

  /* ---------- 15. Scrollspy ---------- */
  var sectionIds = ["shop", "sto", "why", "pay", "contacts"];
  var navLinks = $$(".nav__lk");

  if ("IntersectionObserver" in window && navLinks.length) {
    var visible = {};

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        visible[en.target.id] = en.isIntersecting ? en.intersectionRatio : 0;
      });
      var bestId = null;
      var bestVal = 0.12;
      sectionIds.forEach(function (id) {
        var v = visible[id] || 0;
        if (v > bestVal) { bestVal = v; bestId = id; }
      });
      navLinks.forEach(function (a) {
        var target = a.getAttribute("href").replace("#", "");
        a.classList.toggle("is-active", target === bestId);
      });
    }, { threshold: [0, 0.15, 0.4, 0.75], rootMargin: "-80px 0px -45% 0px" });

    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------- 16. Reveal on scroll (subtle, respects reduced motion) ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    var targets = $$(".sec__head, .cats, .catalogs, .builder, .summary, .frame, .steps, .facts, .pay__grid, .cc, .route, .concept");
    targets.forEach(function (el) {
      el.style.opacity = "0";
      el.style.transform = "translateY(14px)";
      el.style.transition = "opacity .55s cubic-bezier(.22,.61,.36,1), transform .55s cubic-bezier(.22,.61,.36,1)";
    });

    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.opacity = "1";
        el.style.transform = "none";
        reveal.unobserve(el);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });

    targets.forEach(function (el) { reveal.observe(el); });
  }
})();
