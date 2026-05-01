const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");

let COLS = 12;
let ROWS = 20;
let BLOCK_SIZE = Math.floor(window.innerWidth / 15);

canvas.width = COLS * BLOCK_SIZE;
canvas.height = ROWS * BLOCK_SIZE;

let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));

const colors = [
  null,
  "#f43f5e",
  "#38bdf8",
  "#facc15",
  "#4ade80",
  "#a78bfa",
  "#fb923c",
  "#22d3ee"
];

const pieces = "TJLOSZI";

function createPiece(type) {
  switch (type) {
    case "T": return [[0,1,0],[1,1,1],[0,0,0]];
    case "J": return [[2,0,0],[2,2,2],[0,0,0]];
    case "L": return [[0,0,3],[3,3,3],[0,0,0]];
    case "O": return [[4,4],[4,4]];
    case "S": return [[0,5,5],[5,5,0],[0,0,0]];
    case "Z": return [[6,6,0],[0,6,6],[0,0,0]];
    case "I": return [[0,0,0,0],[7,7,7,7],[0,0,0,0],[0,0,0,0]];
  }
}

function drawMatrix(matrix, offset) {
  matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        ctx.fillStyle = colors[value];
        ctx.fillRect(
          (x + offset.x) * BLOCK_SIZE,
          (y + offset.y) * BLOCK_SIZE,
          BLOCK_SIZE,
          BLOCK_SIZE
        );
      }
    });
  });
}

function draw() {
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawMatrix(board, { x: 0, y: 0 });
  drawMatrix(player.matrix, player.pos);
}

function merge(board, player) {
  player.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        board[y + player.pos.y][x + player.pos.x] = value;
      }
    });
  });
}

function collide(board, player) {
  const [m, o] = [player.matrix, player.pos];
  return m.some((row, y) =>
    row.some((value, x) =>
      value !== 0 &&
      (board[y + o.y] &&
       board[y + o.y][x + o.x]) !== 0
    )
  );
}

function rotate(matrix) {
  return matrix[0].map((_, i) =>
    matrix.map(row => row[i]).reverse()
  );
}

function playerRotate() {
  const pos = player.pos.x;
  player.matrix = rotate(player.matrix);
  if (collide(board, player)) player.pos.x = pos;
}

function playerDrop() {
  player.pos.y++;
  if (collide(board, player)) {
    player.pos.y--;
    merge(board, player);
    resetPlayer();
    clearLines();
  }
  dropCounter = 0;
}

function playerMove(dir) {
  player.pos.x += dir;
  if (collide(board, player)) player.pos.x -= dir;
}

function clearLines() {
  outer: for (let y = ROWS - 1; y >= 0; y--) {
    for (let x = 0; x < COLS; x++) {
      if (board[y][x] === 0) continue outer;
    }
    board.splice(y, 1);
    board.unshift(Array(COLS).fill(0));
    score += 10;
  }
  scoreElement.innerText = score;
}

function resetPlayer() {
  const piece = pieces[Math.floor(Math.random() * pieces.length)];
  player.matrix = createPiece(piece);
  player.pos.y = 0;
  player.pos.x = Math.floor(COLS / 2) - 1;

  if (collide(board, player)) {
    board.forEach(row => row.fill(0));
    score = 0;
  }
}

let player = { pos: { x: 0, y: 0 }, matrix: null };
let dropCounter = 0;
let dropInterval = 800;
let lastTime = 0;
let score = 0;

function update(time = 0) {
  const delta = time - lastTime;
  lastTime = time;

  dropCounter += delta;
  if (dropCounter > dropInterval) playerDrop();

  draw();
  requestAnimationFrame(update);
}

/* =========================
   📱 TOUCH CONTROLS
========================= */

let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener("touchstart", e => {
  const touch = e.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
});

canvas.addEventListener("touchend", e => {
  const touch = e.changedTouches[0];
  let dx = touch.clientX - touchStartX;
  let dy = touch.clientY - touchStartY;

  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 30) playerMove(1);      // swipe right
    else if (dx < -30) playerMove(-1); // swipe left
  } else {
    if (dy > 30) playerDrop();       // swipe down
    else if (dy < -30) playerRotate(); // swipe up
  }
});

/* =========================
   💻 KEYBOARD (optional)
========================= */

document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") playerMove(-1);
  else if (e.key === "ArrowRight") playerMove(1);
  else if (e.key === "ArrowDown") playerDrop();
  else if (e.key === "ArrowUp") playerRotate();
});

/* ========================= */

resetPlayer();
update();