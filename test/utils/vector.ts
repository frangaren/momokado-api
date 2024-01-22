export function createZeroVector(size: number): number[] {
    const vector = new Array(size).fill(0);
    return vector;
}

export function createSingleValueVector(size: number, value: number): number[] {
    const vector = createZeroVector(size);
    vector[0] = value;
    return vector;
}
