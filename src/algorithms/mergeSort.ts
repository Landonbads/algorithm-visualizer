export type AnimationStep = 
  | { type: 'compare'; indices: [number, number] }
  | { type: 'overwrite'; index: number; value: number };

export function generateMergeSortAnimations(array: number[]): AnimationStep[] {
  const animations: AnimationStep[] = [];
  
  const auxiliaryArray = array.slice(); // create shallow copy of main arr
  mergeSortHelper(array, 0, array.length - 1, auxiliaryArray, animations);
  return animations;
}

function mergeSortHelper(
  mainArray: number[],
  startIdx: number,
  endIdx: number,
  auxiliaryArray: number[],
  animations: AnimationStep[]
) {
  if (startIdx === endIdx) return;
  
  const middleIdx = Math.floor((startIdx + endIdx) / 2);
  mergeSortHelper(auxiliaryArray, startIdx, middleIdx, mainArray, animations);
  mergeSortHelper(auxiliaryArray, middleIdx + 1, endIdx, mainArray, animations);
  doMerge(mainArray, startIdx, middleIdx, endIdx, auxiliaryArray, animations);
}

function doMerge(
  mainArray: number[],
  startIdx: number,
  middleIdx: number,
  endIdx: number,
  auxiliaryArray: number[],
  animations: AnimationStep[]
) {
  let k = startIdx;
  let i = startIdx;
  let j = middleIdx + 1;

  while (i <= middleIdx && j <= endIdx) {
    animations.push({ type: 'compare', indices: [i, j] }); // highlight animation when comparing

    if (auxiliaryArray[i] <= auxiliaryArray[j]) {
      // overwrite value at index k in the original array with value at i
      animations.push({ type: 'overwrite', index: k, value: auxiliaryArray[i] });
      mainArray[k] = auxiliaryArray[i];
      k++;
      i++;
    } else {
      animations.push({ type: 'overwrite', index: k, value: auxiliaryArray[j] });
      mainArray[k] = auxiliaryArray[j];
      k++;
      j++;
    }
  }

  while (i <= middleIdx) {
    animations.push({ type: 'overwrite', index: k, value: auxiliaryArray[i] });
    mainArray[k] = auxiliaryArray[i];
    k++;
    i++;
  }

  while (j <= endIdx) {
    animations.push({ type: 'overwrite', index: k, value: auxiliaryArray[j] });
    mainArray[k] = auxiliaryArray[j];
    k++;
    j++;
  }
}