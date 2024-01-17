/**
 * A diff.
 */
export interface Diff<T> {
    /**
     * The elements added.
     */
    added: T[];

    /**
     * The elements that are kept as they were.
     */
    kept: T[];

    /**
     * The elements that have changed.
     */
    changed: T[];

    /**
     * The elements that were removed.
     */
    removed: T[];
}

/**
 * Generates a diff between two array sets.
 * @param oldArray The old array set.
 * @param newArray The new array set.
 * @param getId A way to get the identity of an element.
 * @param areEqual A way to compare an element for changes.
 * @returns
 */
export function diffArraySet<T, U>(
    oldArray: T[],
    newArray: T[],
    getId: (x: T) => U = x => x as unknown as U,
    areEqual: (x: T, y: T) => boolean = (x, y) => getId(x) === getId(y),
): ArraySetDiff<T> {
    const diff: ArraySetDiff<T> = {
        added: [],
        kept: [],
        changed: [],
        removed: [],
    };
    const oldMap = new Map<U, T>();
    for (const element of oldArray) {
        oldMap.set(getId(element), element);
    }
    for (const newElement of newArray) {
        const oldElement = oldMap.get(getId(newElement));
        if (!oldElement) {
            diff.added.push(newElement);
            continue;
        }

        if (areEqual(oldElement, newElement)) {
            diff.kept.push(newElement);
        } else {
            diff.changed.push(newElement);
        }

        oldMap.delete(getId(newElement));
    }
    diff.removed = Array.from(oldMap.values());
    return diff;
}

/**
 * The diff between two array sets.
 */
export interface ArraySetDiff<T> extends Diff<T> {}

/**
 * Handles a diff.
 * @param diff A diff.
 * @param callbacks The callbacks to handle the diff.
 */
export async function handleDiff<T>(diff: Diff<T>, callbacks: HandleDiffCallbacks<T>): Promise<void> {
    await Promise.all([
        ...(callbacks.onAdded ? diff.added.map(callbacks.onAdded) : []),
        ...(callbacks.onChanged ? diff.changed.map(callbacks.onChanged) : []),
        ...(callbacks.onKept ? diff.kept.map(callbacks.onKept) : []),
        ...(callbacks.onRemoved ? diff.removed.map(callbacks.onRemoved) : []),
    ]);
}

/**
 * The callbacks for the handleDiff function
 */
export interface HandleDiffCallbacks<T> {
    /**
     * Handles the elements added.
     */
    onAdded?: (element: T) => void | Promise<void>;

    /**
     * Handles the elements that are kept as they were.
     */
    onKept?: (element: T) => void | Promise<void>;

    /**
     * Handles the elements that have changed.
     */
    onChanged?: (element: T) => void | Promise<void>;

    /**
     * Handles the elements that were removed.
     */
    onRemoved?: (element: T) => void | Promise<void>;
}
