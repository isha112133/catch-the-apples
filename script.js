const game = document.querySelector(".game-container");
const player = document.getElementById("player");
const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScoreEl = document.getElementById("finalScore");

let currentSpeed = 2.8;
let isPaused = false;
let gameEnded = false;

let score = 0;
let time = 30;
let gameInterval;
let timerInterval;

// Move player with mouse
game.addEventListener("mousemove", (e) => {
  if (gameEnded || isPaused) return;

  const rect = game.getBoundingClientRect();
  let x = e.clientX - rect.left;
  x = Math.max(40, Math.min(x, rect.width - 40));

  gsap.to(player, {
    x: x - rect.width / 2,
    duration: 0.15,
  });
});

const tree = document.querySelector(".tree");
const leaves = document.querySelector(".leaves");

function createApple() {
  if (gameEnded || isPaused) return;

  const apple = document.createElement("div");
  apple.classList.add("apple");

  const treeRect = leaves.getBoundingClientRect();
  const gameRect = game.getBoundingClientRect();

  // Random X inside tree canopy
  const x =
    treeRect.left - gameRect.left + Math.random() * (treeRect.width - 20);

  apple.style.left = `${x}px`;
  apple.style.top = treeRect.top - gameRect.top + treeRect.height * 0.55 + "px";

  game.appendChild(apple);

  gsap.fromTo(
    apple,
    { scale: 0 },
    { scale: 1, duration: 0.3, ease: "back.out(1.7)" }
  );

  gsap.to(apple, {
    y: game.clientHeight,
    duration: currentSpeed,
    ease: "linear",
    onUpdate: () => checkCollision(apple),
    onComplete: () => {
      if (!gameEnded && apple.parentNode) endGame();
    },
  });
}

function checkCollision(ball) {
  if (!ball.parentNode || gameEnded) return;

  const ballRect = ball.getBoundingClientRect();
  const playerRect = player.getBoundingClientRect();

  if (
    ballRect.bottom >= playerRect.top &&
    ballRect.left < playerRect.right &&
    ballRect.right > playerRect.left
  ) {
    score++;
    scoreEl.textContent = score;

    // Catch feedback
    gsap.fromTo(
      player,
      { scaleX: 1 },
      { scaleX: 1.2, duration: 0.1, yoyo: true, repeat: 1 }
    );

    ball.remove();
  }
}

function startGame() {
  startScreen.classList.add("hidden");

  gameInterval = setInterval(createApple, 900);

  timerInterval = setInterval(() => {
    if (gameEnded) return;

    time--;
    timeEl.textContent = time;

    // Increase difficulty
    if (time % 5 === 0 && currentSpeed > 1.4) {
      currentSpeed -= 0.2;
    }

    if (time === 0) endGame();
  }, 1000);
}

function endGame() {
  if (gameEnded) return;
  gameEnded = true;

  clearInterval(gameInterval);
  clearInterval(timerInterval);

  gsap.globalTimeline.pause();

  finalScoreEl.textContent = score;
  gameOverScreen.classList.remove("hidden");
}

// Pause / Resume
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "p") togglePause();
});

function togglePause() {
  if (gameEnded) return;

  isPaused = !isPaused;

  if (isPaused) {
    gsap.globalTimeline.pause();
  } else {
    gsap.globalTimeline.resume();
  }
}

document.getElementById("startBtn").addEventListener("click", startGame);
