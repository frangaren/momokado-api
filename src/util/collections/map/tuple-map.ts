/**
 * A Map that supports using tuples as keys.
 */
export class TupleMap<in out K extends [unknown, ...unknown[]], in out V> {
    /**
     * The indexer of keys.
     */
    private readonly indexer = new Indexer<K>();

    /**
     * A map from indices to values.
     */
    private readonly _values = new Map<Index, V>();

    /**
     * The size of the map.
     */
    public get size(): number {
        return this.indexer.size;
    }

    /**
     * Empties the map.
     */
    public clear(): void {
        this.indexer.clear();
        this._values.clear();
    }

    /**
     * Deletes the entry associated with {@link key} from the map.
     * @param key A key.
     * @returns `true` if key existed, `false` if it did not.
     */
    public delete(key: K): boolean {
        const index = this.indexer.delete(key);
        if (index === undefined) {
            return false;
        }
        this._values.delete(index);
        return true;
    }

    /**
     * Iterates over the entries of the map.
     * @param callbackfn A callback to be called for each entry.
     * @param thisArg The value to use as `this` inside the callback.
     */
    public forEach(
        callbackfn: (value: V, key: K, map: TupleMap<K, V>) => void,
        thisArg?: unknown,
    ): void {
        if (thisArg !== undefined) {
            callbackfn = callbackfn.bind(thisArg);
        }
        for (const [key, value] of this.entries()) {
            callbackfn(value, key, this);
        }
    }

    /**
     * Retrieves the value associated with {@link key}.
     * @param key The key whose value to retrieve.
     * @returns The value for {@link key} or `undefined`.
     */
    public get(key: K): V | undefined {
        const index = this.indexer.find(key);
        if (index === undefined) {
            return undefined;
        }
        return this._values.get(index);
    }

    /**
     * Checks the existence of an entry for {@link key}.
     * @param key The key to check.
     * @returns `true` if an entry exists, `false` otherwise.
     */
    public has(key: K): boolean {
        return this.indexer.has(key);
    }

    /**
     * Creates a new entry on the map with {@link key} and {@link value}.
     * @param key A key.
     * @param value A value.
     * @returns This.
     */
    public set(key: K, value: V): this {
        const index = this.indexer.add(key);
        this._values.set(index, value);
        return this;
    }

    /**
     * Creates an iterable iterator over the entries of the map.
     * @returns An iterable iterator over the entries of the map.
     */
    public *entries(): IterableIterator<[K, V]> {
        for (const [index, key] of this.indexer) {
            const value = this._values.get(index)!;
            yield [key, value];
        }
    }

    /**
     * Creates an iterable iterator over the keys of the map.
     * @returns An iterable iterator over the keys of the map.
     */
    public keys(): IterableIterator<K> {
        return this.indexer.values();
    }

    /**
     * Creates an iterable iterator over the values of the map.
     * @returns An iterable iterator over the values of the map.
     */
    public values(): IterableIterator<V> {
        return this._values.values();
    }

    /**
     * Creates an iterable iterator over the entries of the map.
     * @returns An iterable iterator over the entries of the map.
     */
    public [Symbol.iterator](): IterableIterator<[K, V]> {
        return this.entries();
    }
}

/**
 * Transforms from RecursiveMap<[K1, K2, ..., Kn], V> into Map<K1, Map<K2, ... Map<Kn, V> ...>>.
 */
type RecursiveMap<K extends unknown[], V> = K extends [infer K1, ...infer KS]
    ? Map<K1, RecursiveMap<KS, V>>
    : V;

/**
 * A class that generates an index for a tuple.
 */
class Indexer<T extends [unknown, ...unknown[]]> {
    /**
     * The next index to use.
     */
    private nextIndex: Index = 1;

    /**
     * A map from indices to values.
     */
    public _values: Map<Index, T> = new Map<Index, T>();

    /**
     * A map from values to indices.
     */
    public _indices: RecursiveMap<T, Index> = new Map() as RecursiveMap<
        T,
        Index
    >;

    /**
     * The amount of indices in the indexer.
     */
    public get size(): number {
        return this._values.size;
    }

    /**
     * Adds {@link value} to the indexer and returns its index. If the
     * {@link value} already existed in the indexer, returns the already
     * existing index.
     * @param value The value to add.
     * @returns The index of the value added.
     */
    public add(value: T): Index {
        let parentMap: Map<unknown, unknown>;
        let map: Map<unknown, unknown> | undefined = this._indices;
        for (let i = 0; i < value.length - 1; i++) {
            const valuePart = value[i];
            parentMap = map;
            map = map.get(valuePart) as Map<unknown, unknown> | undefined;
            if (map === undefined) {
                map = new Map();
                parentMap.set(valuePart, map);
            }
        }
        const lastPart = value[value.length - 1];
        if (map.has(lastPart)) {
            return map.get(lastPart) as number;
        }
        const index = this.generateIndex();
        map.set(lastPart, index);
        this._values.set(index, value);
        return index;
    }

    /**
     * Empties the index.
     */
    public clear(): void {
        this._values.clear();
        this._indices.clear();
    }

    /**
     * Deletes a {@link valude} from the indexer.
     * @param value The value to delete.
     * @returns The index of the value deleted or undefined if it did not exist.
     */
    public delete(value: T): Index | undefined {
        const traversedMaps: Map<unknown, unknown>[] = [this._indices];
        let map: Map<unknown, unknown> | undefined = this._indices;
        for (let i = 0; i < value.length - 1; i++) {
            const valuePart = value[i];
            map = map.get(valuePart) as Map<unknown, unknown> | undefined;
            if (map === undefined) {
                return undefined;
            }
            traversedMaps.push(map);
        }
        const lastValuePart = value[value.length - 1];
        const index = map.get(lastValuePart) as Index | undefined;
        if (index === undefined) {
            return undefined;
        }
        map.delete(lastValuePart);
        this._values.delete(index);
        for (let i = value.length - 2; i >= 0; i--) {
            const map = traversedMaps[i] as Map<unknown, Map<unknown, unknown>>;
            const valuePart = value[i];
            if (map.get(valuePart)!.size === 0) {
                map.delete(valuePart);
            }
        }
        return index;
    }

    /**
     * Iterates over the entries in the indexer.
     * @param callbackfn A callback to be called for each entry.
     * @param thisArg The `this` value to use in the callback.
     */
    public forEach(
        callbackfn: (value: T, index: Index, indexer: Indexer<T>) => void,
        thisArg?: unknown,
    ): void {
        if (thisArg !== undefined) {
            callbackfn = callbackfn.bind(thisArg);
        }
        for (const [index, value] of this.entries()) {
            callbackfn(value, index, this);
        }
    }

    /**
     * Checks the existence of {@link value} in the indexer.
     * @param value A value.
     * @returns `true` if it exists in the indexer, `false` otherwise.
     */
    public has(value: T): boolean {
        return this.find(value) !== undefined;
    }

    /**
     * Gets the value for {@link index}.
     * @param index An index.
     * @returns The value for {@link index}.
     */
    public get(index: Index): T | undefined {
        return this._values.get(index);
    }

    /**
     * Finds the index for {@link value}.
     * @param value A value.
     * @returns The index for {@link value} or `undefined`.
     */
    public find(value: T): Index | undefined {
        let map: Map<unknown, unknown> | undefined = this._indices;
        for (let i = 0; i < value.length - 1; i++) {
            const valuePart = value[i];
            map = map.get(valuePart) as Map<unknown, unknown> | undefined;
            if (map === undefined) {
                return undefined;
            }
        }
        const lastValuePart = value[value.length - 1];
        return map.get(lastValuePart) as Index | undefined;
    }

    /**
     * Creates an iterable iterator of entries in the indexer.
     * @returns An iterable iterator of entries in the indexer.
     */
    public entries(): IterableIterator<[Index, T]> {
        return this._values.entries();
    }

    /**
     * Creates an iterable iterator of indices in the indexer.
     * @returns An iterable iterator of indices in the indexer.
     */
    public indices(): IterableIterator<Index> {
        return this._indices.values();
    }

    /**
     * Creates an iterable iterator of values in the indexer.
     * @returns An iterable iterator of values in the indexer.
     */
    public values(): IterableIterator<T> {
        return this._values.values();
    }

    /**
     * Creates an iterable iterator of values in the indexer.
     * @returns An iterable iterator of entries in the indexer.
     */
    public [Symbol.iterator](): IterableIterator<[Index, T]> {
        return this.entries();
    }

    /**
     * Generates an index.
     * @returns An index.
     */
    private generateIndex(): Index {
        const index = this.nextIndex;
        this.nextIndex++;
        return index;
    }
}

/**
 * An index.
 */
type Index = number;
