export function createZeroVector(size: number): number[] {
    const vector = new Array(size).fill(0);
    return vector;
}

export function createRandomVector(size: number): number[] {
    const vector = createZeroVector(size);
    for (let i = 0; i < vector.length; i++) {
        vector[i] = Math.random();
    }
    return vector;
}
