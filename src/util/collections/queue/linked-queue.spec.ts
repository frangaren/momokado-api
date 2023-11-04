import { LinkedQueue } from '@momokado/util/collections/queue/linked-queue';
import { EmptyQueueError, Queue } from '@momokado/util/collections/queue/queue';
import { mock } from 'jest-mock-extended';

describe('LinkedQueue', () => {
    describe('this.length', () => {
        it('should match the number of elementes in the queue', () => {
            const initial = [1, 2, 3, 4, 5];
            const queue = new LinkedQueue(initial);

            expect(queue.length).toBe(initial.length);
        });
    });

    describe('this.isEmpty', () => {
        it('should be true when a queue has no elements', () => {
            const queue = new LinkedQueue();

            expect(queue.isEmpty).toBeTruthy();
        });

        it('should be false when a queue has elements', () => {
            const initial = [1, 2, 3, 4, 5];
            const queue = new LinkedQueue(initial);

            expect(queue.isEmpty).toBeFalsy();
        });
    });

    describe('this.push(values)', () => {
        it('should add a value to the end of the queue', () => {
            const value1 = 'value1';
            const value2 = 'value2';

            const queue = new LinkedQueue();

            queue.push(value1);

            expect(queue.peek()).toBe(value1);

            queue.push(value2);

            expect(queue.peek()).toBe(value1);
        });

        it('should increment length by one when adding a single value', () => {
            const value1 = 'value1';
            const value2 = 'value2';

            const queue = new LinkedQueue();

            expect(queue.length).toBe(0);

            queue.push(value1);

            expect(queue.length).toBe(1);

            queue.push(value2);

            expect(queue.length).toBe(2);
        });

        it('should add values to the end of the queue', () => {
            const values = ['value1', 'value2', 'value3'];

            const queue = new LinkedQueue();

            queue.push(...values);

            expect(Array.from(queue)).toStrictEqual(values);
        });

        it('should increment length by one when adding a single value', () => {
            const values = ['value1', 'value2', 'value3'];

            const queue = new LinkedQueue();

            queue.push(...values);

            expect(queue.length).toBe(values.length);
        });
    });

    describe('this.unshift()', () => {
        it('should return the first value of the queue', () => {
            const firstValue = 'first value';
            const queue = new LinkedQueue([
                firstValue,
                'other value',
                'some other value',
            ]);

            const unshiftedValue = queue.unshift();

            expect(unshiftedValue).toBe(firstValue);
        });

        it('should empty the queue if this is the last element', () => {
            const value = 'first value';
            const queue = new LinkedQueue([value]);

            queue.unshift();

            expect(queue.isEmpty).toBeTruthy();
        });

        it('should decrement the length of the queue', () => {
            const initial = [1, 2, 3, 4, 5];
            const queue = new LinkedQueue(initial);

            expect(queue.length).toBe(initial.length);

            queue.unshift();

            expect(queue.length).toBe(initial.length - 1);
        });

        it('should throw an `EmptyLinkedQueueError` if the queue is empty', () => {
            const emptyLinkedQueue = new LinkedQueue();

            expect(() => void emptyLinkedQueue.unshift()).toThrow(
                EmptyQueueError,
            );
        });
    });

    describe('this.peek()', () => {
        it('should return the first value of the queue', () => {
            const firstValue = 'first value';
            const queue = new LinkedQueue([
                firstValue,
                'other value',
                'some other value',
            ]);

            const peekedValue = queue.peek();

            expect(peekedValue).toBe(firstValue);
        });

        it('should not decrement the length of the queue', () => {
            const initial = [1, 2, 3, 4, 5];
            const queue = new LinkedQueue(initial);

            expect(queue.length).toBe(initial.length);

            queue.peek();

            expect(queue.length).toBe(initial.length);
        });

        it('should throw an `EmptyLinkedQueueError` if the queue is empty', () => {
            const emptyLinkedQueue = new LinkedQueue();

            expect(() => void emptyLinkedQueue.peek()).toThrow(EmptyQueueError);
        });
    });

    describe('this[Symbol.iterator]', () => {
        it('should return an iterator of the elements of the queue', () => {
            const initial = [1, 2, 3, 4, 5];
            const queue = new LinkedQueue(initial);

            const values = Array.from(queue);

            expect(values).toStrictEqual(initial);
        });
    });

    describe('this.clear()', () => {
        it('should empty the queue', () => {
            const initial = [1, 2, 3, 4, 5];
            const queue = new LinkedQueue(initial);

            queue.clear();

            const values = Array.from(queue);

            expect(values).toStrictEqual([]);
        });

        it('should set the length to zero', () => {
            const initial = [1, 2, 3, 4, 5];
            const queue = new LinkedQueue(initial);

            queue.clear();

            expect(queue.length).toBe(0);
        });
    });

    describe('this.merge(other)', () => {
        describe('when other is a `LinkedQueue` too', () => {
            it('should make `this` equal to `other` if `this` is empty', () => {
                const queue = new LinkedQueue();

                const otherInitial = [1, 2, 3, 4, 5];
                const otherLinkedQueue = new LinkedQueue(otherInitial);

                queue.sink(otherLinkedQueue);

                const values = Array.from(queue);

                expect(values).toStrictEqual(otherInitial);
            });

            it('should push `other` at the end if it is not empty', () => {
                const initial = [-1, -2, -3, -4, -5];
                const queue = new LinkedQueue(initial);

                const otherInitial = [1, 2, 3, 4, 5];
                const otherLinkedQueue = new LinkedQueue(otherInitial);

                queue.sink(otherLinkedQueue);

                const values = Array.from(queue);

                expect(values).toStrictEqual([...initial, ...otherInitial]);
            });

            it('should empty `other`', () => {
                const queue = new LinkedQueue();

                const otherInitial = [1, 2, 3, 4, 5];
                const otherLinkedQueue = new LinkedQueue(otherInitial);

                queue.sink(otherLinkedQueue);

                expect(otherLinkedQueue.length).toBe(0);
            });

            it('should update the length of `this`', () => {
                const initial = [-1, -2, -3, -4, -5];
                const queue = new LinkedQueue(initial);

                const otherInitial = [1, 2, 3, 4, 5];
                const otherLinkedQueue = new LinkedQueue(otherInitial);

                queue.sink(otherLinkedQueue);

                expect(queue.length).toStrictEqual(
                    initial.length + otherInitial.length,
                );
            });
        });

        describe('when other is not a `LinkedQueue`', () => {
            it('should exhaust other and push each element to the queue', () => {
                const queueValues = [1, 2, 3, 4, 5];
                const queue = new LinkedQueue(queueValues);

                const otherValues = [10, 20, 30, 40, 50];
                const other = mock<Queue<number>>();
                other.exhaust.mockImplementation(function* () {
                    for (const value of otherValues) {
                        yield value;
                    }
                });

                queue.sink(other);

                // eslint-disable-next-line @typescript-eslint/unbound-method
                expect(other.exhaust).toBeCalledTimes(1);

                const mergedValues = [...queueValues, ...otherValues];
                expect(Array.from(queue)).toStrictEqual(mergedValues);
                expect(queue.length).toBe(mergedValues.length);
            });
        });
    });

    describe('this.exhaust()', () => {
        it('should return all values in the queue', () => {
            const initial = [1, 2, 3, 4, 5];
            const queue = new LinkedQueue(initial);

            const values = Array.from(queue.exhaust());

            expect(values).toStrictEqual(initial);
        });

        it('should empty the queue', () => {
            const initial = [1, 2, 3, 4, 5];
            const queue = new LinkedQueue(initial);

            Array.from(queue.exhaust());

            expect(queue.length).toBe(0);
        });

        it('should be safe to push while exhausting', () => {
            const initial = [1, 2, 3, 4, 5];
            const queue = new LinkedQueue(initial);

            const values = [];

            for (const value of queue.exhaust()) {
                values.push(value);
                if (value <= 5) {
                    queue.push(value + 5);
                }
            }

            const expected = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
            expect(values).toStrictEqual(expected);
        });
    });
});
