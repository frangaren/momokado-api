import { UseCase } from '@momokado/domain-driven-design/application/use-case/use-case.supertype';
import { MockUnitOfWork } from '@momokado/persistence/unit-of-work/__mocks__/mock.unit-of-work';
import { MockUnitOfWorkFactory } from '@momokado/persistence/unit-of-work/__mocks__/mock.unit-of-work.factory';
import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import {
    DEFAULT_UNIT_OF_WORK_OPTIONS,
    UnitOfWork,
    UnitOfWorkOptions,
} from '@momokado/persistence/unit-of-work/unit-of-work.supertype';

describe('UseCase', () => {
    let mockUnitOfWork: MockUnitOfWork;

    let mockUnitOfWorkFactory: MockUnitOfWorkFactory;

    let mockUseCase: MockUseCase;

    const REQUEST = Symbol('request');

    const RESPONSE = Symbol('response');

    const UNIT_OF_WORK = Symbol('unit of work') as unknown as UnitOfWork;

    beforeEach(() => {
        mockUnitOfWork = new MockUnitOfWork(
            new Map(),
            DEFAULT_UNIT_OF_WORK_OPTIONS,
        );

        mockUnitOfWorkFactory = new MockUnitOfWorkFactory();
        mockUnitOfWorkFactory._create.mockResolvedValue(mockUnitOfWork);

        mockUseCase = new MockUseCase();
        mockUseCase._execute.mockResolvedValue(RESPONSE);
        mockUseCase.unitOfWorkFactory = mockUnitOfWorkFactory;
    });

    afterEach(() => {
        mockUnitOfWorkFactory._create.mockReset();

        jest.restoreAllMocks();
    });

    describe('this.execute(request, unitOfWork)', () => {
        describe('if `unitOfWork` is provided', () => {
            it('should call `this._execute` with the request and the unitOfWork', async () => {
                await mockUseCase.execute(REQUEST, UNIT_OF_WORK);

                expect(mockUseCase._execute).toBeCalledWith(
                    REQUEST,
                    UNIT_OF_WORK,
                );
            });

            it('should return the value returned by `this._execute`', async () => {
                const result = await mockUseCase.execute(REQUEST, UNIT_OF_WORK);

                expect(result).toBe(RESPONSE);
            });
        });

        describe('if `unitOfWork` is not provided', () => {
            it('should call `create` on the unit of work factory', async () => {
                await mockUseCase.execute(REQUEST);

                // eslint-disable-next-line @typescript-eslint/unbound-method
                expect(mockUnitOfWorkFactory.create).toBeCalledWith(
                    mockUseCase.UNIT_OF_WORK_OPTIONS,
                );
            });

            it('should call `this._execute` with the request and the unitOfWork', async () => {
                await mockUseCase.execute(REQUEST);

                expect(mockUseCase._execute).toBeCalledWith(
                    REQUEST,
                    mockUnitOfWork,
                );
            });

            it('should call the commit method in the unit of work if the call to `this._execute` succeeds', async () => {
                await mockUseCase.execute(REQUEST);

                expect(mockUnitOfWork.commit).toBeCalledWith();
            });

            it('should return the value returned by `this._execute`', async () => {
                const result = await mockUseCase.execute(REQUEST);

                expect(result).toBe(RESPONSE);
            });

            it('should call the rollback method in the unit of work if the call to `this._execute` fails', async () => {
                const error = new Error('mock error');
                mockUseCase._execute.mockRejectedValue(error);

                const result = mockUseCase.execute(REQUEST);

                await expect(result).rejects.toThrow();

                expect(mockUnitOfWork.rollback).toBeCalledWith();
            });

            it('should throw the error thrown by `this._execute`', async () => {
                const error = new Error('mock error');
                mockUseCase._execute.mockRejectedValue(error);

                const result = mockUseCase.execute(REQUEST);

                await expect(result).rejects.toThrow(error);
            });
        });
    });
});

export class MockUseCase extends UseCase<symbol, symbol> {
    public declare UNIT_OF_WORK_OPTIONS: UnitOfWorkOptions;
    public declare unitOfWorkFactory: UnitOfWorkFactory;
    public override _execute = jest.fn();
}
