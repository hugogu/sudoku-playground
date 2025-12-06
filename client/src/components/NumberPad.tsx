
import React from "react";
import { Button } from "@/components/ui/button";
import { Eraser, Undo2 } from "lucide-react";
import { motion } from "framer-motion";

interface NumberPadProps {
  size: number;
  onNumberClick: (num: number) => void;
  onDelete: () => void;
}

export const NumberPad: React.FC<NumberPadProps> = ({
  size,
  onNumberClick,
  onDelete,
}) => {
  const numbers = Array.from({ length: size }, (_, i) => i + 1);

  return (
    <div className="flex flex-col gap-4 w-full max-w-md">
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {numbers.map((num) => (
          <motion.button
            key={num}
            whileHover={{ scale: 1.1, rotate: Math.random() * 5 - 2.5 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onNumberClick(num)}
            className="aspect-square flex items-center justify-center rounded-full bg-white border-b-4 border-primary/20 text-primary font-display text-2xl shadow-sm hover:shadow-md hover:border-primary hover:bg-primary hover:text-white transition-all active:border-b-0 active:translate-y-1"
          >
            {num}
          </motion.button>
        ))}
        <motion.button
           whileHover={{ scale: 1.1, rotate: -5 }}
           whileTap={{ scale: 0.9 }}
           onClick={onDelete}
           className="aspect-square flex items-center justify-center rounded-full bg-destructive/10 border-b-4 border-destructive/20 text-destructive shadow-sm hover:bg-destructive hover:text-white hover:border-destructive transition-all active:border-b-0 active:translate-y-1"
        >
          <Eraser className="w-6 h-6" />
        </motion.button>
      </div>
    </div>
  );
};
