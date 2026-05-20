const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");

const spinBtn = document.getElementById("spinBtn");
const winnerText = document.getElementById("winnerText");

const spinSound = document.getElementById("spinSound");

let names = JSON.parse(localStorage.getItem("spinNames")) || [];
let history = JSON.parse(localStorage.getItem("winnerHistory")) || [];

const colors = [
  "#ff006e",
  "#8338ec",
  "#3a86ff",
  "#06d6a0",
  "#ffbe0b",
  "#fb5607",
  "#ff5d8f",
  "#00c2ff"
];

let startAngle = 0;
let arc;

// ================= SAVE =================
function saveNames() {
  localStorage.setItem("spinNames", JSON.stringify(names));
}

function saveHistory() {
  localStorage.setItem("winnerHistory", JSON.stringify(history));
}

// ================= ADD NAME =================
function addName() {
  const input = document.getElementById("nameInput");
  const name = input.value.trim();

  if(name === "") return;

  names.push(name);

  saveNames();

  input.value = "";

  updateList();
  drawWheel();
}

// ================= DELETE NAME =================
function addNames() {

  const input = document.getElementById("nameInput");

  const text = input.value.trim();

  if(text === "") return;

  // Pisahkan berdasarkan enter
  const newNames = text
    .split("\n")
    .map(name => name.trim())
    .filter(name => name !== "");

  names.push(...newNames);

  saveNames();

  updateList();

  drawWheel();

  input.value = "";
}


// ================= UPDATE LIST =================
function updateList() {

  const list = document.getElementById("nameList");

  list.innerHTML = "";

  names.forEach((name, index) => {

    const li = document.createElement("li");

    // TEXT
    const span = document.createElement("span");
    span.textContent = name;

    // BUTTON DELETE
    const btn = document.createElement("button");

    btn.textContent = "❌";

    btn.classList.add("delete-btn");

    btn.addEventListener("click", () => {

      names.splice(index, 1);

      saveNames();

      updateList();

      drawWheel();
    });

    li.appendChild(span);

    li.appendChild(btn);

    list.appendChild(li);

  });
}

// ================= UPDATE HISTORY =================
function updateHistory() {

  const historyList = document.getElementById("historyList");

  historyList.innerHTML = "";

  history.forEach((item, index) => {

    const li = document.createElement("li");

    const span = document.createElement("span");

    span.textContent = "🏆 " + item;

    const btn = document.createElement("button");

    btn.textContent = "❌";

    btn.classList.add("delete-btn");

    btn.addEventListener("click", () => {

      history.splice(index, 1);

      saveHistory();

      updateHistory();
    });

    li.appendChild(span);

    li.appendChild(btn);

    historyList.appendChild(li);

  });
}

// ================= DELETE HISTORY =================
function deleteHistory(index) {

  history.splice(index, 1);

  saveHistory();

  updateHistory();
}

// ================= CLEAR HISTORY =================
function clearHistory() {

  history = [];

  saveHistory();

  updateHistory();
}

// ================= DRAW WHEEL =================
function drawWheel() {

  if(names.length === 0) {

    ctx.clearRect(0,0,500,500);

    return;
  }

  arc = Math.PI * 2 / names.length;

  ctx.clearRect(0,0,500,500);

  for(let i = 0; i < names.length; i++) {

    const angle = startAngle + i * arc;

    ctx.beginPath();

    ctx.fillStyle = colors[i % colors.length];

    ctx.moveTo(250,250);

    ctx.arc(250,250,250,angle,angle+arc);

    ctx.fill();

    ctx.save();

    ctx.translate(
      250 + Math.cos(angle + arc/2) * 160,
      250 + Math.sin(angle + arc/2) * 160
    );

    ctx.rotate(angle + arc/2);

    ctx.fillStyle = "white";

    ctx.font = "bold 18px Arial";

    ctx.fillText(names[i], -30, 0);

    ctx.restore();
  }
}

// ================= SPIN =================
function spin() {

  if(names.length === 0) {

    alert("Masukkan nama dulu!");

    return;
  }

  spinSound.play();

  let spinAngle = Math.random() * 5000 + 5000;

  let duration = 5000;

  let start = null;

  function animate(timestamp) {

    if(!start) start = timestamp;

    let progress = timestamp - start;

    let angle = spinAngle * (1 - progress / duration);

    startAngle += (angle * Math.PI / 180) / 30;

    drawWheel();

    if(progress < duration) {

      requestAnimationFrame(animate);

    } else {

      determineWinner();
    }
  }

  requestAnimationFrame(animate);
}

// ================= WINNER =================
function determineWinner() {

  let degrees = startAngle * 180 / Math.PI + 90;

  let arcd = arc * 180 / Math.PI;

  let index = Math.floor((360 - (degrees % 360)) / arcd);

  const winner = names[index];

  winnerText.innerHTML = `
    🎉 ${winner} MENANG 🎉
  `;

  history.unshift(winner);

  saveHistory();

  updateHistory();

  confetti({
    particleCount: 250,
    spread: 120,
    origin: { y: 0.6 }
  });
}

// ================= BUTTON =================
spinBtn.addEventListener("click", spin);

// ================= START =================
updateList();
updateHistory();
drawWheel();