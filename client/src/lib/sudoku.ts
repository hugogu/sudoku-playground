
// Sudoku Generator and Solver Logic

type Board = (number | null)[][];

export const SUDOKU_SIZES = {
  4: { rows: 2, cols: 2, label: "Easy (4x4)" },
  6: { rows: 2, cols: 3, label: "Medium (6x6)" },
  9: { rows: 3, cols: 3, label: "Classic (9x9)" },
};

export type SudokuSize = keyof typeof SUDOKU_SIZES;

// Create an empty board
const createEmptyBoard = (size: number): Board => {
  return Array.from({ length: size }, () => Array(size).fill(null));
};

// Check if placing a number is valid
const isValid = (
  board: Board,
  row: number,
  col: number,
  num: number,
  size: number
): boolean => {
  const config = SUDOKU_SIZES[size as SudokuSize];
  if (!config) return false;

  // Check row
  for (let x = 0; x < size; x++) {
    if (board[row][x] === num) return false;
  }

  // Check column
  for (let x = 0; x < size; x++) {
    if (board[x][col] === num) return false;
  }

  // Check subgrid
  const startRow = row - (row % config.rows);
  const startCol = col - (col % config.cols);

  for (let i = 0; i < config.rows; i++) {
    for (let j = 0; j < config.cols; j++) {
      if (board[i + startRow][j + startCol] === num) return false;
    }
  }

  return true;
};

// Solve board using backtracking
const solveBoard = (board: Board, size: number): boolean => {
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (board[row][col] === null) {
        // Try numbers 1 to size
        const nums = Array.from({ length: size }, (_, i) => i + 1);
        // Shuffle for randomness
        for (let i = nums.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [nums[i], nums[j]] = [nums[j], nums[i]];
        }

        for (const num of nums) {
          if (isValid(board, row, col, num, size)) {
            board[row][col] = num;
            if (solveBoard(board, size)) return true;
            board[row][col] = null;
          }
        }
        return false;
      }
    }
  }
  return true;
};

export const generateSudoku = (size: SudokuSize, difficulty: 'easy' | 'medium' | 'hard' | 'expert' = 'easy') => {
  // 1. Create a full valid board
  const solution = createEmptyBoard(size);
  solveBoard(solution, size);

  // 2. Clone it to create the puzzle
  const puzzle = solution.map(row => [...row]);

  // 3. Remove numbers based on difficulty
  const totalCells = size * size;
  let visibleCells = totalCells;

  // Specific difficulty tuning for 6x6 (36 cells) based on user feedback
  if (size === 6) {
    if (difficulty === 'easy') visibleCells = 24;      // Very easy
    else if (difficulty === 'medium') visibleCells = 18; // "Not too bad"
    else if (difficulty === 'hard') visibleCells = 15;   // "Tricky"
    else if (difficulty === 'expert') visibleCells = 12; // "Super Brain" (Hard)
  } 
  // Specific difficulty tuning for 4x4 (16 cells)
  else if (size === 4) {
    if (difficulty === 'easy') visibleCells = 10;
    else if (difficulty === 'medium') visibleCells = 8;
    else if (difficulty === 'hard') visibleCells = 6;
    else if (difficulty === 'expert') visibleCells = 5;
  }
  // Specific difficulty tuning for 9x9 (81 cells)
  else {
    if (difficulty === 'easy') visibleCells = 45;
    else if (difficulty === 'medium') visibleCells = 36;
    else if (difficulty === 'hard') visibleCells = 30;
    else if (difficulty === 'expert') visibleCells = 24;
  }

  // Calculate attempts (holes)
  let attempts = totalCells - visibleCells;

  while (attempts > 0) {
    let row = Math.floor(Math.random() * size);
    let col = Math.floor(Math.random() * size);
    
    if (puzzle[row][col] !== null) {
      puzzle[row][col] = null;
      attempts--;
    }
  }

  return {
    puzzle,
    solution
  };
};
