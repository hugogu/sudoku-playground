
import React, { useState, useEffect, useCallback } from "react";
import { SudokuBoard } from "@/components/SudokuBoard";
import { NumberPad } from "@/components/NumberPad";
import { generateSudoku, SUDOKU_SIZES, SudokuSize } from "@/lib/sudoku";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import confetti from "canvas-confetti";
import mascotImage from "@assets/generated_images/cute_colorful_animal_mascot_for_sudoku_game.png";
import { RotateCcw, Trophy, Settings2, Play } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "@/hooks/use-toast";

export default function Home() {
  const [size, setSize] = useState<SudokuSize>(4);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [gameData, setGameData] = useState<{
    puzzle: (number | null)[][];
    solution: (number | null)[][];
    current: (number | null)[][];
  } | null>(null);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [isSolved, setIsSolved] = useState(false);
  const [mistakes, setMistakes] = useState(0);

  const startNewGame = useCallback(() => {
    const { puzzle, solution } = generateSudoku(size, difficulty);
    setGameData({
      puzzle,
      solution,
      current: puzzle.map((row) => [...row]),
    });
    setIsSolved(false);
    setMistakes(0);
    setSelectedCell(null);
  }, [size, difficulty]);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const handleCellClick = (row: number, col: number) => {
    if (isSolved) return;
    setSelectedCell({ row, col });
  };

  const handleNumberInput = (num: number) => {
    if (!selectedCell || !gameData || isSolved) return;
    const { row, col } = selectedCell;

    // If cell is part of initial puzzle, ignore
    if (gameData.puzzle[row][col] !== null) {
      toast({
        title: "Locked Cell! 🔒",
        description: "You can't change the numbers given at the start.",
        variant: "destructive",
      });
      return;
    }

    const newBoard = [...gameData.current];
    newBoard[row] = [...newBoard[row]];
    newBoard[row][col] = num;
    
    setGameData({ ...gameData, current: newBoard });

    // Check if correct immediately (for kids version, instant feedback is good)
    if (num !== gameData.solution[row][col]) {
      setMistakes((m) => m + 1);
      toast({
         title: "Oops! 🙈",
         description: "That doesn't look quite right.",
         variant: "destructive",
         duration: 1500,
      });
    } else {
      // Check win condition
      checkWin(newBoard);
    }
  };

  const handleDelete = () => {
    if (!selectedCell || !gameData || isSolved) return;
    const { row, col } = selectedCell;

    if (gameData.puzzle[row][col] !== null) return;

    const newBoard = [...gameData.current];
    newBoard[row] = [...newBoard[row]];
    newBoard[row][col] = null;
    setGameData({ ...gameData, current: newBoard });
  };

  const checkWin = (currentBoard: (number | null)[][]) => {
    if (!gameData) return;
    
    // Simple check: is board full and matches solution?
    const isFull = currentBoard.every(row => row.every(cell => cell !== null));
    if (!isFull) return;

    const isCorrect = currentBoard.every((row, rIndex) => 
      row.every((cell, cIndex) => cell === gameData.solution[rIndex][cIndex])
    );

    if (isCorrect) {
      setIsSolved(true);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF69B4', '#87CEEB', '#FFD700', '#98FB98'] // Pastel colors
      });
      toast({
        title: "YOU DID IT! 🎉",
        description: "Great job solving the puzzle!",
        className: "bg-green-500 text-white border-none",
      });
    }
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedCell || isSolved) return;
      
      if (e.key >= '1' && e.key <= size.toString()) {
        handleNumberInput(parseInt(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        handleDelete();
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        // Navigate
        e.preventDefault();
        const { row, col } = selectedCell;
        let newRow = row;
        let newCol = col;
        
        if (e.key === 'ArrowUp') newRow = Math.max(0, row - 1);
        if (e.key === 'ArrowDown') newRow = Math.min(size - 1, row + 1);
        if (e.key === 'ArrowLeft') newCol = Math.max(0, col - 1);
        if (e.key === 'ArrowRight') newCol = Math.min(size - 1, col + 1);
        
        setSelectedCell({ row: newRow, col: newCol });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCell, size, isSolved, gameData]); // Added dependencies

  if (!gameData) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center py-8 px-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-secondary/20 to-transparent -z-10" />
      
      <header className="w-full max-w-2xl flex flex-col items-center gap-4 mb-8 text-center relative z-10">
         <motion.div 
           initial={{ y: -50, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           className="flex items-center gap-4"
         >
            <img src={mascotImage} alt="Mascot" className="w-20 h-20 object-contain drop-shadow-lg hover:scale-110 transition-transform" />
            <h1 className="text-4xl md:text-6xl font-display text-primary drop-shadow-sm">
              Sudoku<span className="text-accent">Junior</span>
            </h1>
         </motion.div>
         
         <div className="flex flex-wrap gap-4 items-center justify-center bg-card/50 backdrop-blur-sm p-2 rounded-2xl border border-border/50 shadow-sm">
            <div className="flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-muted-foreground" />
              <Select 
                value={size.toString()} 
                onValueChange={(val) => setSize(parseInt(val) as SudokuSize)}
              >
                <SelectTrigger className="w-[140px] bg-white border-primary/20">
                  <SelectValue placeholder="Size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="4">Easy (4x4)</SelectItem>
                  <SelectItem value="6">Medium (6x6)</SelectItem>
                  <SelectItem value="9">Classic (9x9)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-muted-foreground" />
              <Select 
                value={difficulty} 
                onValueChange={(val: any) => setDifficulty(val)}
              >
                <SelectTrigger className="w-[140px] bg-white border-primary/20">
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy Peasy</SelectItem>
                  <SelectItem value="medium">Not too bad</SelectItem>
                  <SelectItem value="hard">Super Brain!</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              variant="secondary" 
              size="icon" 
              onClick={startNewGame}
              className="rounded-full hover:rotate-180 transition-transform duration-500"
              title="Restart"
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
         </div>
      </header>

      <main className="flex flex-col lg:flex-row items-center lg:items-start gap-8 lg:gap-12 w-full max-w-5xl">
        <div className="flex-1 flex flex-col items-center">
          <SudokuBoard
            size={size}
            board={gameData.current}
            initialBoard={gameData.puzzle}
            selectedCell={selectedCell}
            onCellClick={handleCellClick}
            isSolved={isSolved}
          />
        </div>

        <div className="flex-1 flex flex-col items-center gap-6 w-full max-w-sm">
           <div className="bg-card p-6 rounded-3xl shadow-lg border border-border w-full text-center space-y-2">
              <h3 className="text-lg font-bold text-foreground/80">Game Stats</h3>
              <div className="flex justify-around w-full">
                 <div className="flex flex-col">
                    <span className="text-3xl font-display text-destructive">{mistakes}</span>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">Oopsies</span>
                 </div>
                 <div className="flex flex-col">
                    <span className="text-3xl font-display text-green-500">
                       {gameData.current.flat().filter((c, i) => c !== null && c === gameData.solution.flat()[i] && gameData.puzzle.flat()[i] === null).length}
                    </span>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">Found</span>
                 </div>
              </div>
           </div>

           <NumberPad 
             size={size} 
             onNumberClick={handleNumberInput}
             onDelete={handleDelete}
           />

           {isSolved && (
             <motion.div
               initial={{ scale: 0.8, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="p-6 bg-accent/20 border-2 border-accent rounded-3xl text-center"
             >
               <h2 className="text-2xl font-display text-accent-foreground mb-2">You Won! 🌟</h2>
               <p className="text-muted-foreground mb-4">Ready for the next challenge?</p>
               <Button onClick={startNewGame} size="lg" className="rounded-xl font-bold text-lg w-full">
                 Play Again <Play className="ml-2 w-5 h-5" />
               </Button>
             </motion.div>
           )}
        </div>
      </main>
    </div>
  );
}
