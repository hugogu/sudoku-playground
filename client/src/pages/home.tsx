
import React, { useState, useEffect, useCallback } from "react";
import { SudokuBoard } from "@/components/SudokuBoard";
import { NumberPad } from "@/components/NumberPad";
import { PrintableSheet } from "@/components/PrintableSheet";
import { generateSudoku, SUDOKU_SIZES, SudokuSize } from "@/lib/sudoku";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import confetti from "canvas-confetti";
import mascotImage from "@assets/generated_images/cute_colorful_animal_mascot_for_sudoku_game.png";
import { RotateCcw, Trophy, Settings2, Play, Printer } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "@/hooks/use-toast";
import { 
  DndContext, 
  DragOverlay, 
  useSensor, 
  useSensors, 
  PointerSensor,
  TouchSensor,
  MouseSensor,
  DragEndEvent,
  DragStartEvent
} from "@dnd-kit/core";

export default function Home() {
  const [size, setSize] = useState<SudokuSize>(4);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard" | "expert">("easy");
  const [gameData, setGameData] = useState<{
    puzzle: (number | null)[][];
    solution: (number | null)[][];
    current: (number | null)[][];
  } | null>(null);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [isSolved, setIsSolved] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);
  
  // Print state
  const [isPrintDialogOpen, setIsPrintDialogOpen] = useState(false);
  const [printCount, setPrintCount] = useState(4);
  const [printSeed, setPrintSeed] = useState(0);

  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(MouseSensor),
    useSensor(TouchSensor)
  );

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

  const handleNumberInput = (num: number, targetRow?: number, targetCol?: number) => {
    if (!gameData || isSolved) return;
    
    // If target coordinates provided (drag & drop), use them. Otherwise use selected cell.
    const row = targetRow ?? selectedCell?.row;
    const col = targetCol ?? selectedCell?.col;

    if (row === undefined || col === undefined) return;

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

  // Drag and Drop Handlers
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active) {
      const num = active.data.current?.num;
      const row = over.data.current?.row;
      const col = over.data.current?.col;

      if (num && row !== undefined && col !== undefined) {
        handleNumberInput(num, row, col);
      }
    }
  };

  const handlePrint = () => {
    setIsPrintDialogOpen(false);
    // Small timeout to allow dialog to close before printing
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const openPrintDialog = () => {
    setPrintSeed(prev => prev + 1);
    setIsPrintDialogOpen(true);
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
  }, [selectedCell, size, isSolved, gameData]); 

  if (!gameData) return null;

  return (
    <DndContext 
      sensors={sensors} 
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {/* Printable Content - Hidden by default, shown in print mode */}
      <PrintableSheet count={printCount} size={size} difficulty={difficulty} seed={printSeed} />

      {/* Interactive Game - Shown by default, hidden in print mode */}
      <div className="no-print min-h-screen bg-background flex flex-col items-center py-4 px-2 sm:py-8 sm:px-4 relative overflow-hidden touch-manipulation">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-secondary/20 to-transparent -z-10" />
        
        <header className="w-full max-w-2xl flex flex-col items-center gap-4 mb-4 sm:mb-8 text-center relative z-10">
           <div className="flex items-center gap-2 sm:gap-4">
              <img src={mascotImage} alt="Mascot" className="w-12 h-12 sm:w-20 sm:h-20 object-contain drop-shadow-lg" />
              <h1 className="text-3xl sm:text-5xl font-display text-primary drop-shadow-sm">
                Sudoku<span className="text-accent">Junior</span>
              </h1>
           </div>
           
           <div className="flex flex-wrap gap-2 sm:gap-4 items-center justify-center bg-card/50 backdrop-blur-sm p-2 rounded-2xl border border-border/50 shadow-sm w-full max-w-[95vw]">
              <Select 
                value={size.toString()} 
                onValueChange={(val) => setSize(parseInt(val) as SudokuSize)}
              >
                <SelectTrigger className="w-[110px] sm:w-[140px] bg-white border-primary/20 h-8 sm:h-10 text-xs sm:text-sm">
                  <SelectValue placeholder="Size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="4">Easy (4x4)</SelectItem>
                  <SelectItem value="6">Medium (6x6)</SelectItem>
                  <SelectItem value="9">Classic (9x9)</SelectItem>
                </SelectContent>
              </Select>

              <Select 
                value={difficulty} 
                onValueChange={(val: any) => setDifficulty(val)}
              >
                <SelectTrigger className="w-[110px] sm:w-[140px] bg-white border-primary/20 h-8 sm:h-10 text-xs sm:text-sm">
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy Peasy</SelectItem>
                  <SelectItem value="medium">Not too bad</SelectItem>
                  <SelectItem value="hard">Tricky</SelectItem>
                  <SelectItem value="expert">Super Brain!</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex gap-2">
                <Button 
                  variant="secondary" 
                  size="icon" 
                  onClick={openPrintDialog}
                  className="rounded-full hover:bg-primary hover:text-white transition-colors h-8 w-8 sm:h-10 sm:w-10"
                  title="Print Worksheets"
                >
                  <Printer className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
                
                <Button 
                  variant="secondary" 
                  size="icon" 
                  onClick={startNewGame}
                  className="rounded-full hover:rotate-180 transition-transform duration-500 h-8 w-8 sm:h-10 sm:w-10"
                  title="Restart"
                >
                  <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
              </div>
           </div>
        </header>

        <main className="flex flex-col lg:flex-row items-center lg:items-start gap-6 lg:gap-12 w-full max-w-5xl flex-1">
          <div className="flex-1 flex flex-col items-center w-full px-1">
            <SudokuBoard
              size={size}
              board={gameData.current}
              initialBoard={gameData.puzzle}
              selectedCell={selectedCell}
              onCellClick={handleCellClick}
              isSolved={isSolved}
            />
          </div>

          <div className="flex-none flex flex-col items-center gap-4 w-full max-w-md pb-6">
             <div className="bg-card p-4 rounded-3xl shadow-lg border border-border w-full text-center space-y-2">
                <div className="flex justify-around w-full">
                   <div className="flex flex-col">
                      <span className="text-2xl sm:text-3xl font-display text-destructive">{mistakes}</span>
                      <span className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider">Oopsies</span>
                   </div>
                   <div className="flex flex-col">
                      <span className="text-2xl sm:text-3xl font-display text-green-500">
                         {gameData.current.flat().filter((c, i) => c !== null && c === gameData.solution.flat()[i] && gameData.puzzle.flat()[i] === null).length}
                      </span>
                      <span className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider">Found</span>
                   </div>
                </div>
             </div>

             <NumberPad 
               size={size} 
               onNumberClick={(num) => handleNumberInput(num)}
               onDelete={handleDelete}
             />

             {isSolved && (
               <motion.div
                 initial={{ scale: 0.8, opacity: 0 }}
                 animate={{ scale: 1, opacity: 1 }}
                 className="p-6 bg-accent/20 border-2 border-accent rounded-3xl text-center w-full"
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
        
        {/* Drag Overlay for smooth visuals */}
        <DragOverlay dropAnimation={{ duration: 250, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
          {activeId && activeId.startsWith('number-') ? (
             <div className="w-16 h-16 flex items-center justify-center rounded-full bg-primary text-white font-display text-3xl shadow-xl cursor-grabbing border-4 border-white/50">
               {activeId.split('-')[1]}
             </div>
          ) : null}
        </DragOverlay>
      </div>

      {/* Print Dialog */}
      <Dialog open={isPrintDialogOpen} onOpenChange={setIsPrintDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Print Worksheets</DialogTitle>
            <DialogDescription>
              Generate printable Sudoku puzzles for offline play.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Number of Puzzles:</span>
              <Select value={printCount.toString()} onValueChange={(v) => setPrintCount(parseInt(v))}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select count" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Puzzle</SelectItem>
                  <SelectItem value="2">2 Puzzles</SelectItem>
                  <SelectItem value="4">4 Puzzles</SelectItem>
                  <SelectItem value="6">6 Puzzles</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="text-sm text-muted-foreground">
              Selected: {size}x{size} Grid ({difficulty.toUpperCase()})
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPrintDialogOpen(false)}>Cancel</Button>
            <Button onClick={handlePrint}>Print Now</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DndContext>
  );
}
