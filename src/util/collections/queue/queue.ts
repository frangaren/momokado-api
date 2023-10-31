/**
 * A queue (a last in, last out data structure).
 */
export interface Queue<in out T> extends ReadonlyQueue<T> {
    /**
     * Adds {@link values} to the queue.
     * @param values Values to add to the queue.
     */
    push(...values: T[]): Queue<T>;

    /**
     * Retrieves the first value of the queue and removes it.
     * @returns The first value of the queue.
     * @throws EmptyQueueError if the queue is empty.
     */
    unshift(): T;

    /**
     * Empties the queue.
     */
    clear(): Queue<T>;

    /**
     * Moves all values from {@link other} to this.
     * @param other A queue.
     */
    sink(other: Queue<T>): Queue<T>;

    /**
     * Dequeues values from the queue until it is empty.
     * It is safe to push values to the queue meanwhile.
     * It is not safe to unshift values from the queue meanwhile.
     * @returns An iterable of values in the queue.
     */
    exhaust(): Iterable<T>;
}

/**
 * A {@link Queue} that cannot be modified.
 */
export interface ReadonlyQueue<out T> extends Iterable<T> {
    /**
     * Length of the queue.
     */
    readonly length: number;

    /**
     * Is it empty?
     */
    readonly isEmpty: boolean;

    /**
     * Retrieves the first value of the queue without removing
     * it.
     * @returns The first value of the queue.
     * @throws EmptyQueueError if the queue is empty.
     */
    peek(): T;
}

/**
 * Error thrown wheen dequeueing or peeking in an empty {@link Queue} or {@link ReadonlyQueue}.
 */
export class EmptyQueueError extends Error {
    /**
     * Constructor for {@link EmptyQueueError}.
     */
    public constructor() {
        super('cannot dequeue or peek an empty queue');
    }
}
