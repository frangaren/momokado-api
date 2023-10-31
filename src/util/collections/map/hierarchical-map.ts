/**
 * An object that maps a hierarchy of classes to values. A value associated to a
 * class is also available to all its children.
 */
export class HierarchicalMap<in out K extends object, in out V> {
    /**
     * Map where the class mappings are stored.
     */
    private mappings = new Map<Constructor<unknown>, Set<V>>();

    /**
     * Empties the {@link HierarchicalMap}.
     */
    public clear(): void {
        this.mappings.clear();
    }

    /**
     * Retrieves the values associated with a class (or its parents) of the hierarchy.
     * @param clazz An class of the hierarchy.
     * @returns The values associated with that class (or parent classes types).
     */
    public get(clazz: Constructor<K>): readonly V[] {
        const values = new Set<V>();
        let prototype: Constructor<unknown> | undefined = clazz;
        while (prototype && prototype !== OBJECT_PROTOTYPE) {
            const prototypeValues = this._get(prototype);
            for (const value of prototypeValues) {
                values.add(value);
            }
            prototype = Object.getPrototypeOf(prototype) as
                | Constructor<unknown>
                | undefined;
        }
        return Array.from(values);
    }

    /**
     * Retrieves the values of a class of the hierarchy.
     * @param clazz A class of the hierarchy.
     * @returns The handlers associated with exactly that event type.
     */
    private _get(clazz: Constructor<unknown>): Set<V> {
        return this.mappings.get(clazz) ?? new Set();
    }

    /**
     * Adds {@link value} to the list of values of {@link clazz}.
     * @param clazz A class from the hierarchy.
     * @param value A value to associate with that class.
     * @returns This.
     */
    public add(clazz: Constructor<K>, value: V): this {
        let values = this.mappings.get(clazz);
        if (values === undefined) {
            values = new Set();
        }
        values.add(value);
        this.mappings.set(clazz, values);
        return this;
    }

    /**
     * Deletes {@link value} from the list of values of {@link clazz}.
     * @param clazz A class from the hierarchy.
     * @param value A value to delete from that class.
     * @returns This.
     */
    public delete(clazz: Constructor<K>, value: V): this {
        const values = this.mappings.get(clazz);
        if (values === undefined) {
            return this;
        }
        values.delete(value);
        return this;
    }
}

/**
 * A constructor of type `T`.
 */
export type Constructor<T> = new (...args: unknown[]) => T;

/**
 * The prototype of {@link Object}.
 */
const OBJECT_PROTOTYPE: unknown = Object.getPrototypeOf(Object);
