const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("scoreDisplay");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const restartBtn = document.getElementById("restartBtn");
const startBtn = document.getElementById("startBtn");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GROUND_HEIGHT = 90;
const GROUND_Y = HEIGHT - GROUND_HEIGHT;

const game = {
  running: false,
  over: false,
  score: 0,
  bestScore: 0,
  bird: {
    x: 140,
    y: HEIGHT / 2 - 40,
    radius: 19,
    velocity: 0,
    rotation: 0,
  },
  pipes: [],
  spawnTimer: 0,
  speed: 230,
  gravity: 920,
  flapPower: -280,
  pipeGap: 190,
  pipeWidth: 80,
  lastTime: 0,
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function resetGame() {
  game.running = false;
  game.over = false;
  game.score = 0;
  game.bird = {
    x: 140,
    y: HEIGHT / 2 - 40,
    radius: 19,
    velocity: 0,
    rotation: 0,
  };
  game.pipes = [];
  game.spawnTimer = 0;
  scoreDisplay.textContent = String(game.score);
  showOverlay("Ready to fly?", "Tap, click, or press Space to start.");
}

function startGame() {
  game.running = true;
  game.over = false;
  game.score = 0;
  game.bird = {
    x: 140,
    y: HEIGHT / 2 - 40,
    radius: 19,
    velocity: 0,
    rotation: 0,
  };
  game.pipes = [];
  game.spawnTimer = 0;
  scoreDisplay.textContent = "0";
  hideOverlay();
}

function showOverlay(title, text) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlay.classList.add("show");
}

function hideOverlay() {
  overlay.classList.remove("show");
}

function flap() {
  if (!game.running) {
    if (game.over) {
      startGame();
    } else {
      startGame();
    }
    return;
  }
  game.bird.velocity = game.flapPower;
}

function spawnPipe() {
  const minHeight = 90;
  const maxHeight = GROUND_Y - game.pipeGap - 90;
  const topHeight = minHeight + Math.random() * (maxHeight - minHeight);

  game.pipes.push({
    x: WIDTH + 40,
    width: game.pipeWidth,
    topHeight,
    bottomY: topHeight + game.pipeGap,
    scored: false,
  });
}

function circleRectCollision(cx, cy, radius, x, y, width, height) {
  const closestX = clamp(cx, x, x + width);
  const closestY = clamp(cy, y, y + height);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < radius * radius;
}

function update(dt) {
  game.bird.velocity += game.gravity * dt;
  game.bird.y += game.bird.velocity * dt;
  game.bird.rotation = clamp((game.bird.velocity / 600) * 0.8, -0.9, 0.9);

  if (game.bird.y - game.bird.radius <= 0 || game.bird.y + game.bird.radius >= GROUND_Y) {
    endGame();
    return;
  }

  game.spawnTimer += dt;
  if (game.spawnTimer >= 1.35) {
    spawnPipe();
    game.spawnTimer = 0;
  }

  for (let i = game.pipes.length - 1; i >= 0; i -= 1) {
    const pipe = game.pipes[i];
    pipe.x -= game.speed * dt;

    if (!pipe.scored && pipe.x + pipe.width < game.bird.x) {
      pipe.scored = true;
      game.score += 1;
      scoreDisplay.textContent = String(game.score);
      game.bestScore = Math.max(game.bestScore, game.score);
    }

    const topHit = circleRectCollision(
      game.bird.x,
      game.bird.y,
      game.bird.radius,
      pipe.x,
      0,
      pipe.width,
      pipe.topHeight
    );

    const bottomHit = circleRectCollision(
      game.bird.x,
      game.bird.y,
      game.bird.radius,
      pipe.x,
      pipe.bottomY,
      pipe.width,
      GROUND_Y - pipe.bottomY
    );

    if (topHit || bottomHit) {
      endGame();
      return;
    }

    if (pipe.x + pipe.width < -40) {
      game.pipes.splice(i, 1);
    }
  }
}

function endGame() {
  game.running = false;
  game.over = true;
  showOverlay("Game Over", `Score: ${game.score}. Press restart to try again.`);
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, "#5fc8f7");
  gradient.addColorStop(0.45, "#adeeff");
  gradient.addColorStop(1, "#ffffff");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "rgba(255,255,255,0.32)";
  for (let i = 0; i < 8; i += 1) {
    const x = (i * 110 + (Date.now() / 1000) * 20) % (WIDTH + 80) - 40;
    const y = 90 + (i % 4) * 80;
    ctx.beginPath();
    ctx.arc(x, y, 7 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#7ad678";
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 12);
  ctx.lineTo(80, GROUND_Y - 58);
  ctx.lineTo(160, GROUND_Y - 24);
  ctx.lineTo(240, GROUND_Y - 70);
  ctx.lineTo(320, GROUND_Y - 30);
  ctx.lineTo(400, GROUND_Y - 62);
  ctx.lineTo(WIDTH, GROUND_Y - 20);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.closePath();
  ctx.fill();
}

function drawGround() {
  ctx.fillStyle = "#6b4520";
  ctx.fillRect(0, GROUND_Y, WIDTH, GROUND_HEIGHT);
  ctx.fillStyle = "#8d5d2b";
  ctx.fillRect(0, GROUND_Y + 8, WIDTH, 18);
  ctx.fillStyle = "#4f2d12";
  ctx.fillRect(0, GROUND_Y + 24, WIDTH, 12);
}

function drawPipes() {
  game.pipes.forEach((pipe) => {
    ctx.fillStyle = "#3fb44b";
    ctx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);
    ctx.fillStyle = "#2f9240";
    ctx.fillRect(pipe.x - 8, 0, 8, pipe.topHeight);

    ctx.fillStyle = "#3fb44b";
    ctx.fillRect(pipe.x, pipe.bottomY, pipe.width, GROUND_Y - pipe.bottomY);
    ctx.fillStyle = "#2f9240";
    ctx.fillRect(pipe.x - 8, pipe.bottomY, 8, GROUND_Y - pipe.bottomY);

    ctx.fillStyle = "#d8f7b1";
    ctx.fillRect(pipe.x + 8, pipe.topHeight - 18, pipe.width - 16, 16);
    ctx.fillRect(pipe.x + 8, pipe.bottomY, pipe.width - 16, 16);
  });
}

function drawBird() {
  ctx.save();
  ctx.translate(game.bird.x, game.bird.y);
  ctx.rotate(game.bird.rotation);
  ctx.fillStyle = "#ffd34d";
  ctx.beginPath();
  ctx.arc(0, 0, game.bird.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff8f40";
  ctx.beginPath();
  ctx.arc(8, -4, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(6, -1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(7.5, -1.8, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff6d4d";
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(-24, -6);
  ctx.lineTo(-10, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawUI() {
  ctx.fillStyle = "rgba(4, 16, 31, 0.8)";
  ctx.font = "bold 24px Segoe UI";
  ctx.fillText(`Best ${game.bestScore}`, 16, 34);
}

function draw() {
  drawBackground();
  drawPipes();
  drawBird();
  drawGround();
  drawUI();
}

function loop(timestamp) {
  if (!game.lastTime) {
    game.lastTime = timestamp;
  }
  const dt = Math.min((timestamp - game.lastTime) / 1000, 0.032);
  game.lastTime = timestamp;

  if (game.running) {
    update(dt);
  }

  draw();
  requestAnimationFrame(loop);
}

canvas.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  flap();
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
    event.preventDefault();
    flap();
  }
});

restartBtn.addEventListener("click", () => {
  startGame();
});

startBtn.addEventListener("click", () => {
  startGame();
});

resetGame();
requestAnimationFrame(loop);
