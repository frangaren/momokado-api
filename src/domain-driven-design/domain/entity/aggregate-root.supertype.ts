import { Entity } from '@momokado/domain-driven-design/domain/entity/entity.supertype';
import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';

/**
 * The property key for the deleted attribute of the aggregate root.
 */
export const deleted = Symbol('deleted');

/**
 * Symbol for the `_deleted` attribute of {@link AggregateRoot}.
 */
const _deleted = Symbol('_deleted');

/**
 * An aggregate root.
 */
export abstract class AggregateRoot<I extends Id = Id> extends Entity<I> {
    /**
     * Is the entity deleted?
     */
    private [_deleted] = false;

    /**
     * Is the entity deleted?
     */
    public get [deleted](): boolean {
        return this[_deleted];
    }

    /**
     * Deletes the entity.
     */
    protected delete(): void {
        this[_deleted] = true;
    }
}
