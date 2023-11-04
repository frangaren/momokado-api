import { UseCase } from '@momokado/domain-driven-design/application/use-case/use-case.supertype';

/**
 * Creates a mock use case.
 * @returns A mock use case.
 */
export function createMockUseCase<T extends UseCase>(): jest.Mocked<T> {
    return {
        execute: jest.fn(),
    } as jest.Mocked<T>;
}
