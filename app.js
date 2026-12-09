
const API_URL = "https://vcf-network-api.giddy6244.workers.dev";

const TARGET = 500;

const WHATSAPP_GROUP_LINK =
  "https://chat.whatsapp.com/HFywG33PEeiEQASdQ8bRDP?s=cl&p=a&iam=2";

// HTML ELEMENTS
const form = document.getElementById("registration-form");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const consentInput = document.getElementById("consent");
const submitButton = document.getElementById("submit-button");
const formMessage = document.getElementById("form-message");

const progressCount = document.getElementById("progress-count");
const progressFill = document.getElementById("progress-fill");
const progressMessage = document.getElementById("progress-message");

// SHOW MESSAGE
function showMessage(message, success = false) {
  formMessage.textContent = message;
  formMessage.style.color = success ? "#a7e5b9" : "#ff8585";
}

// NORMALIZE PHONE
function normalizePhone(phone) {
  return phone.replace(/[\s()-]/g, "");
}

// UPDATE COUNTER
function updateProgress(count) {
  const safeCount = Math.min(Number(count) || 0, TARGET);
  const percentage = (safeCount / TARGET) * 100;

  progressCount.textContent = `${safeCount} / ${TARGET}`;
  progressFill.style.width = `${percentage}%`;

  progressMessage.textContent =
    safeCount >= TARGET
      ? "Registration target reached!"
      : `${TARGET - safeCount} places remaining`;
}

// LOAD LIVE COUNTER
async function loadCounter() {
  try {
    const response = await fetch(`${API_URL}/count`);

    if (!response.ok) {
      throw new Error("Counter unavailable");
    }

    const data = await response.json();
    updateProgress(data.count);
  } catch (error) {
    console.error("Counter error:", error);
    progressMessage.textContent = "Unable to load counter.";
  }
}

// INITIALIZE COUNTER
loadCounter();

// REFRESH COUNTER EVERY 15 SECONDS
setInterval(loadCounter, 15000);

// REGISTRATION
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const phone = normalizePhone(phoneInput.value);

  if (name.length < 2) {
    showMessage("Please enter your full name.");
    return;
  }

  if (!/^\+?[0-9]{10,15}$/.test(phone)) {
    showMessage("Enter a valid phone number.");
    return;
  }

  if (!phone.startsWith("+")) {
    showMessage("Use international format, e.g. +2348012345678.");
    return;
  }

  if (!consentInput.checked) {
    showMessage("Please accept the contact-sharing consent.");
    return;
  }

  submitButton.disabled = true;
  showMessage("Submitting your registration...", true);

  try {
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        phone,
        consent: true
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Registration failed.");
    }

    // Save the private edit code on this device.
    localStorage.setItem(
      "vcf_network_edit_code",
      data.editCode
    );

    localStorage.setItem(
      "vcf_network_phone",
      phone
    );

    showMessage("Registration successful!", true);

    alert(
      "REGISTRATION SUCCESSFUL!\n\n" +
      "Your private edit code is:\n\n" +
      data.editCode +
      "\n\nSave this code. You will need it to update your details later."
    );

    await loadCounter();

    setTimeout(() => {
      window.location.href = WHATSAPP_GROUP_LINK;
    }, 2000);

  } catch (error) {
    console.error("Registration error:", error);
    showMessage(error.message || "Registration failed.");
  } finally {
    submitButton.disabled = false;
  }
});

console.log("VCF Network Cloudflare API connected.");
