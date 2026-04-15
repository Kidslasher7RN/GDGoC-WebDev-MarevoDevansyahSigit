const participants = [];
let registrationCounter = 1;

const beltLabelMap = {
  putih: "Sabuk Putih",
  kuning: "Sabuk Kuning",
  oranye: "Sabuk Oranye",
  hijau: "Sabuk Hijau",
  biru: "Sabuk Biru",
  coklat: "Sabuk Coklat",
  hitam: "Sabuk Hitam",
};

const form = document.getElementById("registration-form");
const nameInput = document.getElementById("name");
const whatsappInput = document.getElementById("whatsapp");
const beltSelect = document.getElementById("belt");
const waCheckbox = document.getElementById("join-wa");
const registerBtn = document.getElementById("register-btn");
const participantsList = document.getElementById("participants-list");
const errorEl = document.getElementById("error-message");
const successEl = document.getElementById("success-message");
const tagLine = document.querySelector(".tagline");
tagLine.innerText = `Pendaftaran peserta seleksi lomba silat STS Jawa Timur ${new Date().getFullYear()}`;

const aboutText = document.querySelector(".about-text");
aboutText.innerText = `Portal pendaftaran peserta seleksi lomba silat STS region Jawa TImur tahun ${new Date().getFullYear()}`;

function syncRegisterButtonState() {
  if (!registerBtn) return;
  registerBtn.disabled = !waCheckbox.checked;
}

syncRegisterButtonState();
waCheckbox.addEventListener("change", syncRegisterButtonState);

const successModal = document.getElementById("success-modal");
const modalRegNo = document.getElementById("modal-regno");
const modalName = document.getElementById("modal-name");
const modalWA = document.getElementById("modal-wa");
const modalBelt = document.getElementById("modal-belt");
const modalDate = document.getElementById("modal-date");

function formatSelectionDate(dateLike) {
  const date = dateLike instanceof Date ? dateLike : new Date(dateLike);
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(date);
}

function randomSelectionDateISO() {
  const now = Date.now();
  const fiveDaysMs = 5 * 24 * 60 * 60 * 1000;
  const randomOffset = Math.floor(Math.random() * (fiveDaysMs + 1));
  return new Date(now + randomOffset).toISOString();
}

function openSuccessModal(participant) {
  if (!successModal) return;

  modalRegNo.textContent = participant.regNo;
  modalName.textContent = participant.name;
  modalWA.textContent = participant.whatsapp;
  modalBelt.textContent = participant.beltLabel;
  modalDate.textContent = formatSelectionDate(participant.selectionDate);

  successModal.classList.add("is-open");
  successModal.setAttribute("aria-hidden", "false");
}

function closeSuccessModal() {
  if (!successModal) return;
  successModal.classList.remove("is-open");
  successModal.setAttribute("aria-hidden", "true");
}

if (successModal) {
  successModal.addEventListener("click", (event) => {
    const target = event.target;
    if (target instanceof HTMLElement && target.dataset.close === "true") {
      closeSuccessModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && successModal.classList.contains("is-open")) {
      closeSuccessModal();
    }
  });
}

function renderParticipants() {
  participantsList.innerHTML = "";

  for (const p of participants) {
    const li = document.createElement("li");
    li.classList.add("participant-item");

    const header = document.createElement("div");
    header.classList.add("participant-header");

    const regBadge = document.createElement("span");
    regBadge.classList.add("reg-badge");
    regBadge.textContent = `#${p.regNo}`;

    const nameEl = document.createElement("span");
    nameEl.classList.add("participant-name");
    nameEl.textContent = p.name;

    header.appendChild(regBadge);
    header.appendChild(nameEl);

    const details = document.createElement("div");
    details.classList.add("participant-details");

    const waEl = document.createElement("span");
    waEl.classList.add("participant-wa");
    waEl.textContent = p.whatsapp;

    const beltBadge = document.createElement("span");
    beltBadge.classList.add("belt-badge", `belt-${p.belt}`);
    beltBadge.textContent = p.beltLabel;

    const dateEl = document.createElement("span");
    dateEl.classList.add("date-badge");
    dateEl.textContent = formatSelectionDate(p.selectionDate);

    details.appendChild(waEl);
    details.appendChild(beltBadge);
    details.appendChild(dateEl);

    if (p.joinWA) {
      const joinBadge = document.createElement("span");
      joinBadge.classList.add("join-badge");
      joinBadge.textContent = "terdaftar";
      details.appendChild(joinBadge);
    }

    li.appendChild(header);
    li.appendChild(details);

    participantsList.appendChild(li);
  }
}

function addParticipant(participant) {
  participants.push(participant);
  renderParticipants();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const whatsapp = whatsappInput.value.trim();
  const belt = beltSelect.value;
  const joinWA = waCheckbox.checked;

  if (!joinWA) {
    errorEl.textContent = "Centang '(data yang dimasukkan sudah benar)' untuk melanjutkan.";
    successEl.textContent = "";
    return;
  }

  if (!name || !whatsapp || !belt) {
    errorEl.textContent = "Name, WhatsApp number, and belt are required.";
    successEl.textContent = "";
    return;
  }

  const digitsOnly = whatsapp.replace(/[^\d]/g, "");
  if (digitsOnly.length < 8) {
    errorEl.textContent = "Please enter a valid WhatsApp number.";
    successEl.textContent = "";
    return;
  }

  errorEl.textContent = "";

  const regNo = `${new Date().getFullYear()}-${String(registrationCounter).padStart(4, "0")}`;
  registrationCounter += 1;

  const participant = {
    regNo,
    name,
    whatsapp,
    belt,
    beltLabel: beltLabelMap[belt] ?? `Sabuk ${belt}`,
    selectionDate: randomSelectionDateISO(),
    joinWA,
  };

  addParticipant(participant);

  form.reset();

  successEl.textContent = "Registration submitted!";

  setTimeout(() => {
    successEl.textContent = "";
  }, 3000);

  openSuccessModal(participant);
});

renderParticipants();
