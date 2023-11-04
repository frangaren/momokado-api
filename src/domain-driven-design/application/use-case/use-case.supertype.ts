import { UseCaseRequest } from '@momokado/domain-driven-design/application/use-case/use-case-request.dto';
import { UseCaseResponse } from '@momokado/domain-driven-design/application/use-case/use-case-response.dto';
import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import {
    DEFAULT_UNIT_OF_WORK_OPTIONS,
    UnitOfWork,
    UnitOfWorkOptions,
} from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Inject, Injectable } from '@nestjs/common';

/**
 * An use case.
 */
@Injectable()
export abstract class UseCase<
    I extends UseCaseRequest | void = any,
    O extends UseCaseResponse = any,
> {
    /**
     * Unit of work options for this use case.
     */
    protected readonly UNIT_OF_WORK_OPTIONS: UnitOfWorkOptions =
        DEFAULT_UNIT_OF_WORK_OPTIONS;

    /**
     * The factory of units of work.
     */
    @Inject()
    protected readonly unitOfWorkFactory!: UnitOfWorkFactory;

    /**
     * Executes the use case.
     * @param request The execution request.
     * @param unitOfWork The unit of work for the execution request.
     * @returns A promise of the result.
     */
    public async execute(request: I, unitOfWork?: UnitOfWork): Promise<O> {
        if (unitOfWork === undefined) {
            unitOfWork = await this.unitOfWorkFactory.create(
                this.UNIT_OF_WORK_OPTIONS,
            );
            try {
                const result = await this._execute(request, unitOfWork);
                await unitOfWork.commit();
                return result;
            } catch (error) {
                await unitOfWork.rollback();
                throw error;
            }
        } else {
            const result = await this._execute(request, unitOfWork);
            return result;
        }
    }

    /**
     * Actually executes the use case.
     * @param request The execution request.
     * @param unitOfWork The unit of work for the execution request.
     * @returns A promise of the result.
     */
    protected abstract _execute(request: I, unitOfWork: UnitOfWork): Promise<O>;
}
