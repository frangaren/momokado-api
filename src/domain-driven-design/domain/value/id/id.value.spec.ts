import {
    Id,
    InvalidIdError,
} from '@momokado/domain-driven-design/domain/value/id/id.value';

describe('Id', () => {
    class MockId extends Id {}

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('Id.generate()', () => {
        it('should generate an instance of the child class', () => {
            const id = MockId.generate();

            expect(id).toBeInstanceOf(MockId);
        });
    });

    describe('Id.from(value)', () => {
        it('should throw an `InvalidIdError` if the value is not a valid id', () => {
            const value = 'not an id';

            expect(() => MockId.from(value)).toThrow(InvalidIdError);
        });

        it('should create an instance with `this.value` equal to `value`', () => {
            const value = '8927f30c-b256-40e0-832a-b925631ef60f';
            const id = MockId.from(value);

            expect(id.value).toBe(value);
        });
    });
});

describe('InvalidIdError', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('constructor()', () => {
        it("should create an error with message 'expected an id'", () => {
            const value = 'value';
            const error = new InvalidIdError(value);
            expect(error.message).toBe("expected an id, got 'value'");
        });
    });
});
