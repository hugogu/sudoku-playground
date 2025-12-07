
import React, { useEffect, useState } from "react";
import { generateSudoku, SudokuSize, SUDOKU_SIZES } from "@/lib/sudoku";
import { cn } from "@/lib/utils";
import mascotImage from "@assets/generated_images/cute_colorful_animal_mascot_for_sudoku_game.png";

interface PrintableSheetProps {
  count: number;
  size: SudokuSize;
  difficulty: "easy" | "medium" | "hard" | "expert";
  seed: number;
}

export const PrintableSheet: React.FC<PrintableSheetProps> = ({
  count,
  size,
  difficulty,
  seed,
}) => {
  const [puzzles, setPuzzles] = useState<{ puzzle: (number | null)[][] }[]>([]);

  useEffect(() => {
    const newPuzzles = Array.from({ length: count }).map(() =>
      generateSudoku(size, difficulty)
    );
    setPuzzles(newPuzzles);
  }, [count, size, difficulty, seed]);

  const config = SUDOKU_SIZES[size];
  const gridClass = {
    4: "grid-cols-4",
    6: "grid-cols-6",
    9: "grid-cols-9",
  }[size];

  return (
    <div className="print-only hidden w-full bg-white p-8">
      <div className="flex justify-between items-center mb-8 border-b-2 border-black pb-4">
        <div className="flex items-center gap-4">
           <img src={mascotImage} alt="Mascot" className="w-16 h-16 object-contain grayscale" />
           <div>
             <h1 className="text-3xl font-display font-bold text-black">Sudoku Worksheet</h1>
             <p className="text-sm text-gray-600">Difficulty: {difficulty.toUpperCase()} • Size: {size}x{size}</p>
           </div>
        </div>
        <div className="text-right">
           <p className="text-sm text-gray-500">Name: _______________________</p>
           <p className="text-sm text-gray-500 mt-2">Date: _______________________</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {puzzles.map((game, index) => (
          <div key={index} className="flex flex-col items-center break-inside-avoid">
            <span className="mb-2 font-bold text-gray-500">Puzzle #{index + 1}</span>
            <div
              className={cn(
                "grid w-full max-w-[300px] border-2 border-black",
                gridClass
              )}
            >
              {game.puzzle.map((row, rowIndex) =>
                row.map((cell, colIndex) => {
                  const isLastCol = colIndex === size - 1;
                  const isLastRow = rowIndex === size - 1;

                  // Calculate borders for subgrids
                  const isSubgridRight = (colIndex + 1) % config.cols === 0 && !isLastCol;
                  const isSubgridBottom = (rowIndex + 1) % config.rows === 0 && !isLastRow;

                  return (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className={cn(
                        "aspect-square flex items-center justify-center text-xl font-display bg-white",
                         // Base borders
                         !isLastCol && "border-r border-black",
                         !isLastRow && "border-b border-black",
                         // Subgrid thick borders (overrides base)
                         isSubgridRight && "border-r-[3px]",
                         isSubgridBottom && "border-b-[3px]"
                      )}
                    >
                      {cell}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 text-center text-xs text-gray-400">
        Generated with Sudoku Junior
      </div>
    </div>
  );
};
