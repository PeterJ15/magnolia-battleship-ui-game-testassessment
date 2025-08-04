document.addEventListener("DOMContentLoaded", () => {
  const boardSize = 10;
  let ships = [];
  let guesses = 0;
  let gameOver = false;

  const board = document.getElementById("board");
  const statusText = document.getElementById("status");
  const shipsRemainingText = document.getElementById("ships-remaining");
  const guessesUsedText = document.getElementById("guesses-used");
  const resetButton = document.getElementById("reset-btn");

  resetButton.addEventListener("click", resetGame);

  function initGame() {
    ships = [
      { name: "Battleship", size: 5, positions: [], hits: [] },
      { name: "Destroyer1", size: 4, positions: [], hits: [] },
      { name: "Destroyer2", size: 4, positions: [], hits: [] },
    ];
    guesses = 0;
    gameOver = false;

    board.innerHTML = "";
    statusText.textContent = "Click a square to fire!";
    shipsRemainingText.textContent = ships.length;
    guessesUsedText.textContent = guesses;

    createBoard();
    placeShips();
  }

  function createBoard() {
    for (let row = 0; row < boardSize; row++) {
      for (let col = 0; col < boardSize; col++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        cell.dataset.row = row;
        cell.dataset.col = col;
        cell.addEventListener("click", handleShot);
        board.appendChild(cell);
      }
    }
  }

  function handleShot(e) {
    if (gameOver) return;

    const cell = e.target;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);

    if (
      cell.classList.contains("hit") ||
      cell.classList.contains("miss") ||
      cell.classList.contains("sunk")
    )
      return;

    guesses++;
    guessesUsedText.textContent = guesses;

    let hitShip = null;
    for (const ship of ships) {
      for (let pos of ship.positions) {
        if (pos[0] === row && pos[1] === col) {
          ship.hits.push([row, col]);
          cell.classList.add("hit");
          hitShip = ship;
          break;
        }
      }
    }

    if (hitShip) {
      if (hitShip.hits.length === hitShip.size) {
        statusText.textContent = `${hitShip.name} sunk!`;
        markSunkShip(hitShip);
        shipsRemainingText.textContent = ships.filter(
          (s) => s.hits.length < s.size
        ).length;
      } else {
        statusText.textContent = `Hit!`;
      }
    } else {
      cell.classList.add("miss");
      statusText.textContent = "Miss!";
    }

    if (ships.every((s) => s.hits.length === s.size)) {
      statusText.textContent = "All ships sunk. You win!";
      gameOver = true;
    }
  }

  function placeShips() {
    for (let ship of ships) {
      let placed = false;
      while (!placed) {
        const isHorizontal = Math.random() < 0.5;
        const startRow = Math.floor(
          Math.random() * (isHorizontal ? boardSize : boardSize - ship.size + 1)
        );
        const startCol = Math.floor(
          Math.random() * (isHorizontal ? boardSize - ship.size + 1 : boardSize)
        );
        const newPositions = [];

        for (let i = 0; i < ship.size; i++) {
          const r = startRow + (isHorizontal ? 0 : i);
          const c = startCol + (isHorizontal ? i : 0);
          newPositions.push([r, c]);
        }

        if (!overlapsExisting(newPositions)) {
          ship.positions = newPositions;
          placed = true;
        }
      }
    }
  }

  function overlapsExisting(positions) {
    for (let pos of positions) {
      for (let s of ships) {
        for (let existing of s.positions) {
          if (existing[0] === pos[0] && existing[1] === pos[1]) return true;
        }
      }
    }
    return false;
  }

  function markSunkShip(ship) {
    for (let hit of ship.positions) {
      const index = hit[0] * boardSize + hit[1];
      const cell = board.children[index];
      cell.classList.remove("hit");
      cell.classList.add("sunk");
    }
  }

  function resetGame() {
    initGame();
  }

  initGame();
});
