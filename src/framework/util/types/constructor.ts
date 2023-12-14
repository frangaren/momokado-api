/**
 * A constructor of objects of type `T`.
 */
export type Constructor<T = any> = new (...params: any[]) => T;
