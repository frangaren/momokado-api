/**
 * A synchronous factory of values of type O from I arguments.
 */
export type SyncFactory<out O, in I extends any[] = []> = (...args: I) => O;

/**
 * An asynchronous factory of values of type O from I arguments.
 */
export type AsyncFactory<out O, in I extends any[] = []> = (
    ...args: I
) => Promise<O>;

/**
 * A factory of values of type O from values of type I.
 */
export type Factory<O, I extends any[] = []> =
    | SyncFactory<O, I>
    | AsyncFactory<O, I>;
