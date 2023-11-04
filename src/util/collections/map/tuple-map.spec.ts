import { TupleMap } from '@momokado/util/collections/map/tuple-map';

describe('TupleMap', () => {
    describe('this.set(key, value)', () => {
        it('should add `key` with value `value` if `key` does not exist', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 2], 'value 1');
            map.set([2, 1], 'value 2');
            map.set([3, 3], 'value 3');

            expect(map.get([1, 2])).toBe('value 1');
            expect(map.get([2, 1])).toBe('value 2');
            expect(map.get([3, 3])).toBe('value 3');
        });

        it('should update the value of `key` if `key` does exist', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 2], 'value 1');
            map.set([2, 1], 'value 2');
            map.set([3, 3], 'value 3');
            map.set([2, 1], 'new value 2');

            expect(map.get([1, 2])).toBe('value 1');
            expect(map.get([2, 1])).toBe('new value 2');
            expect(map.get([3, 3])).toBe('value 3');
        });
    });

    describe('this.get(key)', () => {
        it('should return the value for `key`', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 1], 'value 1');
            map.set([1, 2], 'value 2');
            map.set([2, 1], 'value 3');

            expect(map.get([1, 1])).toBe('value 1');
            expect(map.get([1, 2])).toBe('value 2');
            expect(map.get([2, 1])).toBe('value 3');
        });

        it('should return `undefined` if `key` is not in the map', () => {
            const map = new TupleMap<[number, number], string>();

            expect(map.get([1, 1])).not.toBeDefined();
        });
    });

    describe('this.forEach(callbackfn, thisArg)', () => {
        it('should call `callbackfn` once for each value', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 1], 'value 1');
            map.set([1, 2], 'value 2');
            map.set([2, 1], 'value 3');

            const callback = jest.fn();
            map.forEach(callback);

            expect(callback).toBeCalledTimes(3);
            expect(callback).toBeCalledWith('value 1', [1, 1], map);
            expect(callback).toBeCalledWith('value 2', [1, 2], map);
            expect(callback).toBeCalledWith('value 3', [2, 1], map);
        });

        it('should call `callbackfn` using thisArg as this', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 1], 'value 1');
            map.set([1, 2], 'value 2');
            map.set([2, 1], 'value 3');

            const thisArg = Symbol('this arg');
            map.forEach(function (this: typeof thisArg) {
                expect(this).toBe(thisArg);
            }, thisArg);
        });
    });

    describe('this.has(key)', () => {
        it('should return the `true` if `key` is in the map', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 1], 'value 1');
            map.set([1, 2], 'value 2');
            map.set([2, 1], 'value 3');

            expect(map.has([1, 1])).toBeTruthy();
            expect(map.has([1, 2])).toBeTruthy();
            expect(map.has([2, 1])).toBeTruthy();
        });

        it('should return `false` if `key` is not in the map', () => {
            const map = new TupleMap<[number, number], string>();

            expect(map.has([1, 1])).toBeFalsy();
        });
    });

    describe('this.delete(key)', () => {
        it('should delete the entry of `key`', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 1], 'value 1');
            map.set([1, 2], 'value 2');
            map.set([2, 1], 'value 3');

            map.delete([1, 2]);

            expect(map.get([1, 1])).toBe('value 1');
            expect(map.get([1, 2])).not.toBeDefined();
            expect(map.get([2, 1])).toBe('value 3');
        });

        it('should return `true` if `key` existed', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 1], 'value 1');

            expect(map.delete([1, 1])).toBeTruthy();
        });

        it('should return `false` if `key` did not exist', () => {
            const map = new TupleMap<[number, number], string>();

            expect(map.delete([1, 1])).toBeFalsy();
        });
    });

    describe('this.clear()', () => {
        it('should remove every element added to the map', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 2], 'value 1');
            map.set([2, 1], 'value 2');
            map.set([3, 3], 'value 3');

            map.clear();

            expect(map.get([1, 2])).not.toBeDefined();
            expect(map.get([2, 1])).not.toBeDefined();
            expect(map.get([3, 3])).not.toBeDefined();
        });
    });

    describe('this.entries()', () => {
        it('should return an iterable iterator with all the entries in the map', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 2], 'value 1');
            map.set([2, 1], 'value 2');
            map.set([3, 3], 'value 3');

            const values = Array.from(map.entries());

            expect(values).toStrictEqual([
                [[1, 2], 'value 1'],
                [[2, 1], 'value 2'],
                [[3, 3], 'value 3'],
            ]);
        });
    });

    describe('this.keys()', () => {
        it('should return an iterable iterator with all the keys in the map', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 2], 'value 1');
            map.set([2, 1], 'value 2');
            map.set([3, 3], 'value 3');

            const values = Array.from(map.keys());

            expect(values).toStrictEqual([
                [1, 2],
                [2, 1],
                [3, 3],
            ]);
        });
    });

    describe('this.values()', () => {
        it('should return an iterable iterator with all the keys in the map', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 2], 'value 1');
            map.set([2, 1], 'value 2');
            map.set([3, 3], 'value 3');

            const values = Array.from(map.values());

            expect(values).toStrictEqual(['value 1', 'value 2', 'value 3']);
        });
    });

    describe('this.size', () => {
        it('should be zero at the time of creation', () => {
            const map = new TupleMap();

            expect(map.size).toBe(0);
        });

        it('should increment by one when entries are added', () => {
            const map = new TupleMap<[number, number], string>();

            map.set([1, 2], 'value 1');
            expect(map.size).toBe(1);

            map.set([2, 1], 'value 2');
            expect(map.size).toBe(2);

            map.set([3, 3], 'value 3');
            expect(map.size).toBe(3);
        });

        it('should not increment if the key is already in the map', () => {
            const map = new TupleMap<[number, number], string>();

            map.set([1, 2], 'value 1');
            expect(map.size).toBe(1);

            map.set([1, 2], 'value 2');
            expect(map.size).toBe(1);
        });

        it('should decrement by one when entries are deleted', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 2], 'value 1');
            map.set([2, 1], 'value 2');
            map.set([3, 3], 'value 3');

            map.delete([2, 1]);
            expect(map.size).toBe(2);

            map.delete([1, 2]);
            expect(map.size).toBe(1);

            map.delete([3, 3]);
            expect(map.size).toBe(0);
        });

        it('should not decrement if the deleted key was not in the map', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 2], 'value 1');
            map.set([2, 1], 'value 2');
            map.set([3, 3], 'value 3');

            map.delete([1, 4]);
            expect(map.size).toBe(3);
        });

        it('should reset to zero on clear', () => {
            const map = new TupleMap<[number, number], string>();
            map.set([1, 2], 'value 1');
            map.set([2, 1], 'value 2');
            map.set([3, 3], 'value 3');

            map.clear();
            expect(map.size).toBe(0);
        });
    });
});
