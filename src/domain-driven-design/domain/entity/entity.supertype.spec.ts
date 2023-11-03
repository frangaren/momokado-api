import { Entity } from '@momokado/domain-driven-design/domain/entity/entity.supertype';
import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';

describe('Entity', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('constructor(id)', () => {
        it('should create an instance with `this.id` equal to `id`', () => {
            const id = MockId.generate();

            const entity = new MockEntity(id);

            expect(entity.id).toBe(id);
        });
    });
});

class MockId extends Id {}

class MockEntity extends Entity<MockId> {}
