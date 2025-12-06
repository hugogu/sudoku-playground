
import React from "react";
import { cn } from "@/lib/utils";
import { SUDOKU_SIZES, SudokuSize } from "@/lib/sudoku";
import { motion } from "framer-motion";
import { useDroppable } from "@dnd-kit/core";

interface SudokuBoardProps {
  board: (number | null)[][];
  initialBoard: (number | null)[][];
  size: SudokuSize;
  selectedCell: { row: number; col: number } | null;
  onCellClick: (row: number, col: number) => void;
  isSolved: boolean;
}

const DroppableCell = ({ 
  children, 
  rowIndex, 
  colIndex, 
  isSelected, 
  isInitial, 
  onClick, 
  borderRight, 
  borderBottom 
}: any) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `cell-${rowIndex}-${colIndex}`,
    data: { row: rowIndex, col: colIndex },
    disabled: isInitial,
  });

  return (
    <motion.div
      ref={setNodeRef}
      whileHover={{ scale: 0.95 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className={cn(
        "aspect-square flex items-center justify-center text-2xl sm:text-4xl font-display rounded-md cursor-pointer transition-colors relative",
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
        // Drop target state
        isOver && !isInitial && "bg-accent/50 ring-2 ring-accent scale-110 z-20",
        // Empty cell styling
        !children && !isSelected && !isOver && "bg-muted/30"
      )}
    >
      {children}
    </motion.div>
  );
};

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
        "grid gap-1 p-2 bg-card rounded-xl shadow-xl border-4 border-primary/20 select-none w-full max-w-md mx-auto touch-none",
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
            <DroppableCell
              key={`${rowIndex}-${colIndex}`}
              rowIndex={rowIndex}
              colIndex={colIndex}
              isSelected={isSelected}
              isInitial={isInitial}
              onClick={() => onCellClick(rowIndex, colIndex)}
              borderRight={borderRight}
              borderBottom={borderBottom}
            >
              {cell}
            </DroppableCell>
          );
        })
      )}
    </div>
  );
};
