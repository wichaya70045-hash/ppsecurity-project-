// Set this to your deployed Google Apps Script Web App URL when ready.
const FORM_ENDPOINT = "";
const OWNER_EMAIL = "p240081pukpik@gmail.com";
const OWNER_PHONE = "0619316183";
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

document.documentElement.classList.add("js-ready");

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

// Interactive Accordions (#standards & #faq) with smooth grid-row transitions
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

// Pre-fill #area-type and focus #contact-name when clicking an area card CTA
const areaSelect = document.querySelector("#area-type");
const contactNameInput = document.querySelector("#contact-name");
const contactSection = document.querySelector("#contact");

document.querySelectorAll("[data-select-area]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const value = btn.getAttribute("data-select-area");
    if (areaSelect && value) {
      areaSelect.value = value;
      setFieldError(areaSelect, "");
      areaSelect.classList.remove("is-prefilled");
      void areaSelect.offsetWidth;
      areaSelect.classList.add("is-prefilled");
    }
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: reducedMotionQuery.matches ? "auto" : "smooth", block: "start" });
    }
    if (contactNameInput) {
      window.setTimeout(() => contactNameInput.focus({ preventScroll: true }), reducedMotionQuery.matches ? 50 : 450);
    }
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
const form = document.querySelector("#inquiry-form");
const statusBox = document.querySelector("#form-status");
const submitBtn = document.querySelector("#submit-btn");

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
        <h4>โหมดทดสอบ: ยังไม่ได้เชื่อมต่อระบบรับข้อมูล</h4>
        <p>ยังไม่ได้ตั้งค่า Google Sheets / Apps Script Web App URL ข้อมูลจึงยังไม่ถูกบันทึกเข้าระบบจริง กรุณาส่งต่อทางโทรศัพท์หรืออีเมลด้านล่างแทน</p>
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
      statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
