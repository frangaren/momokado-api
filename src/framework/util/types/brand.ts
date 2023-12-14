/**
 * A dummy non-existent symbol used as key for the brand.
 */
declare const brand: unique symbol;

/**
 * A brand with key B. It is recommended to use a unique symbol as the brand.
 */
interface Brand<B> {
    readonly [brand]: B;
}

/**
 * Brands a type using brand B.
 */
export type Branded<T, B> = T & Brand<B>;
