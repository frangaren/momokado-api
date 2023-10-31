import { UseCaseRequest } from '@momokado/domain-driven-design/application/use-case-request.dto';
import { UseCaseResponse } from '@momokado/domain-driven-design/application/use-case-response.dto';
import { createGenericInjectionToken } from '@momokado/util/nestjs/tokens/generic-injection-token.factory';
import { TypeOf } from '@momokado/util/types/type-of';

/**
 * An use case.
 */
export interface UseCase<
    in I extends UseCaseRequest | undefined = any,
    out O extends UseCaseResponse = any,
> {
    /**
     * Executes the use case.
     * @param request The execution request.
     * @returns The response of the execution.
     */
    execute(request: I): Promise<O>;
}

export const UseCase = createGenericInjectionToken<
    [TypeOf<UseCaseRequest>, TypeOf<UseCaseResponse>]
>((request, response) => `UseCase<${request.name}, ${response.name}>`);
