const adminConfig = window.ADMIN_CONFIG;
const meetingConfig = window.MEETING_CONFIG;
const form = document.getElementById("adminForm");
const statusEl = document.getElementById("adminStatus");
const saveButton = document.getElementById("saveConfig");
const tokenInput = document.getElementById("githubToken");
const toggleToken = document.getElementById("toggleToken");

function setStatus(message, state = "") {
  statusEl.textContent = message;
  statusEl.dataset.state = state;
}

function setInput(id, value) {
  document.getElementById(id).value = value ?? "";
}

function getWibDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

function populateForm() {
  if (!meetingConfig) {
    setStatus("config.js tidak dapat dimuat.", "error");
    return;
  }
  setInput("target", getWibDateTime(meetingConfig.target));
  setInput("zoomUrl", meetingConfig.zoomUrl);
  setInput("beforeTitle", meetingConfig.beforeTitle);
  setInput("beforeMessage", meetingConfig.beforeMessage);
  setInput("availableTitle", meetingConfig.availableTitle);
  setInput("availableMessage", meetingConfig.availableMessage);

  saveButton.disabled = !tokenInput.value.trim();
  setStatus("Masukkan token GitHub milikmu untuk mengaktifkan penyimpanan.");
}

function encodeBase64Utf8(value) {
  const bytes = new TextEncoder().encode(value);
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
  return btoa(binary);
}

function githubHeaders(token) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2026-03-10",
  };
}

async function readCurrentFile(apiUrl, token) {
  const response = await fetch(`${apiUrl}?ref=${encodeURIComponent(adminConfig.branch)}`, {
    headers: githubHeaders(token),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Tidak dapat membaca file config.js dari GitHub.");
  return data;
}

function buildConfigSource(values) {
  return `// Konfigurasi meeting. Perubahan dari dashboard admin akan membuat commit baru.\nwindow.MEETING_CONFIG = {\n` +
    `  target: ${JSON.stringify(values.target)},\n` +
    `  zoomUrl: ${JSON.stringify(values.zoomUrl)},\n` +
    `  beforeTitle: ${JSON.stringify(values.beforeTitle)},\n` +
    `  beforeMessage: ${JSON.stringify(values.beforeMessage)},\n` +
    `  availableTitle: ${JSON.stringify(values.availableTitle)},\n` +
    `  availableMessage: ${JSON.stringify(values.availableMessage)},\n` +
    `};\n`;
}

async function saveConfig(event) {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const token = tokenInput.value.trim();
  if (!token) {
    setStatus("Masukkan token GitHub terlebih dahulu.", "error");
    return;
  }

  const data = new FormData(form);
  const dateTime = data.get("target");
  const zoomUrl = new URL(data.get("zoomUrl"));
  if (zoomUrl.protocol !== "https:") {
    setStatus("Link Zoom harus menggunakan HTTPS.", "error");
    return;
  }

  const values = {
    target: `${dateTime}:00+07:00`,
    zoomUrl: zoomUrl.href,
    beforeTitle: data.get("beforeTitle").trim(),
    beforeMessage: data.get("beforeMessage").trim(),
    availableTitle: data.get("availableTitle").trim(),
    availableMessage: data.get("availableMessage").trim(),
  };
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(adminConfig.owner)}/${encodeURIComponent(adminConfig.repo)}/contents/${adminConfig.path.split("/").map(encodeURIComponent).join("/")}`;
  saveButton.disabled = true;
  setStatus("Menyimpan perubahan ke GitHub…");

  try {
    const currentFile = await readCurrentFile(apiUrl, token);
    const response = await fetch(apiUrl, {
      method: "PUT",
      headers: { ...githubHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "Update meeting configuration",
        content: encodeBase64Utf8(buildConfigSource(values)),
        sha: currentFile.sha,
        branch: adminConfig.branch,
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "GitHub gagal menyimpan config.js.");
    setStatus("Berhasil disimpan. GitHub Pages akan diperbarui setelah proses deploy selesai.", "success");
  } catch (error) {
    setStatus(error.message || "Gagal menyimpan perubahan ke GitHub.", "error");
  } finally {
    saveButton.disabled = false;
  }
}

populateForm();
form.addEventListener("submit", saveConfig);
tokenInput.addEventListener("input", () => {
  saveButton.disabled = !tokenInput.value.trim();
  if (tokenInput.value.trim()) setStatus("Token dimasukkan; siap menyimpan konfigurasi.", "success");
  else setStatus("Masukkan token GitHub milikmu untuk mengaktifkan penyimpanan.");
});
toggleToken.addEventListener("click", () => {
  const showToken = tokenInput.type === "password";
  tokenInput.type = showToken ? "text" : "password";
  toggleToken.textContent = showToken ? "Sembunyikan" : "Lihat";
  toggleToken.setAttribute("aria-pressed", String(showToken));
});
window.addEventListener("pagehide", () => {
  tokenInput.value = "";
});
