import { Branded } from '@momokado/framework/util/types/brand';

/**
 * A lens.
 */
export type Lens<T = any, U = any> = (object: T) => U;

/**
 * The brand for path lenses.
 */
declare const PATH_LENS_BRAND: unique symbol;

/**
 * A lens for a property in an object.
 */
export type PathLens<
    Path extends (number | string | symbol)[],
    T extends Record<number | string | symbol, any> = any,
> = Branded<<U extends T>(object: U) => Property<U, Path>, typeof PATH_LENS_BRAND>;

export const PathLens = {
    /**
     * Creates a lens from a property path.
     * @param path A path to a property.
     * @returns A {@link PathLens} for a property key.
     */
    create<Path extends (number | string | symbol)[]>(...path: Path): PathLens<Path> {
        let lens: Lens = x => x;
        const reversePath = path.reverse();
        for (const key of reversePath) {
            lens = (
                current => object =>
                    current(object?.[key])
            )(lens);
        }
        return lens as PathLens<Path>;
    },
};

/**
 * The type of a property in an object.
 */
export type Property<
    T extends Record<number | string | symbol, any>,
    Path extends (number | string | symbol)[],
> = Path extends [infer K, ...infer KS]
    ? K extends keyof T
        ? KS extends (string | number | symbol)[]
            ? Property<T[K], KS>
            : never
        : never
    : T;

/**
 * Gets the type resulting of applicating a lens of type L over an object of type T.
 */
export type ApplyLens<T, L extends Lens<T>> = L extends PathLens<infer Path>
    ? T extends Record<number | string | symbol, any>
        ? Property<T, Path>
        : never
    : ReturnType<L>;
