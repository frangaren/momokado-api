export interface Equatable {
    [equals](other: unknown): boolean;
}

export const equals = Symbol('equals');
