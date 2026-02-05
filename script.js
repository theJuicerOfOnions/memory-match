const board = document.getElementById("board");
const movesEl = document.getElementById("moves");
const timerEl = document.getElementById("timer");
const restartBtn = document.getElementById("restart");
const overlay = document.getElementById("win-overlay");
const finalMovesEl = document.getElementById("final-moves");
const finalTimeEl = document.getElementById("final-time");
const playAgainBtn = document.getElementById("play-again");
const confettiCanvas = document.getElementById("confetti-canvas");

const emojiSet = ["🌙", "✨", "🪐", "🌌", "💫", "🧊", "🫧", "🔮"];
let cards = [];
let firstPick = null;
let secondPick = null;
let lockBoard = false;
let moves = 0;
let matches = 0;
let timerId = null;
let startTime = null;

const confetti = (() => {
  const ctx = confettiCanvas.getContext("2d");
  let particles = [];
  let running = false;

  const colors = ["#7df9ff", "#b388ff", "#ffd166", "#06d6a0", "#ef476f"];

  const resize = () => {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  };

  const createParticles = () => {
    const count = Math.min(180, Math.floor(window.innerWidth / 6));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      r: 4 + Math.random() * 5,
      d: Math.random() * 2 + 1,
      tilt: Math.random() * 10 - 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      spin: Math.random() * 0.08 + 0.02,
    }));
  };

  const update = () => {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles.forEach((p) => {
      p.y += p.d;
      p.x += Math.sin(p.y * 0.02);
      p.tilt += p.spin;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.tilt);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6);
      ctx.restore();
    });

    particles = particles.filter((p) => p.y < confettiCanvas.height + 40);
    if (particles.length === 0) {
      running = false;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      return;
    }
    requestAnimationFrame(update);
  };

  const start = () => {
    resize();
    createParticles();
    if (!running) {
      running = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener("resize", resize);
  resize();

  return { start };
})();

const shuffle = (array) => {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const formatTime = (totalSeconds) => {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

const startTimer = () => {
  if (timerId) return;
  startTime = Date.now();
  timerId = setInterval(() => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    timerEl.textContent = formatTime(elapsed);
  }, 1000);
};

const stopTimer = () => {
  clearInterval(timerId);
  timerId = null;
};

const updateMoves = () => {
  moves += 1;
  movesEl.textContent = moves;
};

const resetState = () => {
  firstPick = null;
  secondPick = null;
  lockBoard = false;
};

const checkWin = () => {
  if (matches === emojiSet.length) {
    stopTimer();
    finalMovesEl.textContent = moves;
    finalTimeEl.textContent = timerEl.textContent;
    overlay.classList.add("show");
    overlay.setAttribute("aria-hidden", "false");
    confetti.start();
  }
};

const handleMatch = () => {
  firstPick.classList.add("matched", "pulse");
  secondPick.classList.add("matched", "pulse");
  matches += 1;
  setTimeout(() => {
    firstPick.classList.remove("pulse");
    secondPick.classList.remove("pulse");
    resetState();
    checkWin();
  }, 450);
};

const handleMismatch = () => {
  lockBoard = true;
  setTimeout(() => {
    firstPick.classList.remove("flip");
    secondPick.classList.remove("flip");
    resetState();
  }, 850);
};

const onCardClick = (card) => {
  if (lockBoard || card === firstPick || card.classList.contains("matched")) {
    return;
  }

  startTimer();
  card.classList.add("flip");

  if (!firstPick) {
    firstPick = card;
    return;
  }

  secondPick = card;
  updateMoves();

  const isMatch = firstPick.dataset.emoji === secondPick.dataset.emoji;
  if (isMatch) {
    handleMatch();
  } else {
    handleMismatch();
  }
};

const buildBoard = () => {
  board.innerHTML = "";
  const doubled = [...emojiSet, ...emojiSet];
  cards = shuffle(doubled).map((emoji, index) => {
    const card = document.createElement("button");
    card.className = "card";
    card.type = "button";
    card.setAttribute("aria-label", "Memory card");
    card.dataset.emoji = emoji;
    card.dataset.index = index;

    card.innerHTML = `
      <span class="face front"></span>
      <span class="face back">${emoji}</span>
    `;

    card.addEventListener("click", () => onCardClick(card));
    return card;
  });

  cards.forEach((card) => board.appendChild(card));
};

const resetGame = () => {
  stopTimer();
  moves = 0;
  matches = 0;
  timerEl.textContent = "00:00";
  movesEl.textContent = "0";
  overlay.classList.remove("show");
  overlay.setAttribute("aria-hidden", "true");
  resetState();
  buildBoard();
};

restartBtn.addEventListener("click", resetGame);
playAgainBtn.addEventListener("click", resetGame);

resetGame();
