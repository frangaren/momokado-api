import { HierarchicalMap } from '@momokado/util/collections/map/hierarchical-map';

describe('HierarchicalMap', () => {
    describe('this.add(clazz, value)', () => {
        it('should not throw', () => {
            const map = new HierarchicalMap();

            const clazz = A;
            const value = jest.fn();

            expect(() => {
                map.add(clazz, value);
            }).not.toThrow();
        });
    });

    describe('this.get(clazz)', () => {
        it('should retrieve the values of clazz', () => {
            const map = new HierarchicalMap();

            const clazz = A;
            const value = jest.fn();

            map.add(clazz, value);

            const values = map.get(clazz);

            const expected = [value];
            expect(values).toStrictEqual(expect.arrayContaining(expected));
        });

        it('should retrieve the values of parent classes too', () => {
            const map = new HierarchicalMap();

            const valueA = jest.fn();
            const valueB = jest.fn();

            map.add(A, valueA).add(B, valueB);

            const values = map.get(B);

            const expected = [valueA, valueB];
            expect(values).toStrictEqual(expect.arrayContaining(expected));
        });

        it('should not retrieve the values of sibbling classes', () => {
            const map = new HierarchicalMap();

            const valueB = jest.fn();
            const valueC = jest.fn();

            map.add(B, valueB).add(C, valueC);

            const values = map.get(B);

            const notExpected = [valueC];
            expect(values).toStrictEqual(
                expect.not.arrayContaining(notExpected),
            );
        });

        it('should not retrieve duplicate values', () => {
            const map = new HierarchicalMap();

            const value = jest.fn();

            map.add(A, value).add(B, value);

            const values = map.get(B);

            const expected = [value];
            expect(values).toStrictEqual(expected);
        });
    });

    describe('this.clear()', () => {
        it('should empty the map', () => {
            const map = new HierarchicalMap();

            const clazz = A;
            const value = jest.fn();

            map.add(clazz, value);
            map.clear();

            const values = map.get(clazz);

            expect(values).toStrictEqual([]);
        });
    });

    describe('this.delete(clazz, value)', () => {
        it('should delete the association between clazz and value', () => {
            const map = new HierarchicalMap();

            const clazz = A;
            const value = jest.fn();

            map.add(clazz, value);

            map.delete(clazz, value);

            const values = map.get(clazz);

            expect(values).toStrictEqual([]);
        });

        it('should not delete other values for clazz', () => {
            const map = new HierarchicalMap();

            const clazz = A;
            const value1 = jest.fn();
            const value2 = jest.fn();

            map.add(clazz, value1);
            map.add(clazz, value2);

            map.delete(clazz, value1);

            const values = map.get(clazz);

            expect(values).toStrictEqual(expect.arrayContaining([value2]));
        });

        it('should not delete value for clazzes', () => {
            const map = new HierarchicalMap();

            const clazz1 = B;
            const clazz2 = C;
            const value = jest.fn();

            map.add(clazz1, value);
            map.add(clazz2, value);

            map.delete(clazz1, value);

            const values = map.get(clazz2);

            expect(values).toStrictEqual(expect.arrayContaining([value]));
        });

        it('should do nothing if there are no elements for that key', () => {
            const map = new HierarchicalMap();

            const clazz = A;
            const value = jest.fn();

            expect(map.get(clazz)).toStrictEqual([]);

            map.delete(clazz, value);

            expect(map.get(clazz)).toStrictEqual([]);
        });
    });
});

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
class A {}
class B extends A {}
class C extends A {}
