const config = window.MEETING_CONFIG;

const title = document.getElementById("title");
const message = document.getElementById("message");
const eyebrow = document.getElementById("eyebrow");
const countdown = document.getElementById("countdown");
const zoomLink = document.getElementById("zoomLink");
const meetingTime = document.getElementById("meetingTime");
const zoomCardTitle = document.getElementById("zoomCardTitle");
const zoomCardMessage = document.getElementById("zoomCardMessage");

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
let currentState = null;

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
  zoomLink.hidden = false;
  zoomLink.href = config.zoomUrl;
  zoomLink.removeAttribute("aria-disabled");
  zoomLink.removeAttribute("tabindex");
  zoomLink.classList.remove("is-pending");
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
  zoomLink.hidden = false;
  zoomLink.removeAttribute("href");
  zoomLink.setAttribute("aria-disabled", "true");
  zoomLink.setAttribute("tabindex", "-1");
  zoomLink.classList.add("is-pending");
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
    zoomLink.hidden = true;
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
if (window.lottie) loadCharacter();
else window.addEventListener("load", loadCharacter, { once: true });
