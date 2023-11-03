import {
    AggregateRoot,
    deleted,
} from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';

describe('AggregateRoot', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('this[deleted]', () => {
        it('should be false by default', () => {
            const id = MockId.generate();
            const aggregate = new MockAggregateRoot(id);

            expect(aggregate[deleted]).toBeFalsy();
        });
    });

    describe('this.delete()', () => {
        it('should change `this[deleted]` to true', () => {
            const id = MockId.generate();
            const aggregate = new MockAggregateRoot(id);

            aggregate.delete();

            expect(aggregate[deleted]).toBeTruthy();
        });
    });
});

class MockId extends Id {}

class MockAggregateRoot extends AggregateRoot<MockId> {
    public override delete(): void {
        super.delete();
    }
}
