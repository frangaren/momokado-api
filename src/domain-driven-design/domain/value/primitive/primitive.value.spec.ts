import { GuardError } from '@momokado/domain-driven-design/domain/value/guard-error.domain-error';
import { Primitive } from '@momokado/domain-driven-design/domain/value/primitive/primitive.value';

describe('Primitive', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('constructor(value)', () => {
        it('should create an object with `this.value` equal to `value`', () => {
            class MockPrimitive extends Primitive<symbol> {}

            const value = Symbol('value');
            const mockPrimitive = new MockPrimitive(value);

            expect(mockPrimitive.value).toBe(value);
        });

        it('should create an object with `this.value` equal to `value`', () => {
            class MockPrimitive extends Primitive<object> {}

            const value = {};
            const mockPrimitive = new MockPrimitive(value);

            expect(Object.isFrozen(mockPrimitive.value)).toBeTruthy();
        });
    });

    describe('Primitive.from(value)', () => {
        const VALUE = Symbol('value');
        const GUARD_ERROR = new GuardError('guard error');

        class MockPrimitive extends Primitive<symbol> {}

        let validateMock: jest.MockedFn<(value: symbol) => boolean>;
        let createGuardErrorMock: jest.MockedFn<(value: symbol) => GuardError>;

        beforeEach(() => {
            validateMock = jest
                .spyOn(MockPrimitive as any, 'validate')
                .mockReturnValue(true) as typeof validateMock;
            createGuardErrorMock = jest
                .spyOn(MockPrimitive as any, 'createGuardError')
                .mockReturnValue(GUARD_ERROR) as typeof createGuardErrorMock;
        });

        afterEach(() => {
            jest.restoreAllMocks();
        });

        it('should call `Primitive.validate(value)`', () => {
            MockPrimitive.from(VALUE);

            expect(validateMock).toBeCalledWith(VALUE);
        });

        it('should call `Primitive.createGuardError(value)` if the validation fails', () => {
            validateMock.mockReturnValue(false);

            expect(() => MockPrimitive.from(VALUE)).toThrow();

            expect(createGuardErrorMock).toBeCalledWith(VALUE);
        });

        it('should throw the return of `Primitive.createGuardError(value)` if the validation fails', () => {
            validateMock.mockReturnValue(false);

            expect(() => MockPrimitive.from(VALUE)).toThrow(GUARD_ERROR);
        });

        it('should throw a GuardError from `Primitive.createGuardError(value)` by default', () => {
            validateMock.mockReturnValue(false);
            createGuardErrorMock.mockRestore();

            expect(() => MockPrimitive.from(VALUE)).toThrow(
                'expected a valid value, got something else',
            );
        });

        it('should return a `Primitive` with `value` as `this.value` if validation succeeds', () => {
            const primitive = MockPrimitive.from(VALUE);

            expect(primitive.value).toBe(VALUE);
        });

        it('should create an instance of the child class', () => {
            const primitive = MockPrimitive.from(VALUE);

            expect(primitive).toBeInstanceOf(MockPrimitive);
        });
    });
});
