const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Board: 8x8, row 0 is 8th rank (black), row 7 is 1st rank (white)
// Columns: 0=a, 1=b, ..., 7=h
let board = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
  [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
  [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
  [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
  [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
];

let currentPlayer = 'white'; // 'white' or 'black'

function printBoard() {
  console.log('\n  a b c d e f g h');
  console.log(' +----------------');
  for (let i = 0; i < 8; i++) {
    let row = (8 - i) + '|';
    for (let j = 0; j < 8; j++) {
      row += board[i][j] + ' ';
    }
    console.log(row);
  }
  console.log('');
}

function isWhite(piece) {
  return piece === piece.toUpperCase() && piece !== ' ';
}

function isBlack(piece) {
  return piece === piece.toLowerCase() && piece !== ' ';
}

function parsePosition(pos) {
  if (pos.length !== 2) return null;
  let col = pos.charCodeAt(0) - 'a'.charCodeAt(0);
  let row = 8 - parseInt(pos[1]);
  if (row < 0 || row > 7 || col < 0 || col > 7) return null;
  return [row, col];
}

function getPossibleMoves(piece, row, col) {
  let moves = [];
  let isWhitePiece = isWhite(piece);
  piece = piece.toLowerCase();

  if (piece === 'p') {
    let dir = isWhitePiece ? -1 : 1;
    let startRow = isWhitePiece ? 6 : 1;
    // Move forward
    if (board[row + dir][col] === ' ') {
      moves.push([row + dir, col]);
      if (row === startRow && board[row + 2 * dir][col] === ' ') {
        moves.push([row + 2 * dir, col]);
      }
    }
    // Capture diagonal
    if (col > 0 && ((isWhitePiece && isBlack(board[row + dir][col - 1])) || (!isWhitePiece && isWhite(board[row + dir][col - 1])))) {
      moves.push([row + dir, col - 1]);
    }
    if (col < 7 && ((isWhitePiece && isBlack(board[row + dir][col + 1])) || (!isWhitePiece && isWhite(board[row + dir][col + 1])))) {
      moves.push([row + dir, col + 1]);
    }
  } else if (piece === 'r') {
    // Rook: horizontal and vertical
    for (let d = -1; d <= 1; d += 2) {
      for (let i = 1; i < 8; i++) {
        let nr = row + d * i;
        if (nr < 0 || nr > 7) break;
        if (board[nr][col] === ' ') {
          moves.push([nr, col]);
        } else {
          if ((isWhitePiece && isBlack(board[nr][col])) || (!isWhitePiece && isWhite(board[nr][col]))) {
            moves.push([nr, col]);
          }
          break;
        }
      }
      for (let i = 1; i < 8; i++) {
        let nc = col + d * i;
        if (nc < 0 || nc > 7) break;
        if (board[row][nc] === ' ') {
          moves.push([row, nc]);
        } else {
          if ((isWhitePiece && isBlack(board[row][nc])) || (!isWhitePiece && isWhite(board[row][nc]))) {
            moves.push([row, nc]);
          }
          break;
        }
      }
    }
  } else if (piece === 'n') {
    // Knight
    let deltas = [[-2,-1],[-2,1],[2,-1],[2,1],[-1,-2],[-1,2],[1,-2],[1,2]];
    for (let delta of deltas) {
      let nr = row + delta[0];
      let nc = col + delta[1];
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        if (board[nr][nc] === ' ' || (isWhitePiece && isBlack(board[nr][nc])) || (!isWhitePiece && isWhite(board[nr][nc]))) {
          moves.push([nr, nc]);
        }
      }
    }
  } else if (piece === 'b') {
    // Bishop: diagonals
    for (let dr = -1; dr <= 1; dr += 2) {
      for (let dc = -1; dc <= 1; dc += 2) {
        for (let i = 1; i < 8; i++) {
          let nr = row + dr * i;
          let nc = col + dc * i;
          if (nr < 0 || nr > 7 || nc < 0 || nc > 7) break;
          if (board[nr][nc] === ' ') {
            moves.push([nr, nc]);
          } else {
            if ((isWhitePiece && isBlack(board[nr][nc])) || (!isWhitePiece && isWhite(board[nr][nc]))) {
              moves.push([nr, nc]);
            }
            break;
          }
        }
      }
    }
  } else if (piece === 'q') {
    // Queen: rook + bishop
    // Horizontal/vertical
    for (let d = -1; d <= 1; d += 2) {
      for (let i = 1; i < 8; i++) {
        let nr = row + d * i;
        if (nr < 0 || nr > 7) break;
        if (board[nr][col] === ' ') {
          moves.push([nr, col]);
        } else {
          if ((isWhitePiece && isBlack(board[nr][col])) || (!isWhitePiece && isWhite(board[nr][col]))) {
            moves.push([nr, col]);
          }
          break;
        }
      }
      for (let i = 1; i < 8; i++) {
        let nc = col + d * i;
        if (nc < 0 || nc > 7) break;
        if (board[row][nc] === ' ') {
          moves.push([row, nc]);
        } else {
          if ((isWhitePiece && isBlack(board[row][nc])) || (!isWhitePiece && isWhite(board[row][nc]))) {
            moves.push([row, nc]);
          }
          break;
        }
      }
    }
    // Diagonals
    for (let dr = -1; dr <= 1; dr += 2) {
      for (let dc = -1; dc <= 1; dc += 2) {
        for (let i = 1; i < 8; i++) {
          let nr = row + dr * i;
          let nc = col + dc * i;
          if (nr < 0 || nr > 7 || nc < 0 || nc > 7) break;
          if (board[nr][nc] === ' ') {
            moves.push([nr, nc]);
          } else {
            if ((isWhitePiece && isBlack(board[nr][nc])) || (!isWhitePiece && isWhite(board[nr][nc]))) {
              moves.push([nr, nc]);
            }
            break;
          }
        }
      }
    }
  } else if (piece === 'k') {
    // King: one step in any direction
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        let nr = row + dr;
        let nc = col + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          if (board[nr][nc] === ' ' || (isWhitePiece && isBlack(board[nr][nc])) || (!isWhitePiece && isWhite(board[nr][nc]))) {
            moves.push([nr, nc]);
          }
        }
      }
    }
  }

  return moves;
}

function isValidMove(from, to) {
  let [fr, fc] = from;
  let [tr, tc] = to;
  let piece = board[fr][fc];
  if ((currentPlayer === 'white' && !isWhite(piece)) || (currentPlayer === 'black' && !isBlack(piece))) {
    return false;
  }
  let moves = getPossibleMoves(piece, fr, fc);
  return moves.some(m => m[0] === tr && m[1] === tc);
}

function makeMove(from, to) {
  let [fr, fc] = from;
  let [tr, tc] = to;
  board[tr][tc] = board[fr][fc];
  board[fr][fc] = ' ';
}

function switchPlayer() {
  currentPlayer = currentPlayer === 'white' ? 'black' : 'white';
}

function playGame() {
  printBoard();
  rl.question(`${currentPlayer}'s turn. Enter move (e.g., e2 e4): `, (input) => {
    let parts = input.trim().split(' ');
    if (parts.length !== 2) {
      console.log('Invalid input. Try again.');
      return playGame();
    }
    let from = parsePosition(parts[0]);
    let to = parsePosition(parts[1]);
    if (!from || !to) {
      console.log('Invalid positions. Try again.');
      return playGame();
    }
    if (!isValidMove(from, to)) {
      console.log('Invalid move. Try again.');
      return playGame();
    }
    makeMove(from, to);
    switchPlayer();
    playGame();
  });
}

console.log('Welcome to Chess!');
playGame();