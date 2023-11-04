import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';
import { AggregateRootNotFoundError } from '@momokado/persistence/repository/repository';

describe('AggregateRootNotFoundError', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('constructor()', () => {
        it("should create a `NotFoundError` with message `could not find '${aggregateTypeRoot.name}' with id '${id.value}'`", () => {
            const id = MockId.from('faa37915-f497-4346-a9ca-930e838bc4b6');
            const message =
                "could not find 'MockAggregateRoot' with id 'faa37915-f497-4346-a9ca-930e838bc4b6'";

            const error = new AggregateRootNotFoundError(MockAggregateRoot, id);

            expect(error.message).toBe(message);
        });
    });
});

class MockId extends Id {}

class MockAggregateRoot extends AggregateRoot<MockId> {}
