export type AnimationType = 0 | 1 | 2; // 0 = Compare, 1 = Swap, 2 = Overwrite
export type Animation = [number, number, AnimationType];

export const getMergeSortAnimations = (array: number[]): Animation[] => {
    const animations: Animation[] = [];
    if (array.length <= 1) return animations;
    const auxiliaryArray = array.slice();
    mergeSortHelper(array, 0, array.length - 1, auxiliaryArray, animations);
    return animations;
};

const mergeSortHelper = (
    mainArray: number[],
    startIdx: number,
    endIdx: number,
    auxiliaryArray: number[],
    animations: Animation[]
) => {
    if (startIdx === endIdx) return;
    const middleIdx = Math.floor((startIdx + endIdx) / 2);
    mergeSortHelper(auxiliaryArray, startIdx, middleIdx, mainArray, animations);
    mergeSortHelper(auxiliaryArray, middleIdx + 1, endIdx, mainArray, animations);
    doMerge(mainArray, startIdx, middleIdx, endIdx, auxiliaryArray, animations);
};

const doMerge = (
    mainArray: number[],
    startIdx: number,
    middleIdx: number,
    endIdx: number,
    auxiliaryArray: number[],
    animations: Animation[]
) => {
    let k = startIdx;
    let i = startIdx;
    let j = middleIdx + 1;
    while (i <= middleIdx && j <= endIdx) {
        animations.push([i, j, 0]);
        if (auxiliaryArray[i] <= auxiliaryArray[j]) {
            animations.push([k, auxiliaryArray[i], 2]);
            mainArray[k++] = auxiliaryArray[i++];
        } else {
            animations.push([k, auxiliaryArray[j], 2]);
            mainArray[k++] = auxiliaryArray[j++];
        }
    }
    while (i <= middleIdx) {
        animations.push([i, i, 0]);
        animations.push([k, auxiliaryArray[i], 2]);
        mainArray[k++] = auxiliaryArray[i++];
    }
    while (j <= endIdx) {
        animations.push([j, j, 0]);
        animations.push([k, auxiliaryArray[j], 2]);
        mainArray[k++] = auxiliaryArray[j++];
    }
};

export const getBubbleSortAnimations = (array: number[]): Animation[] => {
    const animations: Animation[] = [];
    const auxArray = array.slice();
    for (let i = 0; i < auxArray.length; i++) {
        for (let j = 0; j < auxArray.length - i - 1; j++) {
            animations.push([j, j + 1, 0]); // Compare
            if (auxArray[j] > auxArray[j + 1]) {
                animations.push([j, j + 1, 1]); // Swap
                let temp = auxArray[j];
                auxArray[j] = auxArray[j + 1];
                auxArray[j + 1] = temp;
            }
        }
    }
    return animations;
};

export const getSelectionSortAnimations = (array: number[]): Animation[] => {
    const animations: Animation[] = [];
    const auxArray = array.slice();
    for (let i = 0; i < auxArray.length; i++) {
        let minIdx = i;
        for (let j = i + 1; j < auxArray.length; j++) {
            animations.push([j, minIdx, 0]); // Compare
            if (auxArray[j] < auxArray[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx !== i) {
            animations.push([i, minIdx, 1]); // Swap
            let temp = auxArray[i];
            auxArray[i] = auxArray[minIdx];
            auxArray[minIdx] = temp;
        }
    }
    return animations;
};

export const getInsertionSortAnimations = (array: number[]): Animation[] => {
    const animations: Animation[] = [];
    const auxArray = array.slice();
    for (let i = 1; i < auxArray.length; i++) {
        let j = i;
        while (j > 0) {
            animations.push([j, j - 1, 0]); // Compare
            if (auxArray[j] < auxArray[j - 1]) {
                animations.push([j, j - 1, 1]); // Swap
                let temp = auxArray[j];
                auxArray[j] = auxArray[j - 1];
                auxArray[j - 1] = temp;
                j--;
            } else {
                break;
            }
        }
    }
    return animations;
};

export const getQuickSortAnimations = (array: number[]): Animation[] => {
    const animations: Animation[] = [];
    const auxArray = array.slice();
    quickSortHelper(auxArray, 0, auxArray.length - 1, animations);
    return animations;
};

const quickSortHelper = (
    array: number[],
    startIdx: number,
    endIdx: number,
    animations: Animation[]
) => {
    if (startIdx >= endIdx) return;
    const pivotIdx = startIdx;
    let leftIdx = startIdx + 1;
    let rightIdx = endIdx;

    while (rightIdx >= leftIdx) {
        if (rightIdx >= startIdx + 1 && leftIdx <= endIdx) {
            animations.push([leftIdx, rightIdx, 0]); // Compare
            animations.push([leftIdx, pivotIdx, 0]); // Compare pivot
            animations.push([rightIdx, pivotIdx, 0]); // Compare pivot
        }

        if (array[leftIdx] > array[pivotIdx] && array[rightIdx] < array[pivotIdx]) {
            animations.push([leftIdx, rightIdx, 1]); // Swap
            swap(array, leftIdx, rightIdx);
        }
        if (array[leftIdx] <= array[pivotIdx]) leftIdx++;
        if (array[rightIdx] >= array[pivotIdx]) rightIdx--;
    }
    animations.push([pivotIdx, rightIdx, 1]); // Swap pivot
    swap(array, pivotIdx, rightIdx);

    // Recursive calls
    quickSortHelper(array, startIdx, rightIdx - 1, animations);
    quickSortHelper(array, rightIdx + 1, endIdx, animations);
};

const swap = (array: number[], i: number, j: number) => {
    const temp = array[i];
    array[i] = array[j];
    array[j] = temp;
};

export const getHeapSortAnimations = (array: number[]): Animation[] => {
    const animations: Animation[] = [];
    const auxArray = array.slice();
    const n = auxArray.length;

    // Build max heap
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        heapify(auxArray, n, i, animations);
    }

    // Extract elements
    for (let i = n - 1; i > 0; i--) {
        animations.push([0, i, 1]); // Swap root with last
        swap(auxArray, 0, i);
        heapify(auxArray, i, 0, animations);
    }
    return animations;
};

const heapify = (array: number[], n: number, i: number, animations: Animation[]) => {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;

    if (l < n) {
        animations.push([l, largest, 0]);
        if (array[l] > array[largest]) largest = l;
    }

    if (r < n) {
        animations.push([r, largest, 0]);
        if (array[r] > array[largest]) largest = r;
    }

    if (largest !== i) {
        animations.push([i, largest, 1]);
        swap(array, i, largest);
        heapify(array, n, largest, animations);
    }
};

export const getShellSortAnimations = (array: number[]): Animation[] => {
    const animations: Animation[] = [];
    const auxArray = array.slice();
    let n = auxArray.length;
    for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
        for (let i = gap; i < n; i++) {
            let temp = auxArray[i];
            let j;
            for (j = i; j >= gap && auxArray[j - gap] > temp; j -= gap) {
                animations.push([j, j - gap, 0]); // Compare
                animations.push([j, auxArray[j - gap], 2]); // Overwrite j with j-gap
                auxArray[j] = auxArray[j - gap];
            }
            animations.push([j, temp, 2]); // Overwrite j with temp
            auxArray[j] = temp;
        }
    }
    return animations;
};

export const getCocktailSortAnimations = (array: number[]): Animation[] => {
    const animations: Animation[] = [];
    const auxArray = array.slice();
    let swapped = true;
    let start = 0;
    let end = auxArray.length;

    while (swapped) {
        swapped = false;
        for (let i = start; i < end - 1; ++i) {
            animations.push([i, i + 1, 0]);
            if (auxArray[i] > auxArray[i + 1]) {
                animations.push([i, i + 1, 1]);
                swap(auxArray, i, i + 1);
                swapped = true;
            }
        }
        if (!swapped) break;
        swapped = false;
        end--;
        for (let i = end - 1; i >= start; i--) {
            animations.push([i, i + 1, 0]);
            if (auxArray[i] > auxArray[i + 1]) {
                animations.push([i, i + 1, 1]);
                swap(auxArray, i, i + 1);
                swapped = true;
            }
        }
        start++;
    }
    return animations;
};

export const getGnomeSortAnimations = (array: number[]): Animation[] => {
    const animations: Animation[] = [];
    const auxArray = array.slice();
    let index = 0;
    while (index < auxArray.length) {
        if (index === 0) index++;
        if (auxArray[index] >= auxArray[index - 1]) {
            animations.push([index, index - 1, 0]);
            index++;
        } else {
            animations.push([index, index - 1, 0]);
            animations.push([index, index - 1, 1]);
            swap(auxArray, index, index - 1);
            index--;
        }
    }
    return animations;
};

export const getCombSortAnimations = (array: number[]): Animation[] => {
    const animations: Animation[] = [];
    const auxArray = array.slice();
    let gap = auxArray.length;
    let shrink = 1.3;
    let sorted = false;

    while (!sorted) {
        gap = Math.floor(gap / shrink);
        if (gap <= 1) {
            gap = 1;
            sorted = true;
        }

        for (let i = 0; i + gap < auxArray.length; i++) {
            animations.push([i, i + gap, 0]);
            if (auxArray[i] > auxArray[i + gap]) {
                animations.push([i, i + gap, 1]);
                swap(auxArray, i, i + gap);
                sorted = false;
            }
        }
    }
    return animations;
};
