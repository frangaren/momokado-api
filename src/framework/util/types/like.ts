/**
 * A plain object with the same shape as T.
 */
export type Like<T> = T extends [infer X, ...infer XS]
    ? [Like<X>, ...Like<XS>]
    : T extends object
      ? { [K in keyof T]: Like<T[K]> }
      : T;
