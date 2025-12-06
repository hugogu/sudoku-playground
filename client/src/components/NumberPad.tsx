
import React from "react";
import { Eraser } from "lucide-react";
import { motion } from "framer-motion";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";

interface NumberPadProps {
  size: number;
  onNumberClick: (num: number) => void;
  onDelete: () => void;
}

const DraggableNumber = ({ num, onClick }: { num: number, onClick: () => void }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `number-${num}`,
    data: { num },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    zIndex: isDragging ? 999 : "auto",
  };

  return (
    <motion.button
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      whileHover={{ scale: 1.1, rotate: Math.random() * 5 - 2.5 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className={cn(
        "aspect-square flex items-center justify-center rounded-full bg-white border-b-4 border-primary/20 text-primary font-display text-2xl sm:text-3xl shadow-sm hover:shadow-md hover:border-primary hover:bg-primary hover:text-white transition-all active:border-b-0 active:translate-y-1 touch-none select-none",
        isDragging && "opacity-50 cursor-grabbing"
      )}
    >
      {num}
    </motion.button>
  );
};

export const NumberPad: React.FC<NumberPadProps> = ({
  size,
  onNumberClick,
  onDelete,
}) => {
  const numbers = Array.from({ length: size }, (_, i) => i + 1);

  return (
    <div className="flex flex-col gap-4 w-full max-w-md px-2">
      <div className="grid grid-cols-5 gap-3 sm:gap-4">
        {numbers.map((num) => (
          <DraggableNumber key={num} num={num} onClick={() => onNumberClick(num)} />
        ))}
        <motion.button
           whileHover={{ scale: 1.1, rotate: -5 }}
           whileTap={{ scale: 0.9 }}
           onClick={onDelete}
           className="aspect-square flex items-center justify-center rounded-full bg-destructive/10 border-b-4 border-destructive/20 text-destructive shadow-sm hover:bg-destructive hover:text-white hover:border-destructive transition-all active:border-b-0 active:translate-y-1"
        >
          <Eraser className="w-6 h-6 sm:w-8 sm:h-8" />
        </motion.button>
      </div>
    </div>
  );
};
