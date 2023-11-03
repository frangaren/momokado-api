import { MockUnitOfWorkFactory } from '@momokado/persistence/unit-of-work/__mocks__/mock.unit-of-work.factory';
import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import { Module } from '@nestjs/common';

/**
 * The unit of work module.
 */
@Module({
    providers: [
        { provide: UnitOfWorkFactory, useClass: MockUnitOfWorkFactory },
    ],
    exports: [UnitOfWorkFactory],
})
export class UnitOfWorkModule {}
