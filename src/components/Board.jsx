import React, { useState, useEffect } from 'react';
import './Board.css';
import AI from '../ai/AI';

const Board = () => {
  const BOARD_SIZE = 15;
  const [board, setBoard] = useState(Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(0)));
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [gameMode, setGameMode] = useState('pvp');
  const [aiDifficulty, setAiDifficulty] = useState(1);
  const [ai, setAi] = useState(new AI(1));
  const [moveHistory, setMoveHistory] = useState([]);

  const handleClick = (row, col) => {
    if (gameOver || board[row][col] !== 0) return;

    const newBoard = board.map(r => r.slice());
    newBoard[row][col] = currentPlayer;
    setBoard(newBoard);
    setMoveHistory([...moveHistory, { row, col, player: currentPlayer }]);

    if (checkWin(newBoard, row, col)) {
      setGameOver(true);
      setWinner(currentPlayer);
      return;
    }

    if (checkDraw(newBoard)) {
      setGameOver(true);
      setWinner('draw');
      return;
    }

    if (gameMode === 'pvp') {
      setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
    } else {
      setCurrentPlayer(2);
    }
  };

  useEffect(() => {
    if (gameMode === 'pve' && currentPlayer === 2 && !gameOver) {
      const bestMove = ai.findBestMove(board);
      if (bestMove) {
        const [row, col] = bestMove;
        const newBoard = board.map(r => r.slice());
        newBoard[row][col] = 2;
        setBoard(newBoard);
        setMoveHistory([...moveHistory, { row, col, player: 2 }]);

        if (checkWin(newBoard, row, col)) {
          setGameOver(true);
          setWinner(2);
          return;
        }

        if (checkDraw(newBoard)) {
          setGameOver(true);
          setWinner('draw');
          return;
        }

        setCurrentPlayer(1);
      }
    }
  }, [currentPlayer, gameMode, gameOver]);

  const checkWin = (board, row, col) => {
    const directions = [
      [0, 1], [1, 0], [1, 1], [1, -1]
    ];

    for (const [dx, dy] of directions) {
      let count = 1;
      let x = row + dx;
      let y = col + dy;

      while (x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE && board[x][y] === currentPlayer) {
        count++;
        x += dx;
        y += dy;
      }

      x = row - dx;
      y = col - dy;

      while (x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE && board[x][y] === currentPlayer) {
        count++;
        x -= dx;
        y -= dy;
      }

      if (count >= 5) return true;
    }

    return false;
  };

  const checkDraw = (board) => {
    return board.every(row => row.every(cell => cell !== 0));
  };

  const resetGame = () => {
    setBoard(Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(0)));
    setCurrentPlayer(1);
    setGameOver(false);
    setWinner(null);
    setMoveHistory([]);
  };

  const undoMove = () => {
    if (moveHistory.length === 0) return;

    const newBoard = board.map(r => r.slice());
    const lastMove = moveHistory[moveHistory.length - 1];
    newBoard[lastMove.row][lastMove.col] = 0;
    setBoard(newBoard);
    setMoveHistory(moveHistory.slice(0, -1));

    if (gameMode === 'pvp') {
      setCurrentPlayer(lastMove.player);
    } else {
      if (lastMove.player === 1) {
        setCurrentPlayer(2);
      } else {
        setCurrentPlayer(1);
      }
    }
  };

  const changeGameMode = (mode) => {
    setGameMode(mode);
    resetGame();
  };

  const changeAiDifficulty = (difficulty) => {
    setAiDifficulty(difficulty);
    setAi(new AI(difficulty));
  };

  const changeFirstPlayer = (player) => {
    setCurrentPlayer(player);
    resetGame();
  };

  return (
    <div className="board-container">
      <h1>五子棋游戏</h1>
      <div className="game-mode">
        <button onClick={() => changeGameMode('pvp')} className={gameMode === 'pvp' ? 'active' : ''}>双人对战</button>
        <button onClick={() => changeGameMode('pve')} className={gameMode === 'pve' ? 'active' : ''}>AI对战</button>
      </div>
      {gameMode === 'pve' && (
        <div className="ai-difficulty">
          <p>AI难度：{aiDifficulty}级</p>
          <input
            type="range"
            min="1"
            max="10"
            value={aiDifficulty}
            onChange={(e) => changeAiDifficulty(parseInt(e.target.value))}
          />
        </div>
      )}
      <div className="first-player">
        <p>先后手：</p>
        <button onClick={() => changeFirstPlayer(1)} className={currentPlayer === 1 ? 'active' : ''}>黑棋先下</button>
        <button onClick={() => changeFirstPlayer(2)} className={currentPlayer === 2 ? 'active' : ''}>白棋先下</button>
      </div>
      {gameOver && (
        <div className="game-over">
          {winner === 'draw' ? '和棋！' : `玩家 ${winner} 获胜！`}
          <button onClick={resetGame}>重新开始</button>
        </div>
      )}
      <div className="board">
        {board.map((row, rowIndex) => (
          <div key={rowIndex} className="board-row">
            {row.map((cell, colIndex) => (
              <div
                key={colIndex}
                className={`board-cell ${cell === 1 ? 'black' : cell === 2 ? 'white' : ''}`}
                onClick={() => handleClick(rowIndex, colIndex)}
              >
                {cell === 1 ? '●' : cell === 2 ? '○' : ''}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="controls">
        <p>当前玩家：{currentPlayer === 1 ? '黑棋' : '白棋'}</p>
        <button onClick={resetGame}>重新开始</button>
        <button onClick={undoMove}>悔棋</button>
      </div>
    </div>
  );
};

export default Board;