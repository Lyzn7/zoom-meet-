const config = window.MEETING_CONFIG;

const title = document.getElementById("title");
const message = document.getElementById("message");
const eyebrow = document.getElementById("eyebrow");
const countdown = document.getElementById("countdown");
const zoomCard = document.getElementById("zoomCard");
const zoomLink = document.getElementById("zoomLink");
const zoomActions = document.getElementById("zoomActions");
const copyZoomLink = document.getElementById("copyZoomLink");
const copyLinkLabel = document.getElementById("copyLinkLabel");
const copyFeedback = document.getElementById("copyFeedback");
const meetingTime = document.getElementById("meetingTime");
const zoomCardTitle = document.getElementById("zoomCardTitle");
const zoomCardMessage = document.getElementById("zoomCardMessage");

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
let currentState = null;
let copyFeedbackTimer;

function formatMeetingTime(value) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function setTitle(value) {
  const words = value.split(/\s+/);
  const accentStart = Math.max(0, words.length - 2);
  title.replaceChildren();
  if (accentStart > 0) {
    title.append(document.createTextNode(`${words.slice(0, accentStart).join(" ")} `));
  }
  const accent = document.createElement("span");
  accent.className = "gradient-text";
  accent.textContent = words.slice(accentStart).join(" ");
  title.append(accent);
}

function setAvailable() {
  if (currentState === "available") return;
  currentState = "available";
  setTitle(config.availableTitle);
  message.textContent = config.availableMessage;
  eyebrow.textContent = "Meeting aktif";
  countdown.hidden = true;
  zoomActions.hidden = false;
  zoomLink.href = config.zoomUrl;
  zoomCard.classList.remove("is-pending");
  zoomCardTitle.textContent = "Akses Ruangan Zoom";
  zoomCardMessage.textContent = "Meeting sudah dimulai · klik untuk bergabung";
  meetingTime.textContent = `Meeting dimulai: ${formatMeetingTime(config.target)} WIB`;
}

function setUnavailable() {
  if (currentState === "unavailable") return;
  currentState = "unavailable";
  setTitle(config.beforeTitle);
  message.textContent = config.beforeMessage;
  eyebrow.textContent = "Waktu menuju meeting";
  countdown.hidden = false;
  zoomActions.hidden = true;
  zoomLink.removeAttribute("href");
  zoomCard.classList.add("is-pending");
  zoomCardTitle.textContent = "Link Zoom belum tersedia";
  zoomCardMessage.textContent = "Tautan akan aktif saat jadwal meeting dimulai.";
  meetingTime.textContent = `Meeting dijadwalkan: ${formatMeetingTime(config.target)} WIB`;
}

function updateCountdown() {
  const targetTime = new Date(config?.target).getTime();

  if (Number.isNaN(targetTime)) {
    eyebrow.textContent = "Konfigurasi tidak valid";
    title.textContent = "Waktu meeting belum dapat dibaca";
    message.textContent = "Periksa format target di file config.js.";
    countdown.hidden = true;
    zoomCard.hidden = true;
    meetingTime.textContent = "";
    return;
  }

  const remaining = targetTime - Date.now();

  if (remaining <= 0) {
    setAvailable();
    return;
  }

  setUnavailable();

  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  setCountdownValue(daysEl, String(days));
  setCountdownValue(hoursEl, String(hours).padStart(2, "0"));
  setCountdownValue(minutesEl, String(minutes).padStart(2, "0"));
  setCountdownValue(secondsEl, String(seconds).padStart(2, "0"));
}

function setCountdownValue(element, value) {
  if (element.textContent === value) return;
  element.textContent = value;
  element.classList.remove("tick");
  // Restart the short number transition only when that value changes.
  void element.offsetWidth;
  element.classList.add("tick");
}

async function copyMeetingLink() {
  const link = config?.zoomUrl;
  if (!link) return;

  try {
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(link);
        copied = true;
      } catch {
        // Try the document copy fallback when clipboard permission is denied.
      }
    }

    if (!copied && document.execCommand) {
      const field = document.createElement("textarea");
      field.value = link;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try {
        copied = document.execCommand("copy");
      } finally {
        field.remove();
      }
    }
    if (!copied) throw new Error("Clipboard is unavailable");

    copyLinkLabel.textContent = "Link tersalin";
    copyFeedback.textContent = "Link Zoom berhasil disalin.";
  } catch (error) {
    copyLinkLabel.textContent = "Coba salin lagi";
    copyFeedback.textContent = "Link tidak bisa disalin otomatis di browser ini.";
  }

  window.clearTimeout(copyFeedbackTimer);
  copyFeedbackTimer = window.setTimeout(() => {
    copyLinkLabel.textContent = "Salin link";
    copyFeedback.textContent = "";
  }, 2400);
}

function loadCharacter() {
  const mount = document.getElementById("rocketCharacter");
  if (!mount || !window.lottie) return;
  try {
    const animation = window.lottie.loadAnimation({
      container: mount,
      renderer: "svg",
      loop: true,
      autoplay: true,
      path: "./businessman-rocket.json",
      rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
    });
    animation.addEventListener("DOMLoaded", () => mount.classList.add("lottie-ready"));
  } catch (error) {
    console.error("Animasi karakter gagal dimuat; menampilkan ilustrasi cadangan.", error);
  }
}

updateCountdown();
window.setInterval(updateCountdown, 1000);
copyZoomLink.addEventListener("click", copyMeetingLink);
if (window.lottie) loadCharacter();
else window.addEventListener("load", loadCharacter, { once: true });
