// ============================================================
// 五子棋 - 遊戲邏輯
// ============================================================

const BOARD_SIZE = 15;   // 棋盤大小 (15x15)
const WIN_COUNT  = 5;    // 連幾子算贏

// 遊戲狀態
let board        = [];   // 二維陣列，0=空, 1=黑, 2=白
let currentPlayer = 1;   // 1=黑, 2=白
let gameOver     = false;

// DOM
const boardEl   = document.getElementById('board');
const statusEl  = document.getElementById('status');
const restartBtn = document.getElementById('restartBtn');

// ============================================================
// 初始化棋盤
// ============================================================
function initGame() {
  board = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0));
  currentPlayer = 1;
  gameOver = false;
  renderBoard();
  updateStatus();
}

// ============================================================
// 渲染棋盤 HTML
// ============================================================

// 星位座標 (天元 + 4 個星位，以 0-index 表示)
const STARS = new Set(['3,3','3,11','7,7','11,3','11,11']);

function renderBoard() {
  boardEl.innerHTML = '';
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = r;
      cell.dataset.col = c;

      // 天元與星位
      if (STARS.has(`${r},${c}`)) {
        cell.classList.add('star');
      }

      // 已有棋子
      if (board[r][c] !== 0) {
        const stone = document.createElement('div');
        stone.className = 'stone ' + (board[r][c] === 1 ? 'black' : 'white');
        cell.appendChild(stone);
        cell.classList.add('occupied');
      }

      cell.addEventListener('click', onCellClick);
      boardEl.appendChild(cell);
    }
  }
}

// ============================================================
// 落子事件
// ============================================================
function onCellClick(e) {
  if (gameOver) return;

  const r = parseInt(e.currentTarget.dataset.row);
  const c = parseInt(e.currentTarget.dataset.col);

  if (board[r][c] !== 0) return; // 已有棋子

  board[r][c] = currentPlayer;

  // 在格子上加棋子（不重新渲染整個棋盤，效能較好）
  const cell = e.currentTarget;
  const stone = document.createElement('div');
  stone.className = 'stone ' + (currentPlayer === 1 ? 'black' : 'white');
  cell.appendChild(stone);
  cell.classList.add('occupied');

  // 勝負判定
  if (checkWin(r, c, currentPlayer)) {
    gameOver = true;
    const winner = currentPlayer === 1 ? '⚫ 黑方' : '⚪ 白方';
    statusEl.textContent = `🎉 ${winner} 獲勝！`;
    statusEl.classList.add('win');
    return;
  }

  // 換手
  currentPlayer = currentPlayer === 1 ? 2 : 1;
  updateStatus();
}

// ============================================================
// 更新狀態列
// ============================================================
function updateStatus() {
  statusEl.classList.remove('win');
  statusEl.textContent = currentPlayer === 1 ? '⚫ 黑方落子' : '⚪ 白方落子';
}

// ============================================================
// 勝負判定
// ============================================================
function checkWin(row, col, player) {
  const directions = [
    [0, 1],   // 橫
    [1, 0],   // 縱
    [1, 1],   // 斜 ↘
    [1, -1],  // 斜 ↙
  ];

  for (const [dr, dc] of directions) {
    let count = 1;
    count += countDir(row, col, dr, dc, player);
    count += countDir(row, col, -dr, -dc, player);
    if (count >= WIN_COUNT) return true;
  }
  return false;
}

// 往單一方向數連子數
function countDir(row, col, dr, dc, player) {
  let count = 0;
  let r = row + dr;
  let c = col + dc;
  while (
    r >= 0 && r < BOARD_SIZE &&
    c >= 0 && c < BOARD_SIZE &&
    board[r][c] === player
  ) {
    count++;
    r += dr;
    c += dc;
  }
  return count;
}

// ============================================================
// 重新開始
// ============================================================
restartBtn.addEventListener('click', initGame);

// 啟動遊戲
initGame();
