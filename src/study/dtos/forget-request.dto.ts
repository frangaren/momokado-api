import { createDtoValidator } from '@momokado/framework/util/dto';
import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { Expose } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';

/**
 * A request to forget some concepts.
 */
export class ForgetRequest {
    /**
     * The collection of the concept.
     */
    @Expose()
    @IsEnum(ConceptType)
    @IsNotEmpty()
    public collection!: ConceptTypeCollection;

    /**
     * The id of the concept.
     */
    @Expose()
    @IsNumber()
    @IsNotEmpty()
    public conceptId!: number;
}

/**
 * The collection for each concept type.
 */
export enum ConceptTypeCollection {
    WORD = 'words',
    KANJI = 'kanji',
}

/**
 * A mapping from concept type collections to concept types.
 */
const COLLECTION_TO_CONCEPT_TYPE: Record<ConceptTypeCollection, ConceptType> = {
    [ConceptTypeCollection.WORD]: ConceptType.WORD,
    [ConceptTypeCollection.KANJI]: ConceptType.KANJI,
};

/**
 * Transforms from a collection to a concept type.
 * @param collection A concept type collection.
 * @returns A concept type.
 */
export function fromCollectionToConceptType(collection: ConceptTypeCollection): ConceptType {
    return COLLECTION_TO_CONCEPT_TYPE[collection];
}

/**
 * Validator for {@link ForgetRequest}.
 */
export const validateForgetRequest = createDtoValidator(ForgetRequest);
