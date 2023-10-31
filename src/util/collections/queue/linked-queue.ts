import { EmptyQueueError, Queue } from '@momokado/util/collections/queue/queue';

export class LinkedQueue<in out T = any> implements Queue<T> {
    /**
     * Last node pushed to the queue.
     */
    private last: LinkedQueueNode<T> | null = null;

    /**
     * First node pushed to the queue.
     */
    private first: LinkedQueueNode<T> | null = null;

    /**
     * Length of the queue.
     */
    private _length = 0;

    public get length(): number {
        return this._length;
    }

    public get isEmpty(): boolean {
        return !this.first;
    }

    /**
     * Constructor for {@link LinkedQueue}.
     * @param values Initial values of the queue.
     */
    public constructor(values: Iterable<T> = []) {
        this.push(...values);
    }

    public push(...values: T[]): Queue<T> {
        if (values.length === 0) return this;

        let node = new LinkedQueueNode(values[0]!);
        if (this.last) {
            this.last.next = node;
        } else {
            this.first = node;
        }
        this.last = node;

        for (let i = 1; i < values.length; i++) {
            node = new LinkedQueueNode(values[i]!);
            this.last.next = node;
            this.last = node;
        }

        this._length += values.length;

        return this;
    }

    public unshift(): T {
        if (!this.first) throw new EmptyQueueError();

        const value = this.first.value;

        if (this.last === this.first) {
            this.last = null;
        }
        this.first = this.first.next;

        this._length--;

        return value;
    }

    public peek(): T {
        if (!this.first) throw new EmptyQueueError();

        return this.first.value;
    }

    public clear(): Queue<T> {
        this.first = null;
        this.last = null;
        this._length = 0;
        return this;
    }

    public sink(other: Queue<T>): Queue<T> {
        if (other instanceof LinkedQueue) {
            if (this.last) {
                this.last.next = other.first;
            } else {
                this.first = other.first;
            }
            this.last = other.last;

            this._length += other.length;

            other.clear();
        } else {
            this.push(...other.exhaust());
        }
        return this;
    }

    public *[Symbol.iterator](): IterableIterator<T> {
        let cursor = this.first;
        while (cursor) {
            yield cursor.value;
            cursor = cursor.next;
        }
    }

    public *exhaust(): IterableIterator<T> {
        while (!this.isEmpty) {
            yield this.unshift();
        }
    }
}

/**
 * A node of a {@link LinkedQueue}.
 */
class LinkedQueueNode<out T> {
    /**
     * The value of the node.
     */
    public readonly value: T;

    /**
     * Next node on the queue or null.
     */
    public next: LinkedQueueNode<T> | null;

    /**
     * Constructor for {@link LinkedQueueNode}.
     * @param value The value of the node.
     * @param next Next node on the queue or null.
     */
    public constructor(value: T, next: LinkedQueueNode<T> | null = null) {
        this.value = value;
        this.next = next;
    }
}
