import { UseCase } from '@momokado/domain-driven-design/application/use-case';
import { UseCaseRequest } from '@momokado/domain-driven-design/application/use-case-request.dto';
import { UseCaseResponse } from '@momokado/domain-driven-design/application/use-case-response.dto';

/**
 * An use case.
 */
export abstract class AbstractUseCase<
    I extends UseCaseRequest | void = any,
    O extends UseCaseResponse = any,
> implements UseCase<I, O>
{
    /**
     * Executes the use case.
     * @param request The execution request.
     * @returns The response of the execution.
     */
    public abstract execute(request: I): Promise<O>;
}
