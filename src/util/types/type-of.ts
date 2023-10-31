/**
 * The class for a value of type T.
 */
export type TypeOf<out T> = new (...args: any[]) => T;
