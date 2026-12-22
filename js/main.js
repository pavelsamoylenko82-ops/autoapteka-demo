/* =========================================================
   Автоаптека Брест - site interactions (vanilla JS)
   Scroll motion · counters · curtain reveal · sliding pills
   Glass modals · STO estimate builder · validation
   ========================================================= */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { reduce = false; }

  /* =========================================================
     1. HERO intro - lines rise from masks, photo zooms out
     ========================================================= */
  function markReady() { body.classList.add("is-ready"); }
  if (reduce) {
    markReady();
  } else {
    requestAnimationFrame(function () { requestAnimationFrame(markReady); });
  }

  /* =========================================================
     2. Scroll loop: progress bar, sticky header, hero parallax, scrollspy
     ========================================================= */
  var hdr = $("#hdr");
  var fill = $("#sbarFill");
  var heroBg = $("#heroBg");
  var hero = $("#hero");
  var spyLinks = $$(".nav__lk[href^='#']");
  var spySections = [];
  ["shop", "sto", "why", "pay", "contacts"].forEach(function (id) {
    var el = doc.getElementById(id);
    if (el) spySections.push({ id: id, el: el });
  });

  var heroH = 0;
  var ticking = false;

  function measure() {
    heroH = hero ? hero.offsetHeight : 0;
  }

  function updateSpy(y) {
    if (!spyLinks.length) return;
    var activeId = "";
    var shift = (hdr ? hdr.offsetHeight : 0) + 100;
    for (var i = 0; i < spySections.length; i++) {
      var top = spySections[i].el.getBoundingClientRect().top + y;
      if (y + shift >= top) activeId = spySections[i].id;
    }
    if (window.innerHeight + y >= root.scrollHeight - 4) activeId = "contacts";
    spyLinks.forEach(function (a) {
      var id = (a.getAttribute("href") || "").replace("#", "");
      a.classList.toggle("is-active", id === activeId);
    });
  }

  function frame() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop || 0;
    var docH = Math.max(1, root.scrollHeight - window.innerHeight);
    var p = Math.max(0, Math.min(1, y / docH));

    if (fill) fill.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (hdr) hdr.classList.toggle("is-scrolled", y > 8);

    if (heroBg && !reduce && y < heroH * 1.25) {
      heroBg.style.transform = "translate3d(0," + (y * 0.2).toFixed(2) + "px,0)";
    }
    updateSpy(y);
  }

  function requestFrame() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(frame);
    }
  }

  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", function () { measure(); requestFrame(); });
  window.addEventListener("load", function () { measure(); requestFrame(); });
  measure();
  frame();

  /* =========================================================
     3. Rolling numbers
     ========================================================= */
  function formatNum(n, dec) {
    if (dec > 0) return n.toFixed(dec);
    var s = String(Math.round(n));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }
  function numPrefix(el) { return el.getAttribute("data-prefix") || ""; }
  function numSuffix(el) { return el.getAttribute("data-suffix") || ""; }
  function numDec(el) { return parseInt(el.getAttribute("data-dec") || "0", 10); }
  function numFinal(el) {
    return numPrefix(el) + formatNum(parseFloat(el.getAttribute("data-count")), numDec(el)) + numSuffix(el);
  }
  function animateNum(el) {
    if (el.getAttribute("data-counted") === "1") return;
    el.setAttribute("data-counted", "1");
    if (reduce) { el.textContent = numFinal(el); el.style.minWidth = ""; return; }

    var target = parseFloat(el.getAttribute("data-count"));
    var dec = numDec(el);
    /* measure the real final width with webfont already applied */
    el.textContent = numFinal(el);
    var finalWidth = el.getBoundingClientRect().width;
    if (finalWidth) el.style.minWidth = finalWidth + "px";
    el.textContent = numPrefix(el) + formatNum(0, dec) + numSuffix(el);

    var dur = target > 10000 ? 2100 : 1500;
    var startTime = null;

    function tick(ts) {
      if (!startTime) startTime = ts;
      var p = Math.min(1, (ts - startTime) / dur);
      var e = 1 - Math.pow(1 - p, 4); /* easeOutQuart - heavy, no bounce */
      el.textContent = numPrefix(el) + formatNum(target * e, dec) + numSuffix(el);
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = numFinal(el);
        el.style.minWidth = "";
      }
    }
    requestAnimationFrame(tick);
  }

  var nums = $$(".num[data-count]");
  nums.forEach(function (el) {
    if (reduce) { el.textContent = numFinal(el); return; }
    el.textContent = numPrefix(el) + formatNum(0, numDec(el)) + numSuffix(el);
  });

  function startCounters() {
    if (reduce) return;
    if ("IntersectionObserver" in window) {
      var numIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateNum(en.target); numIO.unobserve(en.target); }
        });
      }, { threshold: 0.35 });
      nums.forEach(function (el) { numIO.observe(el); });
    } else {
      nums.forEach(animateNum);
    }
  }
  if (!reduce) {
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(startCounters);
    else startCounters();
  }

  /* =========================================================
     4. Curtain reveals (.rv) and rise reveals (.rise)
     ========================================================= */
  var reveals = $$(".rv, .rise");
  if (!reduce && "IntersectionObserver" in window) {
    var revIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); revIO.unobserve(en.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { revIO.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* =========================================================
     5. Burger menu + phone dropdown
     ========================================================= */
  var burger = $("#burger");
  var nav = $("#nav");

  function closeNav() {
    if (!nav) return;
    nav.classList.remove("is-open");
    if (burger) {
      burger.classList.remove("is-on");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Открыть меню");
    }
  }
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.classList.toggle("is-on", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", closeNav); });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1025) closeNav();
    });
  }

  var phones = $("#phones");
  var phonesBtn = $("#phonesBtn");

  function closePhones() {
    if (!phones) return;
    phones.classList.remove("is-open");
    if (phonesBtn) phonesBtn.setAttribute("aria-expanded", "false");
  }
  if (phones && phonesBtn) {
    phonesBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = phones.classList.toggle("is-open");
      phonesBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    doc.addEventListener("click", function (e) {
      if (phones && !phones.contains(e.target)) closePhones();
    });
  }

  /* close the mobile menu when clicking outside of it */
  doc.addEventListener("click", function (e) {
    if (!nav || !nav.classList.contains("is-open")) return;
    if (nav.contains(e.target)) return;
    if (burger && burger.contains(e.target)) return;
    closeNav();
  });

  /* =========================================================
     6. Sliding pill selector helper
     ========================================================= */
  function initPillbar(bar, onChange) {
    if (!bar) return null;
    var pills = $$(".pill", bar);

    function setActive(pill, fire) {
      var idx = 0;
      pills.forEach(function (p, i) {
        if (p === pill) idx = i;
        var on = p === pill;
        p.classList.toggle("is-on", on);
        if (p.getAttribute("role") === "tab") p.setAttribute("aria-selected", on ? "true" : "false");
        else p.setAttribute("aria-pressed", on ? "true" : "false");
      });
      bar.style.setProperty("--i", String(idx));
      if (fire && onChange) onChange(pill, idx);
    }

    pills.forEach(function (p) {
      p.addEventListener("click", function () { setActive(p, true); });
    });

    return {
      set: function (pill, fire) { setActive(pill, fire); },
      setValue: function (attr, val, fire) {
        for (var i = 0; i < pills.length; i++) {
          if (pills[i].getAttribute(attr) === val) { setActive(pills[i], fire); return pills[i]; }
        }
        return null;
      },
      active: function () { return $(".pill.is-on", bar); }
    };
  }

  /* =========================================================
     7. STO estimate builder
     ========================================================= */
  var partsState = "stock";
  var sumList = $("#sumList");
  var sumCount = $("#sumCount");
  var sumParts = $("#sumParts");
  var warranty = $("#warranty");
  var sumErr = $("#sumErr");
  var sumForm = $("#sumForm");
  var sumDone = $("#sumDone");
  var sumDoneList = $("#sumDoneList");

  function selectedWorks() {
    return $$('#works input[name="work"]:checked');
  }

  function updateBuild() {
    var sel = selectedWorks();
    if (sumList) {
      sumList.innerHTML = "";
      sel.forEach(function (w) {
        var li = doc.createElement("li");
        li.textContent = w.value;
        sumList.appendChild(li);
      });
    }
    if (sumCount) sumCount.textContent = sel.length ? "Выбрано работ: " + sel.length : "Работы не выбраны";
    if (sumParts) sumParts.textContent = partsState === "stock" ? "со склада Автоаптеки" : "свои";
    if (warranty) warranty.classList.toggle("is-on", partsState === "stock");
    if (sel.length && sumErr) { sumErr.hidden = true; sumErr.textContent = ""; }
  }

  var partsBar = initPillbar($("#partsBar"), function (pill) {
    partsState = pill.getAttribute("data-parts") || "stock";
    updateBuild();
  });

  var worksBox = $("#works");
  if (worksBox) {
    worksBox.addEventListener("change", function (e) {
      if (e.target && e.target.name === "work") updateBuild();
    });
  }
  updateBuild();

  /* =========================================================
     8. Validation helpers
     ========================================================= */
  var PHONE_RE = /^\+?[\d\s()\-]{9,20}$/;

  function digits(s) { return (s.match(/\d/g) || []).length; }
  function validPhone(v) { return PHONE_RE.test(v) && digits(v) >= 9; }

  function setFieldErr(input, msg) {
    if (!input) return;
    var f = input.closest ? input.closest(".field") : null;
    if (!f) return;
    f.classList.toggle("is-err", !!msg);
    var e = f.querySelector(".field__err");
    if (e) e.textContent = msg || "";
    if (msg) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function clearFormErrs(form) {
    if (!form) return;
    $$(".field.is-err", form).forEach(function (f) {
      f.classList.remove("is-err");
      var e = f.querySelector(".field__err");
      if (e) e.textContent = "";
    });
    $$("[aria-invalid='true']", form).forEach(function (el) { el.removeAttribute("aria-invalid"); });
  }

  function fillDoneList(listEl, rows) {
    if (!listEl) return;
    listEl.innerHTML = "";
    rows.forEach(function (r) {
      var li = doc.createElement("li");
      var s = doc.createElement("span");
      s.textContent = r[0];
      var b = doc.createElement("b");
      b.textContent = r[1];
      li.appendChild(s);
      li.appendChild(b);
      listEl.appendChild(li);
    });
  }

  /* =========================================================
     9. STO estimate form
     ========================================================= */
  if (sumForm) {
    sumForm.addEventListener("input", function (e) {
      if (e.target && e.target.closest) setFieldErr(e.target, "");
      if (sumErr) { sumErr.hidden = true; sumErr.textContent = ""; }
    });

    sumForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var vinEl = $("#sumVin");
      var phoneEl = $("#sumPhone");
      setFieldErr(vinEl, "");
      setFieldErr(phoneEl, "");
      if (sumErr) { sumErr.hidden = true; sumErr.textContent = ""; }

      var firstBad = null;
      var worksSel = selectedWorks();

      if (!worksSel.length) {
        if (sumErr) {
          sumErr.hidden = false;
          sumErr.textContent = "Выберите хотя бы одну работу";
        }
        if (!firstBad) firstBad = $('#works input[name="work"]');
      }

      var vv = (vinEl.value || "").trim().replace(/\s+/g, "").toUpperCase();
      if (vv && vv.length !== 17) {
        setFieldErr(vinEl, "VIN состоит из 17 символов");
        if (!firstBad) firstBad = vinEl;
      }

      var pv = (phoneEl.value || "").trim();
      if (!validPhone(pv)) {
        setFieldErr(phoneEl, "Введите телефон в формате +375 29 000-00-00");
        if (!firstBad) firstBad = phoneEl;
      }

      if (firstBad) {
        try { firstBad.focus({ preventScroll: false }); } catch (err) { firstBad.focus(); }
        return;
      }

      var rows = [];
      worksSel.forEach(function (w) { rows.push(["Работа", w.value]); });
      rows.push(["Запчасти", partsState === "stock" ? "со склада Автоаптеки" : "свои"]);
      rows.push(["VIN", vv || "уточним по телефону"]);
      rows.push(["Телефон", pv]);
      rows.push(["Смета", "точная - за 15 минут"]);
      fillDoneList(sumDoneList, rows);

      sumForm.hidden = true;
      if (sumDone) {
        sumDone.hidden = false;
        var resetBtn = $("#sumReset");
        if (resetBtn) { try { resetBtn.focus({ preventScroll: true }); } catch (err) {} }
      }
    });
  }

  var sumReset = $("#sumReset");
  if (sumReset) {
    sumReset.addEventListener("click", function () {
      if (sumForm) { sumForm.reset(); clearFormErrs(sumForm); sumForm.hidden = false; }
      if (sumDone) sumDone.hidden = true;
      if (sumDoneList) sumDoneList.innerHTML = "";
      $$('#works input[name="work"]').forEach(function (c) { c.checked = false; });
      partsState = "stock";
      if (partsBar) partsBar.setValue("data-parts", "stock", false);
      updateBuild();
      if (sumErr) { sumErr.hidden = true; sumErr.textContent = ""; }
    });
  }

  /* =========================================================
     10. Modals - open / close / focus / Esc / overlay
     ========================================================= */
  var modalLead = $("#modalLead");
  var modalPrivacy = $("#modalPrivacy");
  var lastFocus = null;

  function anyOpenModal() { return $(".modal.is-open"); }

  function lockScroll(flag) { root.classList.toggle("is-locked", flag); }

  function openModal(modal, trigger) {
    if (!modal) return;
    $$(".modal.is-open").forEach(function (m) { if (m !== modal) closeModal(m, false); });
    lastFocus = trigger || doc.activeElement;
    modal.removeAttribute("inert");
    modal.setAttribute("aria-hidden", "false");
    void modal.offsetWidth; /* restart transition */
    modal.classList.add("is-open");
    lockScroll(true);
    setTimeout(function () {
      if (!modal.classList.contains("is-open")) return;
      var f = modal.querySelector("input:not([type='hidden']):not([disabled]), select, button");
      if (f) { try { f.focus({ preventScroll: true }); } catch (err) { f.focus(); } }
    }, 130);
  }

  function closeModal(modal, restoreFocus) {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    modal.setAttribute("inert", "");
    if (!anyOpenModal()) lockScroll(false);
    if (restoreFocus !== false && lastFocus && typeof lastFocus.focus === "function") {
      try { lastFocus.focus({ preventScroll: true }); } catch (err) { lastFocus.focus(); }
    }
  }

  function closeAllModals() {
    var open = $$(".modal.is-open");
    if (!open.length) return;
    open.forEach(function (m) { closeModal(m, false); });
    if (lastFocus && typeof lastFocus.focus === "function") {
      try { lastFocus.focus({ preventScroll: true }); } catch (err) {}
    }
  }

  function openPrivacy(trigger) {
    if (!modalPrivacy) return;
    openModal(modalPrivacy, trigger);
  }

  /* =========================================================
     11. Lead modal: tabs + forms + done state
     ========================================================= */
  var leadTabs = $("#leadTabs");
  var leadTabPills = leadTabs ? $$(".pill", leadTabs) : [];
  var leadForms = modalLead ? $$("[data-lead-form]", modalLead) : [];
  var leadDone = $("#leadDone");
  var leadDoneList = $("#leadDoneList");

  function activeLeadDir() {
    var on = leadTabs ? $(".pill.is-on", leadTabs) : null;
    return on ? on.getAttribute("data-lead-tab") : "shop";
  }

  function setLeadTab(dir) {
    if (!leadTabs) return;
    leadTabPills.forEach(function (p) {
      var on = p.getAttribute("data-lead-tab") === dir;
      p.classList.toggle("is-on", on);
      p.setAttribute("aria-selected", on ? "true" : "false");
      p.setAttribute("tabindex", on ? "0" : "-1");
    });
    leadTabs.style.setProperty("--i", dir === "sto" ? "1" : "0");
    leadForms.forEach(function (f) { f.hidden = f.getAttribute("data-lead-form") !== dir; });
    leadForms.forEach(function (f) { clearFormErrs(f); });
    if (leadDone) leadDone.hidden = true;
  }

  function resetLeadForms(dir) {
    leadForms.forEach(function (f) { f.reset(); clearFormErrs(f); });
    if (leadDone) leadDone.hidden = true;
    if (leadDoneList) leadDoneList.innerHTML = "";
    leadForms.forEach(function (f) { f.hidden = f.getAttribute("data-lead-form") !== dir; });
  }

  function openLead(dir, trigger, need) {
    if (!modalLead) return;
    if (dir !== "sto") dir = "shop";
    resetLeadForms(dir);
    setLeadTab(dir);

    if (dir === "shop" && need) {
      var sel = $("#lsNeed");
      if (sel) {
        var opts = $$("option", sel);
        for (var i = 0; i < opts.length; i++) {
          if (opts[i].textContent === need || opts[i].value === need) {
            sel.value = opts[i].value || opts[i].textContent;
            break;
          }
        }
      }
    }
    openModal(modalLead, trigger);
  }

  if (leadTabs) {
    leadTabs.addEventListener("click", function (e) {
      var p = e.target.closest ? e.target.closest(".pill") : null;
      if (!p || !leadTabs.contains(p)) return;
      setLeadTab(p.getAttribute("data-lead-tab"));
    });
    leadTabs.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      var dirs = ["shop", "sto"];
      var cur = dirs.indexOf(activeLeadDir());
      var next = (cur + (e.key === "ArrowRight" ? 1 : -1) + dirs.length) % dirs.length;
      setLeadTab(dirs[next]);
      var target = leadTabPills.filter(function (p) { return p.getAttribute("data-lead-tab") === dirs[next]; })[0];
      if (target) target.focus();
    });
  }

  function validateLeadField(input) {
    var v = (input.value || "").trim();
    if (input.type === "tel") {
      return validPhone(v) ? "" : "Введите телефон в формате +375 29 000-00-00";
    }
    if (input.name === "query") {
      if (!v) return "Укажите VIN или марку авто";
      if (v.length < 3) return "Минимум 3 символа - VIN или марка";
      return "";
    }
    if (input.tagName === "SELECT") {
      if (input.hasAttribute("required") && !v) return "Выберите значение из списка";
      return "";
    }
    if (input.hasAttribute("required") && !v) return "Заполните поле";
    return "";
  }

  leadForms.forEach(function (form) {
    form.addEventListener("input", function (e) {
      if (e.target && e.target.closest) setFieldErr(e.target, "");
    });
    form.addEventListener("change", function (e) {
      if (e.target && e.target.closest) setFieldErr(e.target, "");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearFormErrs(form);

      var fields = $$("input, select, textarea", form).filter(function (el) { return el.type !== "hidden"; });
      var firstBad = null;

      fields.forEach(function (el) {
        var msg = validateLeadField(el);
        if (msg) {
          setFieldErr(el, msg);
          if (!firstBad) firstBad = el;
        }
      });

      if (firstBad) {
        try { firstBad.focus(); } catch (err) {}
        return;
      }

      var dir = form.getAttribute("data-lead-form");
      var rows = [];
      if (dir === "shop") {
        rows.push(["Направление", "Интернет-магазин a-a.by"]);
        rows.push(["VIN / авто", form.elements.query.value.trim()]);
        rows.push(["Что нужно", form.elements.need.value]);
        rows.push(["Телефон", form.elements.phone.value.trim()]);
      } else {
        rows.push(["Направление", "СТО «АвтоАптека»"]);
        rows.push(["Услуга", form.elements.service.value]);
        rows.push(["Марка авто", form.elements.car.value.trim()]);
        if (form.elements.day.value) rows.push(["Удобный день", form.elements.day.value]);
        rows.push(["Телефон", form.elements.phone.value.trim()]);
        rows.push(["Адрес", "Янки Купалы, 19А/2"]);
      }

      fillDoneList(leadDoneList, rows);
      leadForms.forEach(function (f) { f.hidden = true; });
      if (leadDone) {
        leadDone.hidden = false;
        var rb = $("#leadReset");
        if (rb) setTimeout(function () { try { rb.focus({ preventScroll: true }); } catch (err) {} }, 40);
      }
    });
  });

  var leadReset = $("#leadReset");
  if (leadReset) {
    leadReset.addEventListener("click", function () {
      var dir = activeLeadDir();
      resetLeadForms(dir);
      setLeadTab(dir);
      var f = $('[data-lead-form="' + dir + '"]', modalLead);
      if (f) {
        var first = f.querySelector("input, select");
        if (first) { try { first.focus({ preventScroll: true }); } catch (err) {} }
      }
    });
  }

  /* =========================================================
     12. Global click: open / close triggers
     ========================================================= */
  doc.addEventListener("click", function (e) {
    var closeEl = e.target.closest ? e.target.closest("[data-close]") : null;
    if (closeEl) {
      var m = closeEl.closest(".modal");
      if (m) { closeModal(m); return; }
    }

    var privacyBtn = e.target.closest ? e.target.closest("[data-open-privacy]") : null;
    if (privacyBtn) {
      e.preventDefault();
      openPrivacy(privacyBtn);
      closeNav();
      closePhones();
      return;
    }

    var leadBtn = e.target.closest ? e.target.closest("[data-open-lead]") : null;
    if (leadBtn) {
      e.preventDefault();
      openLead(leadBtn.getAttribute("data-open-lead"), leadBtn, leadBtn.getAttribute("data-need"));
      closeNav();
      closePhones();
    }
  });

  /* =========================================================
     13. Keyboard: Esc closes, Tab is trapped inside modal
     ========================================================= */
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (anyOpenModal()) closeAllModals();
      closeNav();
      closePhones();
      return;
    }
    if (e.key !== "Tab") return;

    var modal = $(".modal.is-open");
    if (!modal) return;
    var focusables = $$("a[href], button:not([disabled]), input:not([type='hidden']):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])", modal)
      .filter(function (el) { return el.getClientRects().length > 0; });

    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];

    if (e.shiftKey && doc.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && doc.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* =========================================================
     14. Route switcher (Google Maps embed + Yandex Maps link)
     ========================================================= */
  var routeLink = $("#routeLink");
  var routeFrame = $("#routeMap");
  var routes = {
    sto: {
      label: "ул. Янки Купалы, 19А/2",
      map: "https://www.google.com/maps?q=" + encodeURIComponent("Брест, улица Янки Купалы, 19А/2") + "&output=embed&hl=ru&z=17",
      url: "https://yandex.by/maps/?text=" + encodeURIComponent("Брест, улица Янки Купалы, 19А/2")
    },
    shop: {
      label: "ул. Ленинградская, 35",
      map: "https://www.google.com/maps?q=" + encodeURIComponent("Брест, улица Ленинградская, 35") + "&output=embed&hl=ru&z=17",
      url: "https://yandex.by/maps/?text=" + encodeURIComponent("Брест, улица Ленинградская, 35")
    }
  };

  initPillbar($("#routeBar"), function (pill) {
    var key = pill.getAttribute("data-route");
    var cfg = routes[key];
    if (!cfg) return;
    if (routeLink) routeLink.href = cfg.url;
    if (routeFrame) {
      if (routeFrame.getAttribute("src") !== cfg.map) routeFrame.src = cfg.map;
      routeFrame.title = "Карта Google: Брест, " + cfg.label;
    }
  });

  /* =========================================================
     15. Date input: no past dates
     ========================================================= */
  var dayInput = $("#ltDay");
  if (dayInput) {
    try { dayInput.min = new Date().toISOString().slice(0, 10); } catch (e) {}
  }
})();
