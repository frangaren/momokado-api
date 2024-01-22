import { HttpException, HttpStatus } from '@nestjs/common';
import { Transaction } from 'sequelize';

/**
 * A repository.
 */
export interface IRepository<M> {
    /**
     * Retrieves an entity by id.
     * @param id The id of the entity.
     * @param options Options for the repository method.
     * @returns The entity with id equal to {@link id}.
     * @throws An `EntityNotFound` exception if no entity is found with the provided id.
     */
    get(id: number, options?: IRepositoryOptions): Promise<M>;

    /**
     * Saves an entity.
     * @param entity The entity to save.
     * @param options Options for the repository method.
     * @returns The id of the entity saved.
     */
    save(entity: M, options?: IRepositoryOptions): Promise<number>;
}

/**
 * The options of methods of repositories.
 */
export interface IRepositoryOptions {
    /**
     * The transaction where to run the operation or 'request' to use a request-scoped transaction.
     */
    transaction?: Transaction | 'request';
}

/**
 * The default values of repository options.
 */
export const DEFAULT_REPOSITORY_OPTIONS: IRepositoryOptions = {
    transaction: 'request',
};

/**
 * Fills the blank options with their default values in a partial repository options object.
 * @param options A partial repository options object.
 * @returns The {@link options} with the missing values filled with defaults.
 */
export function getRepositoryOptionsOrDefault(options?: Partial<IRepositoryOptions>): IRepositoryOptions {
    return {
        ...DEFAULT_REPOSITORY_OPTIONS,
        ...options,
    };
}

/**
 * An error thrown when an entity is not found.
 */
export class EntityNotFoundError extends HttpException {
    /**
     * Constructor for {@link EntityNotFoundError}.
     * @param entityName The name of the entity.
     * @param id The id of the entity.
     */
    public constructor(entityName: string, id: number) {
        super(`cannot find ${entityName} with id '${id}'`, HttpStatus.NOT_FOUND);
    }
}
