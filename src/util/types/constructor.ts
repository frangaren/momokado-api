/**
 * The class for a value of type T.
 */
export type Constructor<out T> = new (...args: any[]) => T;
