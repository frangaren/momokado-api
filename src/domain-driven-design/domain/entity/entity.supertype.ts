import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';

/**
 * An entity.
 */
export abstract class Entity<I extends Id = Id> {
    /**
     * The id of the entity.
     */
    public readonly id: I;

    /**
     * Constructor for {@link Entity}.
     * @param id The id of the entity.
     */
    public constructor(id: I) {
        this.id = id;
    }
}
