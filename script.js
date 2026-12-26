// Set this to your deployed Google Apps Script Web App URL when ready.
const FORM_ENDPOINT = "";
const OWNER_EMAIL = "p240081pukpik@gmail.com";
const OWNER_PHONE = "0619316183";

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
  const areaInput = form.elements.areaType;
  const detailsInput = form.elements.details;

  const validate = () => {
    let valid = true;
    const nameVal = nameInput.value.trim();
    const channelVal = channelInput.value.trim();
    const areaVal = areaInput.value.trim();

    if (nameVal.length < 2) {
      setFieldError(nameInput, "กรุณากรอกชื่อผู้ติดต่อ");
      valid = false;
    } else {
      setFieldError(nameInput, "");
    }

    if (channelVal.length < 4) {
      setFieldError(channelInput, "กรุณากรอกเบอร์โทรศัพท์ หรือ LINE ID สำหรับติดต่อกลับ");
      valid = false;
    } else {
      setFieldError(channelInput, "");
    }

    if (!areaVal) {
      setFieldError(areaInput, "กรุณาเลือกประเภทพื้นที่");
      valid = false;
    } else {
      setFieldError(areaInput, "");
    }

    return valid;
  };

  [nameInput, channelInput, areaInput].forEach((field) => {
    field.addEventListener("input", () => setFieldError(field, ""));
    field.addEventListener("change", () => setFieldError(field, ""));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    statusBox.hidden = true;
    statusBox.classList.remove("is-error");

    if (!validate()) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const payload = {
      name: nameInput.value.trim(),
      channel: channelInput.value.trim(),
      areaType: areaInput.value.trim(),
      details: detailsInput.value.trim() || "-",
      submittedAt: new Date().toISOString(),
    };

    if (!FORM_ENDPOINT) {
      const subject = encodeURIComponent(`สอบถามบริการ รปภ. - ${payload.areaType} (${payload.name})`);
      const body = encodeURIComponent(
        [
          `ชื่อผู้ติดต่อ: ${payload.name}`,
          `เบอร์โทรศัพท์ / LINE ID: ${payload.channel}`,
          `ประเภทพื้นที่: ${payload.areaType}`,
          `รายละเอียดเพิ่มเติม: ${payload.details}`,
        ].join("\n")
      );

      statusBox.innerHTML = `
        <h4>โหมดทดสอบ — ยังไม่ได้เชื่อมต่อระบบรับข้อมูล</h4>
        <p>ยังไม่ได้ตั้งค่า Google Sheets / Apps Script Web App URL ข้อมูลจึงยังไม่ถูกบันทึกเข้าระบบจริง กรุณาส่งต่อทางโทรศัพท์หรืออีเมลด้านล่างแทน</p>
        <div class="form-status-summary">
          <strong>ชื่อผู้ติดต่อ:</strong> ${escapeHtml(payload.name)}<br>
          <strong>ช่องทางติดต่อกลับ:</strong> ${escapeHtml(payload.channel)}<br>
          <strong>ประเภทพื้นที่:</strong> ${escapeHtml(payload.areaType)}<br>
          <strong>รายละเอียด:</strong> ${escapeHtml(payload.details)}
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
