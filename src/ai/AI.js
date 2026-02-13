class AI {
  constructor(difficulty) {
    this.difficulty = difficulty;
    this.MAX_DEPTH = difficulty <= 3 ? 1 : difficulty <= 6 ? 3 : difficulty <= 8 ? 5 : 7;
  }

  evaluate(board, player) {
    let score = 0;
    const BOARD_SIZE = 15;

    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (board[i][j] === player) {
          score += this.evaluateLine(board, i, j, 0, 1);
          score += this.evaluateLine(board, i, j, 1, 0);
          score += this.evaluateLine(board, i, j, 1, 1);
          score += this.evaluateLine(board, i, j, 1, -1);
        }
      }
    }

    return score;
  }

  evaluateLine(board, row, col, dx, dy) {
    const BOARD_SIZE = 15;
    let count = 0;
    let empty = 0;
    let blocked = 0;

    for (let i = -4; i <= 4; i++) {
      const x = row + i * dx;
      const y = col + i * dy;

      if (x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE) {
        if (board[x][y] === board[row][col]) {
          count++;
        } else if (board[x][y] === 0) {
          empty++;
        } else {
          blocked++;
        }
      }
    }

    if (count >= 5) return 100000;
    if (count === 4 && empty >= 2) return 10000;
    if (count === 3 && empty >= 2) return 1000;
    if (count === 2 && empty >= 3) return 100;
    if (count === 1 && empty >= 4) return 10;

    return 0;
  }

  minimax(board, depth, isMaximizing, alpha, beta) {
    const BOARD_SIZE = 15;
    const scores = [];

    if (depth === 0) {
      return this.evaluate(board, 2) - this.evaluate(board, 1);
    }

    if (isMaximizing) {
      let maxScore = -Infinity;
      for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
          if (board[i][j] === 0) {
            board[i][j] = 2;
            const score = this.minimax(board, depth - 1, false, alpha, beta);
            board[i][j] = 0;
            maxScore = Math.max(maxScore, score);
            alpha = Math.max(alpha, score);
            if (beta <= alpha) break;
          }
        }
      }
      return maxScore;
    } else {
      let minScore = Infinity;
      for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
          if (board[i][j] === 0) {
            board[i][j] = 1;
            const score = this.minimax(board, depth - 1, true, alpha, beta);
            board[i][j] = 0;
            minScore = Math.min(minScore, score);
            beta = Math.min(beta, score);
            if (beta <= alpha) break;
          }
        }
      }
      return minScore;
    }
  }

  findBestMove(board) {
    const BOARD_SIZE = 15;
    let bestScore = -Infinity;
    let bestMove = null;

    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (board[i][j] === 0) {
          board[i][j] = 2;
          const score = this.minimax(board, this.MAX_DEPTH, false, -Infinity, Infinity);
          board[i][j] = 0;
          if (score > bestScore) {
            bestScore = score;
            bestMove = [i, j];
          }
        }
      }
    }

    return bestMove;
  }
}

export default AI;