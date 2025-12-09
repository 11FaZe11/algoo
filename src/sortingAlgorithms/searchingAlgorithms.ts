
export type SearchAnimation = [number, 'compare' | 'found' | 'range'];

export const getLinearSearchAnimations = (array: number[], target: number): SearchAnimation[] => {
    const animations: SearchAnimation[] = [];
    for (let i = 0; i < array.length; i++) {
        animations.push([i, 'compare']);
        if (array[i] === target) {
            animations.push([i, 'found']);
            return animations;
        }
    }
    return animations;
};

export const getBinarySearchAnimations = (array: number[], target: number): SearchAnimation[] => {
    const animations: SearchAnimation[] = [];
    let left = 0;
    let right = array.length - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        animations.push([mid, 'compare']);

        if (array[mid] === target) {
            animations.push([mid, 'found']);
            return animations;
        }

        if (array[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return animations;
};

export const getJumpSearchAnimations = (array: number[], target: number): SearchAnimation[] => {
    const animations: SearchAnimation[] = [];
    const n = array.length;
    let step = Math.floor(Math.sqrt(n));
    let prev = 0;

    // Jumping
    while (array[Math.min(step, n) - 1] < target) {
        animations.push([Math.min(step, n) - 1, 'compare']);
        prev = step;
        step += Math.floor(Math.sqrt(n));
        if (prev >= n) return animations;
    }

    // Linear search in block
    while (array[prev] < target) {
        animations.push([prev, 'compare']);
        prev++;
        if (prev === Math.min(step, n)) return animations;
    }

    if (array[prev] === target) {
        animations.push([prev, 'compare']);
        animations.push([prev, 'found']);
        return animations;
    }
    animations.push([prev, 'compare']); // Final check fail

    return animations;
};

export const getInterpolationSearchAnimations = (array: number[], target: number): SearchAnimation[] => {
    const animations: SearchAnimation[] = [];
    let low = 0;
    let high = array.length - 1;

    while (low <= high && target >= array[low] && target <= array[high]) {
        if (low === high) {
            animations.push([low, 'compare']);
            if (array[low] === target) animations.push([low, 'found']);
            return animations;
        }

        const pos = low + Math.floor(((high - low) / (array[high] - array[low])) * (target - array[low]));
        animations.push([pos, 'compare']);

        if (array[pos] === target) {
            animations.push([pos, 'found']);
            return animations;
        }

        if (array[pos] < target) {
            low = pos + 1;
        } else {
            high = pos - 1;
        }
    }
    return animations;
};

export const getExponentialSearchAnimations = (array: number[], target: number): SearchAnimation[] => {
    const animations: SearchAnimation[] = [];
    const n = array.length;

    if (array[0] === target) {
        animations.push([0, 'found']);
        return animations;
    }

    let i = 1;
    while (i < n && array[i] <= target) {
        animations.push([i, 'compare']);
        i = i * 2;
    }

    // Binary search range [i/2, min(i, n-1)]
    let left = Math.floor(i / 2);
    let right = Math.min(i, n - 1);

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        animations.push([mid, 'compare']);

        if (array[mid] === target) {
            animations.push([mid, 'found']);
            return animations;
        }

        if (array[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return animations;
};
