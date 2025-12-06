
import React from "react";
import { cn } from "@/lib/utils";
import { SUDOKU_SIZES, SudokuSize } from "@/lib/sudoku";
import { motion } from "framer-motion";

interface SudokuBoardProps {
  board: (number | null)[][];
  initialBoard: (number | null)[][];
  size: SudokuSize;
  selectedCell: { row: number; col: number } | null;
  onCellClick: (row: number, col: number) => void;
  isSolved: boolean;
}

export const SudokuBoard: React.FC<SudokuBoardProps> = ({
  board,
  initialBoard,
  size,
  selectedCell,
  onCellClick,
  isSolved,
}) => {
  const config = SUDOKU_SIZES[size];
  
  // Determine grid columns based on size
  const gridClass = {
    4: "grid-cols-4",
    6: "grid-cols-6",
    9: "grid-cols-9",
  }[size];

  return (
    <div 
      className={cn(
        "grid gap-1 p-2 bg-card rounded-xl shadow-xl border-4 border-primary/20 select-none",
        gridClass,
        isSolved && "border-green-400 bg-green-50 pointer-events-none opacity-90"
      )}
    >
      {board.map((row, rowIndex) =>
        row.map((cell, colIndex) => {
          const isInitial = initialBoard[rowIndex][colIndex] !== null;
          const isSelected =
            selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
            
          // Calculate borders for subgrids
          const borderRight = (colIndex + 1) % config.cols === 0 && colIndex !== size - 1;
          const borderBottom = (rowIndex + 1) % config.rows === 0 && rowIndex !== size - 1;

          return (
            <motion.div
              key={`${rowIndex}-${colIndex}`}
              whileHover={{ scale: 0.95 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onCellClick(rowIndex, colIndex)}
              className={cn(
                "aspect-square flex items-center justify-center text-xl sm:text-2xl font-display rounded-md cursor-pointer transition-colors",
                // Base styles
                "bg-background text-foreground border-2 border-transparent",
                // Subgrid dividers
                borderRight && "mr-1 border-r-primary/30",
                borderBottom && "mb-1 border-b-primary/30",
                // Cell States
                isInitial 
                  ? "font-bold text-primary bg-primary/5" 
                  : "text-foreground font-semibold hover:bg-accent/20",
                // Selection
                isSelected && "bg-accent text-accent-foreground ring-2 ring-accent z-10 scale-105 shadow-lg",
                // Highlight same number (optional, could be added later)
                
                // Empty cell styling
                !cell && !isSelected && "bg-muted/30"
              )}
            >
              {cell}
            </motion.div>
          );
        })
      )}
    </div>
  );
};
