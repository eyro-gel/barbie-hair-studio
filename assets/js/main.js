/*
  Barbie Hair Studio · small, dependency-free scripts for the static website.
  Every page works without JavaScript; these add the interactive parts.
  Prices are in PRICES below (keep them in step with the price tables in the HTML).
*/
(function () {
  "use strict";

  var lang = document.documentElement.lang === "th" ? "th" : "en";

  /* ---------- Language choice ---------- */

  // Remember a language picked with a language link (data-lang), in local storage rather
  // than a cookie. The script in the English home page's <head> reads it (AUTO_THAI in
  // content.py), so a picked language wins over the browser's language next time.
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[data-lang]") : null;
    if (!a) return;
    try {
      localStorage.setItem("bhs-lang", a.getAttribute("data-lang"));
    } catch (err) {
      /* storage blocked: the referrer check in the head script still keeps the choice for this visit */
    }
  });

  /* ---------- Cookie banner (Google Analytics consent) ---------- */

  // The Google tag in <head> (GTM_ID in content.py) loads only after a visitor accepts.
  // The choice is kept in local storage ("bhs-consent": "granted" or "denied"). "Cookie
  // settings" in the footer reopens the banner; declining removes the Analytics cookies.
  var consentBox = document.getElementById("consent");
  if (consentBox && window.bhsLoadGoogleTag) {
    var CONSENT_KEY = "bhs-consent";
    var consent = null;
    try {
      consent = localStorage.getItem(CONSENT_KEY);
    } catch (err) {
      /* storage blocked: ask again on each page; nothing loads until the visitor accepts */
    }

    var showConsent = function (focus) {
      consentBox.hidden = false;
      requestAnimationFrame(function () {
        consentBox.classList.add("is-in");
      });
      if (focus) consentBox.querySelector("button").focus();
    };
    var hideConsent = function () {
      consentBox.classList.remove("is-in");
      consentBox.hidden = true;
    };
    var clearAnalyticsCookies = function () {
      var host = location.hostname;
      var domains = ["", host, "." + host];
      var parts = host.split(".");
      if (parts.length > 2) domains.push("." + parts.slice(-2).join("."));
      document.cookie.split(";").forEach(function (c) {
        var name = c.split("=")[0].trim();
        if (!/^_g(a|id|at)/.test(name)) return;
        domains.forEach(function (d) {
          document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : "");
        });
      });
    };
    var choose = function (value) {
      consent = value;
      try {
        localStorage.setItem(CONSENT_KEY, value);
      } catch (err) {
        /* kept for this page only */
      }
      hideConsent();
      if (value === "granted") {
        window.bhsLoadGoogleTag();
      } else {
        window.bhsDenyGoogleTag();
        clearAnalyticsCookies();
        // Analytics already running on this page (accepted earlier): reload so it stops at once.
        if (window.bhsGoogleTag) location.reload();
      }
    };

    consentBox.addEventListener("click", function (e) {
      var b = e.target.closest("[data-consent]");
      if (b) choose(b.getAttribute("data-consent"));
    });
    consentBox.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && (consent === "granted" || consent === "denied")) hideConsent();
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-consent-open]"), function (b) {
      b.hidden = false;
      b.addEventListener("click", function () {
        showConsent(true);
      });
    });
    if (consent !== "granted" && consent !== "denied") showConsent(false);
  }

  /* ---------- Data ---------- */

  // Thai baht per 100 g of hair (Feather 9D: per 200 strands), by length in inches.
  var PRICES = {
    nanoTip: { name: "Nano-Tip", unit: "grams", prices: { 20: 5000, 25: 5500, 30: 6500, 35: 7500 } },
    keratin: { name: "Keratin Bonds", unit: "grams", prices: { 20: 4500, 25: 5500, 30: 6500, 35: 7000 } },
    miniKTip: { name: "Mini K-Tip", unit: "grams", prices: { 20: 5500, 25: 6500, 30: 7500, 35: 8000 } },
    feather: { name: "Feather 9D", unit: "strands", prices: { 20: 9500, 25: 10500, 30: 11500, 35: 12500 } },
  };
  var SPECIAL_COLOUR = 1000;
  var LINE_ID = "@335rcddm";
  var WHATSAPP = "66612093326";

  var T = {
    en: {
      inches: "in",
      g: "g",
      strands: "strands",
      per100: "per 100 g",
      per200: "per 200 strands",
      atConsultation: "At consultation",
      special: "special colour",
      openUntil: "Open now until 7 PM",
      closed: "Closed now",
      today: "Today",
      from: "From",
      notSure: "Not sure yet",
      dateFormat: function (d) {
        return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Bangkok", weekday: "long", day: "numeric", month: "long" }).format(d);
      },
      time: function (slot) {
        var h = Number(slot.split(":")[0]);
        return (h % 12 || 12) + ":00 " + (h < 12 ? "AM" : "PM");
      },
      errors: {
        service: "Choose a service to continue.",
        date: "Choose a date and time to continue.",
        name: "Enter your name so the studio knows who is booking.",
        phone: "Enter a phone number so the studio can confirm.",
      },
      message: {
        hello: "Hello Barbie Hair Studio, I would like to book an appointment.",
        service: "Service",
        method: "Method",
        length: "Length",
        estimate: "Estimate shown on website",
        date: "Date",
        time: "Time",
        name: "Name",
        phone: "Phone",
        via: "Contact me via",
        notes: "Notes",
      },
    },
    th: {
      inches: "นิ้ว",
      g: "กรัม",
      strands: "เส้น",
      per100: "ต่อ 100 กรัม",
      per200: "ต่อ 200 เส้น",
      atConsultation: "แจ้งราคาในวันปรึกษา",
      special: "สีพิเศษ",
      openUntil: "เปิดอยู่ ถึง 19:00 น.",
      closed: "ปิดอยู่ตอนนี้",
      today: "วันนี้",
      from: "เริ่มต้น",
      notSure: "ยังไม่แน่ใจ",
      dateFormat: function (d) {
        var p = function (o) {
          return new Intl.DateTimeFormat("th-TH", Object.assign({ timeZone: "Asia/Bangkok" }, o)).format(d);
        };
        return p({ weekday: "long" }) + "ที่ " + p({ day: "numeric" }) + " " + p({ month: "long" });
      },
      time: function (slot) {
        return slot + " น.";
      },
      errors: {
        service: "กรุณาเลือกบริการ",
        date: "กรุณาเลือกวันและเวลา",
        name: "กรุณากรอกชื่อ เพื่อให้ร้านทราบว่าใครเป็นผู้จอง",
        phone: "กรุณากรอกเบอร์โทรศัพท์ เพื่อให้ร้านติดต่อยืนยัน",
      },
      message: {
        hello: "สวัสดีค่ะ/ครับ Barbie Hair Studio ขอจองคิวตามรายละเอียดนี้",
        service: "บริการ",
        method: "เทคนิค",
        length: "ความยาว",
        estimate: "ราคาประมาณจากเว็บไซต์",
        date: "วันที่",
        time: "เวลา",
        name: "ชื่อ",
        phone: "เบอร์โทร",
        via: "ติดต่อกลับทาง",
        notes: "หมายเหตุ",
      },
    },
  }[lang];

  var baht = function (n) {
    return "฿" + Number(n).toLocaleString("en-US");
  };
  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header: shadow once scrolled ---------- */
  var setScrolled = function () {
    document.body.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  setScrolled();
  window.addEventListener("scroll", setScrolled, { passive: true });

  /* ---------- Phone menu ---------- */
  var toggle = $(".burger");
  var menu = $("#site-menu");
  if (toggle && menu) {
    var others = $$("body > *").filter(function (el) {
      return el !== menu && !el.classList.contains("site-header") && el.tagName !== "SCRIPT";
    });
    var setMenu = function (open, restoreFocus) {
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? toggle.dataset.close : toggle.dataset.open);
      menu.setAttribute("aria-hidden", String(!open));
      menu.inert = !open;
      others.forEach(function (el) {
        el.inert = open;
      });
      if (open) {
        // Focus once the menu is visible.
        window.requestAnimationFrame(function () {
          var first = $("a", menu);
          if (first) first.focus();
        });
      } else if (restoreFocus) {
        toggle.focus();
      }
    };
    menu.inert = true;
    toggle.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("menu-open"), true);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) setMenu(false, true);
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () {
        setMenu(false, false);
      });
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1024 && document.body.classList.contains("menu-open")) setMenu(false, false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* ---------- In-page section nav ---------- */
  var sectionNav = $(".section-nav");
  if (sectionNav && "IntersectionObserver" in window) {
    var links = $$("a", sectionNav);
    var setActive = function (id) {
      links.forEach(function (a) {
        var on = a.getAttribute("href") === "#" + id;
        if (on) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
        if (on && a.scrollIntoView) a.parentElement.parentElement.scrollLeft = a.offsetLeft - 24;
      });
    };
    var sio = new IntersectionObserver(
      function (entries) {
        var visible = entries.filter(function (e) {
          return e.isIntersecting;
        });
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: "-130px 0px -55% 0px" }
    );
    links.forEach(function (a) {
      var target = document.getElementById(a.getAttribute("href").slice(1));
      if (target) sio.observe(target);
    });
  }

  /* ---------- One-page menu: highlight the section in view ---------- */
  var anchors = $$('.nav-links a[href^="#"]');
  if (anchors.length && "IntersectionObserver" in window) {
    var markSection = function (id) {
      anchors.forEach(function (a) {
        if (id && a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    };
    var nio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) markSection(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    $$("main > section").forEach(function (section) {
      nio.observe(section);
    });
  }

  /* ---------- Before and after slider ---------- */
  $$(".compare").forEach(function (box) {
    var range = $("input", box);
    var set = function () {
      box.style.setProperty("--pos", range.value + "%");
    };
    range.addEventListener("input", set);
    set();
  });

  /* ---------- Home: before and after photos ---------- */
  $$("[data-ba]").forEach(function (wrap) {
    var tabs = $$(".ba-tab", wrap);
    var figure = $(".ba-photo", wrap);
    var img = $("img", figure);
    var loaded = function () {
      figure.classList.remove("is-loading");
    };
    // Fetch a photo before it is chosen, so switching feels instant.
    var preload = function (tab) {
      if (tab.dataset.preloaded) return;
      tab.dataset.preloaded = "1";
      var pre = new Image();
      pre.sizes = img.sizes;
      pre.srcset = tab.dataset.srcset;
      pre.src = tab.dataset.src;
    };
    img.addEventListener("load", loaded);
    img.addEventListener("error", loaded);
    tabs.forEach(function (tab) {
      tab.addEventListener("pointerenter", function () {
        preload(tab);
      });
      tab.addEventListener("focus", function () {
        preload(tab);
      });
      tab.addEventListener("click", function () {
        if (tab.getAttribute("aria-pressed") === "true") return;
        tabs.forEach(function (t) {
          t.setAttribute("aria-pressed", String(t === tab));
        });
        figure.classList.add("is-loading");
        img.srcset = tab.dataset.srcset;
        img.src = tab.dataset.src;
        img.alt = tab.dataset.alt;
        if (img.complete) loaded();
      });
    });
  });

  /* ---------- Shareable choices in the address bar ---------- */
  var readParams = function () {
    try {
      return new URLSearchParams(window.location.search);
    } catch (e) {
      return null;
    }
  };
  var writeParams = function (values, defaults) {
    if (!window.history || !window.history.replaceState) return;
    var p = readParams() || new URLSearchParams();
    Object.keys(values).forEach(function (k) {
      if (values[k] === defaults[k]) p.delete(k);
      else p.set(k, values[k]);
    });
    var q = p.toString();
    window.history.replaceState(null, "", window.location.pathname + (q ? "?" + q : "") + window.location.hash);
  };
  var preselect = function (form, name, value) {
    var input = value && form.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (input) input.checked = true;
  };

  /* ---------- Home: find your length ---------- */
  var picker = $("[data-length-picker]");
  if (picker) {
    var params = readParams();
    if (params) {
      preselect(picker, "method", params.get("method"));
      preselect(picker, "length", params.get("length"));
    }
    var updatePicker = function (animate) {
      var method = picker.querySelector('input[name="method"]:checked').value;
      var length = picker.querySelector('input[name="length"]:checked').value;
      var m = PRICES[method];
      // Row prices follow the chosen method.
      $$(".len-row", picker).forEach(function (row) {
        var inch = row.querySelector("input").value;
        if (inch !== "40") row.querySelector(".p").textContent = baht(m.prices[inch]);
      });
      var out = $(".price-big", picker);
      var row = picker.querySelector('input[name="length"]:checked').closest(".len-row");
      out.textContent = length === "40" ? T.atConsultation : baht(m.prices[length]);
      out.classList.toggle("is-text", length === "40");
      if (animate && !reduceMotion) {
        out.classList.remove("bump");
        void out.offsetWidth;
        out.classList.add("bump");
      }
      $("[data-summary]", picker).textContent = m.name + " · " + length + " " + T.inches + " (" + row.dataset.cm + ") · " + (m.unit === "grams" ? T.per100 : T.per200);
      $("[data-feather-note]", picker).hidden = m.unit !== "strands";
      $(".bar span", picker).style.transform = "scaleX(" + (Number(length) - 15) / 25 + ")";
      writeParams({ method: method, length: length }, { method: "nanoTip", length: "25" });
    };
    picker.addEventListener("change", function () {
      updatePicker(true);
    });
    updatePicker(false);
  }

  /* ---------- Prices: estimator ---------- */
  var est = $("[data-estimator]");
  if (est) {
    var ep = readParams();
    if (ep) {
      preselect(est, "method", ep.get("method"));
      preselect(est, "length", ep.get("length"));
      var amt = ep.get("amount");
      if (amt) {
        var method0 = est.querySelector('input[name="method"]:checked').value;
        $$('[data-amounts]', est).forEach(function (group) {
          group.hidden = group.dataset.amounts !== PRICES[method0].unit;
        });
        preselect(est, "amount", amt);
      }
      if (ep.get("special") === "1") est.querySelector('input[name="special"]').checked = true;
    }
    var lastUnit = null;
    var updateEstimate = function () {
      var method = est.querySelector('input[name="method"]:checked').value;
      var m = PRICES[method];
      // Show the amount options for this method's unit (grams or strands).
      $$("[data-amounts]", est).forEach(function (group) {
        var on = group.dataset.amounts === m.unit;
        group.hidden = !on;
        $$("input", group).forEach(function (i) {
          i.disabled = !on;
        });
      });
      if (lastUnit && lastUnit !== m.unit) {
        var def = est.querySelector('[data-amounts="' + m.unit + '"] input[data-default]');
        if (def) def.checked = true;
      }
      lastUnit = m.unit;
      var amountInput = est.querySelector('[data-amounts="' + m.unit + '"] input:checked') || est.querySelector('[data-amounts="' + m.unit + '"] input[data-default]');
      amountInput.checked = true;
      var qty = Number(amountInput.value);
      var length = est.querySelector('input[name="length"]:checked').value;
      var special = est.querySelector('input[name="special"]').checked;
      var per = m.unit === "grams" ? 100 : 200;
      var total = (m.prices[length] * qty) / per + (special ? SPECIAL_COLOUR : 0);
      $(".price-big", est).textContent = baht(total);
      $("[data-unit-note]", est).textContent = $("[data-unit-note]", est).dataset[m.unit];
      $("[data-summary]", est).textContent =
        m.name + ", " + length + " " + T.inches + ", " + qty + " " + (m.unit === "grams" ? T.g : T.strands) + (special ? ", " + T.special : "") + ".";
      writeParams(
        { method: method, length: length, amount: String(qty), special: special ? "1" : "0" },
        { method: "nanoTip", length: "25", amount: "150", special: "0" }
      );
    };
    est.addEventListener("change", updateEstimate);
    updateEstimate();
  }

  /* ---------- Opening hours: today and open now (Chiang Mai time) ---------- */
  var bangkokNow = function () {
    var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Bangkok", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    var get = function (t) {
      var f = parts.filter(function (p) {
        return p.type === t;
      })[0];
      return f ? f.value : "";
    };
    return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
  };
  var now = bangkokNow();
  var isOpen = now.day >= 1 && now.day <= 6 && now.minutes >= 600 && now.minutes < 1140;
  $$("[data-status]").forEach(function (el) {
    el.textContent = isOpen ? T.openUntil : T.closed;
    el.className = "status " + (isOpen ? "status--open" : "status--closed");
    el.hidden = false;
  });
  $$(".hours-table tr[data-day]").forEach(function (tr) {
    if (Number(tr.dataset.day) === now.day) {
      tr.classList.add("is-today");
      tr.setAttribute("aria-current", "date");
      var th = tr.querySelector("th");
      var tag = document.createElement("span");
      tag.className = "today";
      tag.textContent = T.today;
      th.appendChild(tag);
    }
  });

  /* ---------- Map: loads from Google only when asked ---------- */
  $$("[data-map]").forEach(function (box) {
    var btn = $("[data-map-show]", box);
    if (!btn) return;
    btn.addEventListener("click", function () {
      var frame = document.createElement("iframe");
      frame.src = box.dataset.map;
      frame.title = box.dataset.title;
      frame.loading = "lazy";
      frame.referrerPolicy = "no-referrer-when-downgrade";
      box.innerHTML = "";
      box.appendChild(frame);
    });
  });

  /* ---------- Booking request ---------- */
  var form = $("[data-booking]");
  if (form) {
    // The next 14 days the studio is open (Monday to Saturday), starting tomorrow.
    var dateSelect = form.querySelector('select[name="date"]');
    var cursor = new Date();
    var added = 0;
    while (added < 14) {
      cursor = new Date(cursor.getTime() + 86400000);
      var wd = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Bangkok", weekday: "short" }).format(cursor);
      if (wd === "Sun") continue;
      var opt = document.createElement("option");
      opt.value = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(cursor);
      opt.textContent = T.dateFormat(cursor);
      dateSelect.appendChild(opt);
      added++;
    }
    $$('select[name="time"] option[value]', form).forEach(function (o) {
      if (o.value) o.textContent = T.time(o.value);
    });

    var extFields = $("[data-extension-fields]", form);
    var estimateBox = $("[data-estimate]", form);
    var updateBooking = function () {
      var service = form.querySelector('input[name="service"]:checked');
      extFields.hidden = !(service && service.value === "extensions");
      var method = form.querySelector('select[name="method"]').value;
      var length = form.querySelector('select[name="length"]').value;
      var m = PRICES[method];
      if (m && length && length !== "40") {
        estimateBox.hidden = false;
        $("strong", estimateBox).textContent = T.from + " " + baht(m.prices[length]);
        $("span", estimateBox).textContent = " " + (m.unit === "grams" ? T.per100 : T.per200);
      } else {
        estimateBox.hidden = true;
      }
    };
    form.addEventListener("change", updateBooking);
    updateBooking();

    var showError = function (name, message) {
      var el = form.querySelector('[data-error="' + name + '"]');
      if (el) el.textContent = message || "";
    };
    var labelOf = function (select) {
      return select.value ? select.options[select.selectedIndex].textContent : "";
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var channel = e.submitter && e.submitter.value === "whatsapp" ? "whatsapp" : "line";
      var service = form.querySelector('input[name="service"]:checked');
      var date = form.querySelector('select[name="date"]');
      var time = form.querySelector('select[name="time"]');
      var name = form.querySelector('input[name="name"]');
      var phone = form.querySelector('input[name="phone"]');
      var errors = {
        service: service ? "" : T.errors.service,
        date: date.value && time.value ? "" : T.errors.date,
        name: name.value.trim() ? "" : T.errors.name,
        phone: phone.value.trim().length >= 6 ? "" : T.errors.phone,
      };
      Object.keys(errors).forEach(function (k) {
        showError(k, errors[k]);
      });
      var firstBad = Object.keys(errors).filter(function (k) {
        return errors[k];
      })[0];
      if (firstBad) {
        var target = { service: form.querySelector('input[name="service"]'), date: date.value ? time : date, name: name, phone: phone }[firstBad];
        target.focus();
        return;
      }

      var M = T.message;
      var isExt = service.value === "extensions";
      var method = form.querySelector('select[name="method"]');
      var length = form.querySelector('select[name="length"]');
      var via = form.querySelector('input[name="via"]:checked');
      var notes = form.querySelector('textarea[name="notes"]').value.trim();
      var estimate = !estimateBox.hidden ? $("strong", estimateBox).textContent + $("span", estimateBox).textContent : "";
      var lines = [
        M.hello,
        "",
        M.service + ": " + service.dataset.label,
        isExt && method.value ? M.method + ": " + labelOf(method) : "",
        isExt && length.value ? M.length + ": " + labelOf(length) : "",
        isExt && estimate ? M.estimate + ": " + estimate : "",
        M.date + ": " + labelOf(date),
        M.time + ": " + labelOf(time),
        M.name + ": " + name.value.trim(),
        M.phone + ": " + phone.value.trim(),
        via ? M.via + ": " + via.dataset.label : "",
        notes ? M.notes + ": " + notes : "",
      ].filter(function (l, i) {
        return l !== "" || i === 1;
      });
      var text = lines.join("\n");
      var url = channel === "whatsapp" ? "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text) : "https://line.me/R/oaMessage/" + LINE_ID + "/?" + encodeURIComponent(text);
      window.open(url, "_blank", "noopener");
      var done = $("[data-done]", form);
      done.hidden = false;
      done.focus();
    });
  }
})();
