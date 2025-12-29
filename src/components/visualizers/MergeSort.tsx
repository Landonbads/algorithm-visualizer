import { useEffect, useState, useRef, useCallback } from 'react';
import { generateMergeSortAnimations, type AnimationStep } from '../../algorithms/mergeSort';

interface MergeSortProps {
  size: number;
  isPlaying: boolean;
  onFinished: () => void;
  resetTrigger: number;
  speedMultiplier: number;
}

export default function MergeSort({ 
  size, 
  isPlaying, 
  onFinished, 
  resetTrigger,
  speedMultiplier 
}: MergeSortProps) {
  const [array, setArray] = useState<number[]>([]);
  const [activeIndices, setActiveIndices] = useState<number[]>([]);
  
  const arrayRef = useRef<number[]>([]);
  const animationsRef = useRef<AnimationStep[]>([]);
  const stepIndexRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);
  const speedRef = useRef(speedMultiplier);

  // update speed ref when prop changes
  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  const resetArray = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    const newArray = Array.from({ length: size }, () => 
      Math.floor(Math.random() * 90) + 10
    );

    setArray(newArray);
    setActiveIndices([]);
    arrayRef.current = newArray;
    stepIndexRef.current = 0;
    animationsRef.current = generateMergeSortAnimations([...newArray]);
  }, [size]);

  useEffect(() => {
    resetArray();
  }, [resetArray, resetTrigger]);

  useEffect(() => {
    if (!isPlaying) {
      // clear timeout if paused
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      return;
    }

    const animate = () => {
      if (stepIndexRef.current >= animationsRef.current.length) {
        onFinished();
        setActiveIndices([]);
        return;
      }

      const step = animationsRef.current[stepIndexRef.current];
      stepIndexRef.current++;

      if (step.type === 'compare') {
        setActiveIndices(step.indices);
      } else if (step.type === 'overwrite') {
        const newArr = [...arrayRef.current];
        newArr[step.index] = step.value;
        arrayRef.current = newArr;
        setArray(newArr);
        setActiveIndices([]); 
      }

      // calculate speed
      const baseDelay = Math.max(5, 100 - size);
      const delay = baseDelay * speedRef.current;

      timeoutRef.current = setTimeout(animate, delay);
    };

    animate();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isPlaying, size, onFinished]); // speedMultiplier is excluded to prevent reset

  return (
    <div className="flex items-end justify-center gap-[2px] h-[500px] w-full px-8 pb-8">
      {array.map((value, idx) => {
        const isComparing = activeIndices.includes(idx);
        return (
          <div
            key={idx}
            style={{ 
              height: `${value}%`,
              width: `${100 / size}%`
            }}
            className={`
              rounded-t-sm transition-colors duration-75
              ${isComparing ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.6)]' : 'bg-blue-500'}
            `}
          />
        );
      })}
    </div>
  );
}