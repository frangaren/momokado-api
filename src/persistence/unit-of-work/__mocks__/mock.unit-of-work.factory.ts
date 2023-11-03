import { MockUnitOfWork } from '@momokado/persistence/unit-of-work/__mocks__/mock.unit-of-work';
import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import {
    DEFAULT_UNIT_OF_WORK_OPTIONS,
    UnitOfWorkOptions,
} from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Injectable } from '@nestjs/common';

/**
 * A factory of Knex.js units of work.
 */
@Injectable()
export class MockUnitOfWorkFactory extends UnitOfWorkFactory {
    public declare readonly factories;

    public override create = jest.fn().mockImplementation(async function (
        this: MockUnitOfWorkFactory,
        options: UnitOfWorkOptions,
    ) {
        const actualOptions = {
            ...DEFAULT_UNIT_OF_WORK_OPTIONS,
            ...options,
        };
        const unitOfWork = await this._create(actualOptions);
        return unitOfWork;
    });

    public override _create: jest.MockedFn<UnitOfWorkFactory['_create']> = jest
        .fn()
        .mockImplementation((options: UnitOfWorkOptions) =>
            Promise.resolve(new MockUnitOfWork(this.factories, options)),
        );
}
