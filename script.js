// Set this to your deployed Google Apps Script Web App URL when ready.
const FORM_ENDPOINT = "";
const OWNER_EMAIL = "p240081pukpik@gmail.com";
const OWNER_PHONE = "0619316183";
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

document.documentElement.classList.add("js", "js-ready");

// Header scroll depth & reading progress bar
const siteHeader = document.querySelector(".site-header");
if (siteHeader) {
  let scrollTicking = false;
  const updateScrollCue = () => {
    scrollTicking = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    siteHeader.style.setProperty("--scroll-progress", progress.toFixed(4));
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollCue);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrollCue();
}

// Pause Hero living accents when Hero scrolls offscreen
const heroSection = document.querySelector(".hero");
if (heroSection && "IntersectionObserver" in window) {
  const heroObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        heroSection.classList.toggle("is-hero-paused", !entry.isIntersecting);
      });
    },
    { threshold: 0.05 }
  );
  heroObserver.observe(heroSection);
}

// Progressive Scroll Reveal across all 10 lower sections
const revealEls = [...document.querySelectorAll("[data-reveal]")];

function finishReveal(el) {
  if (el.classList.contains("is-reveal-done")) return;
  el.classList.add("is-reveal-done");
  el.style.removeProperty("--reveal-delay");
}

function revealElement(el, immediate = false) {
  if (immediate) {
    el.classList.add("is-revealed", "is-reveal-done");
    el.style.removeProperty("--reveal-delay");
    return;
  }
  if (el.classList.contains("is-revealed")) return;
  el.classList.add("is-revealed");

  const delay = parseInt(el.getAttribute("data-reveal-delay") || "0", 10) || 0;
  const duration = window.innerWidth <= 960 ? 380 : 480;
  const onEnd = (event) => {
    if (event.target === el && (event.propertyName === "transform" || event.propertyName === "opacity")) {
      el.removeEventListener("transitionend", onEnd);
      finishReveal(el);
    }
  };
  el.addEventListener("transitionend", onEnd);
  window.setTimeout(() => {
    el.removeEventListener("transitionend", onEnd);
    finishReveal(el);
  }, delay + duration + 80);
}

function revealAllImmediately() {
  document.documentElement.classList.remove("motion-ready");
  revealEls.forEach((el) => revealElement(el, true));
}

function revealInsideSelector(hash) {
  if (!hash || !hash.startsWith("#") || hash.length < 2) return;
  const target = document.querySelector(hash);
  if (!target) return;
  if (target.hasAttribute("data-reveal")) revealElement(target, true);
  target.querySelectorAll("[data-reveal]").forEach((el) => revealElement(el, true));
}

if (revealEls.length && "IntersectionObserver" in window && !reducedMotionQuery.matches) {
  revealEls.forEach((el) => {
    const delay = el.getAttribute("data-reveal-delay");
    if (delay) el.style.setProperty("--reveal-delay", `${delay}ms`);
  });

  document.documentElement.classList.add("motion-ready");

  // Immediately reveal elements already above or within initial viewport
  const initialCut = window.innerHeight * 0.96;
  revealEls.forEach((el) => {
    if (el.getBoundingClientRect().top <= initialCut) {
      revealElement(el, true);
    }
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealElement(entry.target);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: window.innerWidth <= 960 ? 0.06 : 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  revealEls.forEach((el) => {
    if (!el.classList.contains("is-revealed")) {
      revealObserver.observe(el);
    }
  });

  // Ensure anchor jumps always reveal their target immediately
  if (window.location.hash) revealInsideSelector(window.location.hash);
  window.addEventListener("hashchange", () => revealInsideSelector(window.location.hash));
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", () => revealInsideSelector(anchor.getAttribute("href")));
  });
}

// Stat Count-up (once per page load, skipped when reduced motion is enabled)
const statBand = document.querySelector(".stat-band");
const countEls = [...document.querySelectorAll("[data-count-to]")];
let statsCounted = false;

function runStatCountUp() {
  if (statsCounted || reducedMotionQuery.matches) return;
  statsCounted = true;

  const heroExtraDelay = window.scrollY < 40 && window.innerWidth > 640 ? 420 : 0;

  countEls.forEach((el) => {
    const target = parseInt(el.getAttribute("data-count-to") || "0", 10);
    const duration = parseInt(el.getAttribute("data-count-duration") || "800", 10);
    const delay = parseInt(el.getAttribute("data-count-delay") || "0", 10) + heroExtraDelay;
    const easingType = el.getAttribute("data-count-easing") || "cubic";
    const valueWrap = el.closest(".stat-value");

    if (!target) return;
    el.textContent = "0";

    window.setTimeout(() => {
      if (reducedMotionQuery.matches) {
        el.textContent = String(target);
        return;
      }
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = easingType === "quad" ? 1 - Math.pow(1 - t, 2) : 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(eased * target));
        if (t < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = String(target);
          if (valueWrap) valueWrap.classList.add("is-counted");
        }
      };
      window.requestAnimationFrame(step);
    }, delay);
  });
}

if (statBand && countEls.length && "IntersectionObserver" in window && !reducedMotionQuery.matches) {
  const statObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        runStatCountUp();
        statObserver.disconnect();
      }
    },
    { threshold: 0.35, rootMargin: "0px 0px -36px 0px" }
  );
  statObserver.observe(statBand);
}

// React immediately if user switches OS reduced-motion setting mid-session
if (typeof reducedMotionQuery.addEventListener === "function") {
  reducedMotionQuery.addEventListener("change", (event) => {
    if (event.matches) {
      revealAllImmediately();
      countEls.forEach((el) => {
        el.textContent = el.getAttribute("data-count-to") || el.textContent;
      });
    }
  });
}

// Mobile navigation toggle
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");

if (menuToggle && siteNav) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "เปิดเมนูนำทาง");
    siteNav.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "เปิดเมนูนำทาง" : "ปิดเมนูนำทาง");
    siteNav.classList.toggle("is-open", !isOpen);
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

// Active Nav Highlight (ScrollSpy)
const navLinks = [...document.querySelectorAll(".site-nav a[href^='#']")];
const spySections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if (navLinks.length && spySections.length && "IntersectionObserver" in window) {
  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) {
        setActiveNav(visible[0].target.id);
      }
    },
    { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
  );

  spySections.forEach((section) => observer.observe(section));
}

// Photo-Led Interactive Area Tabs (mouse + keyboard Arrow navigation)
const areaTabs = [...document.querySelectorAll("[data-area-tab]")];
const areaPanels = [...document.querySelectorAll("[data-area-panel]")];

if (areaTabs.length && areaPanels.length) {
  const activateTab = (tab, moveFocus = false) => {
    const targetKey = tab.getAttribute("data-area-tab");
    areaTabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    areaPanels.forEach((panel) => {
      const match = panel.getAttribute("data-area-panel") === targetKey;
      panel.hidden = !match;
      panel.classList.remove("is-active");
      if (match) {
        void panel.offsetWidth;
        panel.classList.add("is-active");
      }
    });
    if (moveFocus) tab.focus();
  };

  areaTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        activateTab(areaTabs[(index + 1) % areaTabs.length], true);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        activateTab(areaTabs[(index - 1 + areaTabs.length) % areaTabs.length], true);
      }
    });
  });
}

// Helper to flash pre-filled fields and sync form quick chips
const form = document.querySelector("#inquiry-form");
const statusBox = document.querySelector("#form-status");
const submitBtn = document.querySelector("#submit-btn");
const areaSelect = document.querySelector("#area-type");
const topicSelect = document.querySelector("#contact-topic");
const detailsTextarea = document.querySelector("#contact-details");
const contactNameInput = document.querySelector("#contact-name");
const contactSection = document.querySelector("#contact");

function setFieldError(field, message) {
  if (!field) return;
  const errorEl = document.querySelector(`#error-${field.name}`);
  if (message) {
    field.setAttribute("aria-invalid", "true");
    if (errorEl) errorEl.textContent = message;
  } else {
    field.removeAttribute("aria-invalid");
    if (errorEl) errorEl.textContent = "";
  }
}

function flashField(el) {
  if (!el) return;
  el.classList.remove("is-prefilled");
  void el.offsetWidth;
  el.classList.add("is-prefilled");
}

function syncChipsForSelect(selectEl) {
  if (!selectEl) return;
  const group = document.querySelector(`[data-sync-select="${selectEl.id}"]`);
  if (!group) return;
  group.querySelectorAll("[data-chip-value]").forEach((chip) => {
    chip.classList.toggle("is-selected", chip.getAttribute("data-chip-value") === selectEl.value);
  });
}

function scrollToContactAndFocus() {
  revealInsideSelector("#contact");
  if (contactSection) {
    contactSection.scrollIntoView({ behavior: reducedMotionQuery.matches ? "auto" : "smooth", block: "start" });
  }
  if (contactNameInput) {
    window.setTimeout(() => contactNameInput.focus({ preventScroll: true }), reducedMotionQuery.matches ? 50 : 450);
  }
}

// Sync clickable form chips with underlying <select> controls
document.querySelectorAll("[data-sync-select]").forEach((group) => {
  const selectId = group.getAttribute("data-sync-select");
  const selectEl = selectId ? document.getElementById(selectId) : null;
  if (!selectEl) return;

  group.querySelectorAll("[data-chip-value]").forEach((chip) => {
    chip.addEventListener("click", () => {
      selectEl.value = chip.getAttribute("data-chip-value") || "";
      setFieldError(selectEl, "");
      syncChipsForSelect(selectEl);
      flashField(selectEl);
    });
  });

  selectEl.addEventListener("change", () => syncChipsForSelect(selectEl));
});

// Pre-fill #area-type when clicking area showcase CTA
document.querySelectorAll("[data-select-area]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const value = btn.getAttribute("data-select-area");
    if (areaSelect && value) {
      areaSelect.value = value;
      setFieldError(areaSelect, "");
      syncChipsForSelect(areaSelect);
      flashField(areaSelect);
    }
    scrollToContactAndFocus();
  });
});

// Pre-fill #contact-topic when clicking careers CTA
document.querySelectorAll("[data-select-topic]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const value = btn.getAttribute("data-select-topic");
    if (topicSelect && value) {
      topicSelect.value = value;
      setFieldError(topicSelect, "");
      syncChipsForSelect(topicSelect);
      flashField(topicSelect);
    }
    scrollToContactAndFocus();
  });
});

// Interactive Preliminary Guard Planner (#planner) with summary ack & changed-row highlight
const plannerState = {
  area: "บ้านในโครงการ / หมู่บ้านจัดสรร",
  posts: "1 จุดประจำการ",
  shift: "ดูแลตลอด 24 ชั่วโมง",
};

const plannerSummaryBox = document.querySelector("#planner-summary");
const summaryMap = {
  area: document.querySelector("#summary-area"),
  posts: document.querySelector("#summary-posts"),
  shift: document.querySelector("#summary-shift"),
};
const applyPlanBtn = document.querySelector("#apply-plan-btn");

function pulseSummaryFeedback(changedEl) {
  if (plannerSummaryBox) {
    window.clearTimeout(plannerSummaryBox._ackTimer);
    plannerSummaryBox.classList.remove("is-updated");
    void plannerSummaryBox.offsetWidth;
    plannerSummaryBox.classList.add("is-updated");
    plannerSummaryBox._ackTimer = window.setTimeout(() => {
      plannerSummaryBox.classList.remove("is-updated");
    }, reducedMotionQuery.matches ? 220 : 440);
  }
  if (changedEl) {
    window.clearTimeout(changedEl._flashTimer);
    changedEl.classList.remove("is-value-updated");
    void changedEl.offsetWidth;
    changedEl.classList.add("is-value-updated");
    changedEl._flashTimer = window.setTimeout(() => {
      changedEl.classList.remove("is-value-updated");
    }, reducedMotionQuery.matches ? 240 : 560);
  }
}

document.querySelectorAll("[data-planner-group]").forEach((group) => {
  const key = group.getAttribute("data-planner-group");
  const buttons = [...group.querySelectorAll(".chip-btn")];
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextVal = btn.getAttribute("data-value") || "";
      const changed = Boolean(key && key in plannerState && nextVal && plannerState[key] !== nextVal);

      buttons.forEach((b) => {
        const selected = b === btn;
        b.classList.toggle("is-selected", selected);
        b.setAttribute("aria-pressed", String(selected));
      });

      if (changed) {
        plannerState[key] = nextVal;
        const targetEl = summaryMap[key];
        if (targetEl) targetEl.textContent = nextVal;
        pulseSummaryFeedback(targetEl);
      }
    });
  });
});

if (applyPlanBtn) {
  applyPlanBtn.addEventListener("click", () => {
    if (topicSelect) {
      topicSelect.value = "ขอรายละเอียดการจัดส่งเจ้าหน้าที่ รปภ.";
      setFieldError(topicSelect, "");
      syncChipsForSelect(topicSelect);
      flashField(topicSelect);
    }
    if (areaSelect) {
      areaSelect.value = plannerState.area;
      setFieldError(areaSelect, "");
      syncChipsForSelect(areaSelect);
      flashField(areaSelect);
    }
    if (detailsTextarea) {
      detailsTextarea.value = `สรุปเบื้องต้นจากหน้าเว็บ: พื้นที่ ${plannerState.area}, จำนวน ${plannerState.posts}, ช่วงเวลา ${plannerState.shift}`;
      flashField(detailsTextarea);
    }
    scrollToContactAndFocus();
  });
}

// 1-Page Executive Company Profile Print / Save PDF
document.querySelectorAll("[data-print-profile]").forEach((btn) => {
  btn.addEventListener("click", () => {
    window.print();
  });
});

// Interactive Accordions (#faq) with smooth grid-row transitions
document.querySelectorAll(".accordion").forEach((group) => {
  const triggers = [...group.querySelectorAll(".accordion-trigger")];
  triggers.forEach((trigger) => {
    const panelId = trigger.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;
    if (panel && !panel.hidden) {
      panel.classList.add("is-open");
    }

    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!expanded));
      if (!panel) return;

      window.clearTimeout(panel._closeTimer);
      if (expanded) {
        panel.classList.remove("is-open");
        if (reducedMotionQuery.matches) {
          panel.hidden = true;
        } else {
          panel._closeTimer = window.setTimeout(() => {
            if (!panel.classList.contains("is-open")) panel.hidden = true;
          }, 250);
        }
      } else {
        panel.hidden = false;
        void panel.offsetHeight;
        panel.classList.add("is-open");
      }
    });
  });
});

// Copy-to-Clipboard with textarea fallback & button state confirmation
document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.getAttribute("data-copy") || "";
    const feedback = btn.parentElement?.querySelector(".copy-feedback");
    let ok = false;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        ok = document.execCommand("copy");
        document.body.removeChild(helper);
      } catch {
        ok = false;
      }
    }

    window.clearTimeout(btn._copyTimer);
    btn.classList.toggle("is-copied", ok);

    if (feedback) {
      feedback.textContent = ok ? "คัดลอกแล้ว" : "คัดลอกไม่สำเร็จ กรุณาคัดลอกด้วยตนเอง";
    }

    btn._copyTimer = window.setTimeout(() => {
      btn.classList.remove("is-copied");
      if (feedback) feedback.textContent = "";
    }, 2400);
  });
});

// Accessible native dialog for pending LINE Official link
const lineDialog = document.querySelector("#line-dialog");
if (lineDialog) {
  document.querySelectorAll("[data-open-line]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (typeof lineDialog.showModal === "function") {
        lineDialog.showModal();
      } else {
        lineDialog.setAttribute("open", "");
      }
    });
  });

  document.querySelectorAll("[data-close-line]").forEach((btn) => {
    btn.addEventListener("click", () => lineDialog.close());
  });

  lineDialog.addEventListener("click", (event) => {
    if (event.target === lineDialog) lineDialog.close();
  });
}

// Inquiry form validation & honest test-mode fallback when endpoint is unset
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

if (form && statusBox && submitBtn) {
  const nameInput = form.elements.name;
  const channelInput = form.elements.channel;
  const topicInput = form.elements.topic;
  const areaInput = form.elements.areaType;
  const detailsInput = form.elements.details;
  const pdpaInput = form.elements.pdpaConsent;

  const validate = () => {
    let valid = true;

    if (nameInput.value.trim().length < 2) {
      setFieldError(nameInput, "กรุณากรอกชื่อผู้ติดต่อ");
      valid = false;
    } else {
      setFieldError(nameInput, "");
    }

    if (channelInput.value.trim().length < 4) {
      setFieldError(channelInput, "กรุณากรอกเบอร์โทรศัพท์ หรือ LINE ID สำหรับติดต่อกลับ");
      valid = false;
    } else {
      setFieldError(channelInput, "");
    }

    if (!topicInput.value.trim()) {
      setFieldError(topicInput, "กรุณาเลือกเรื่องที่ต้องการติดต่อ");
      valid = false;
    } else {
      setFieldError(topicInput, "");
    }

    if (!areaInput.value.trim()) {
      setFieldError(areaInput, "กรุณาเลือกประเภทพื้นที่");
      valid = false;
    } else {
      setFieldError(areaInput, "");
    }

    if (!pdpaInput.checked) {
      setFieldError(pdpaInput, "กรุณายืนยันการยินยอมให้ใช้ข้อมูลส่วนบุคคลเพื่อการติดต่อกลับ");
      valid = false;
    } else {
      setFieldError(pdpaInput, "");
    }

    return valid;
  };

  [nameInput, channelInput, topicInput, areaInput, pdpaInput].forEach((field) => {
    field.addEventListener("input", () => setFieldError(field, ""));
    field.addEventListener("change", () => setFieldError(field, ""));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    statusBox.hidden = true;
    statusBox.classList.remove("is-error");

    if (!validate()) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) {
        firstInvalid.classList.remove("is-shaking");
        void firstInvalid.offsetWidth;
        firstInvalid.classList.add("is-shaking");
        firstInvalid.focus();
      }
      return;
    }

    const payload = {
      name: nameInput.value.trim(),
      channel: channelInput.value.trim(),
      topic: topicInput.value.trim(),
      areaType: areaInput.value.trim(),
      details: detailsInput.value.trim() || "-",
      pdpaConsent: pdpaInput.checked,
      submittedAt: new Date().toISOString(),
    };

    const pdpaText = payload.pdpaConsent ? "ยินยอมแล้ว" : "ยังไม่ยินยอม";

    if (!FORM_ENDPOINT) {
      const subject = encodeURIComponent(`${payload.topic} - ${payload.areaType} (${payload.name})`);
      const body = encodeURIComponent(
        [
          `ชื่อผู้ติดต่อ: ${payload.name}`,
          `เบอร์โทรศัพท์ / LINE ID: ${payload.channel}`,
          `เรื่องที่ต้องการติดต่อ: ${payload.topic}`,
          `ประเภทพื้นที่: ${payload.areaType}`,
          `รายละเอียดเพิ่มเติม: ${payload.details}`,
          `ความยินยอม PDPA: ${pdpaText}`,
        ].join("\n")
      );

      statusBox.innerHTML = `
        <h4>โหมดทดสอบ: ระบบรับข้อความอัตโนมัติกำลังเตรียมเปิดใช้งาน</h4>
        <p>ข้อมูลที่กรอกยังไม่ถูกบันทึกเข้าระบบจริง กรุณากดโทรหรือส่งต่อรายละเอียดทางอีเมลด้านล่างเพื่อติดต่อทีมงานได้ทันที</p>
        <div class="form-status-summary">
          <strong>ชื่อผู้ติดต่อ:</strong> ${escapeHtml(payload.name)}<br>
          <strong>ช่องทางติดต่อกลับ:</strong> ${escapeHtml(payload.channel)}<br>
          <strong>เรื่องที่ต้องการติดต่อ:</strong> ${escapeHtml(payload.topic)}<br>
          <strong>ประเภทพื้นที่:</strong> ${escapeHtml(payload.areaType)}<br>
          <strong>รายละเอียด:</strong> ${escapeHtml(payload.details)}<br>
          <strong>สถานะยินยอม PDPA:</strong> ${pdpaText}
        </div>
        <div class="form-status-actions">
          <a class="btn btn-primary btn-sm" href="tel:${OWNER_PHONE}">โทร 061-931-6183</a>
          <a class="btn btn-outline btn-sm" href="mailto:${OWNER_EMAIL}?subject=${subject}&body=${body}">ส่งต่อทางอีเมล</a>
        </div>
      `;
      statusBox.hidden = false;
      statusBox.scrollIntoView({ behavior: reducedMotionQuery.matches ? "auto" : "smooth", block: "nearest" });
      return;
    }

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = "กำลังส่งข้อมูล...";

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      statusBox.innerHTML = `
        <h4>ส่งข้อมูลเรียบร้อยแล้ว</h4>
        <p>ทีมงานได้รับข้อมูลสอบถามของท่านแล้ว และจะติดต่อกลับโดยเร็วที่สุด</p>
      `;
      statusBox.hidden = false;
      form.reset();
      syncChipsForSelect(topicSelect);
      syncChipsForSelect(areaSelect);
    } catch {
      statusBox.classList.add("is-error");
      statusBox.innerHTML = `
        <h4>ไม่สามารถส่งข้อมูลได้ในขณะนี้</h4>
        <p>กรุณาลองใหม่อีกครั้ง หรือติดต่อโดยตรงที่ <a href="tel:${OWNER_PHONE}">061-931-6183</a> หรือ <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a></p>
      `;
      statusBox.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
}
