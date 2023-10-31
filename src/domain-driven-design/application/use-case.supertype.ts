import { UseCase } from '@momokado/domain-driven-design/application/use-case';
import { UseCaseRequest } from '@momokado/domain-driven-design/application/use-case-request.dto';
import { UseCaseResponse } from '@momokado/domain-driven-design/application/use-case-response.dto';

/**
 * An use case.
 */
export abstract class AbstractUseCase<
    I extends UseCaseRequest | undefined = undefined,
    O extends UseCaseResponse = never,
> implements UseCase<I, O>
{
    /**
     * Executes the use case.
     * @param request The execution request.
     * @returns The response of the execution.
     */
    public abstract execute(
        ...args: I extends UseCaseRequest ? [I] : []
    ): Promise<O>;
}
