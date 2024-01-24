import { CardType } from '@momokado/library/models/card-type';

/**
 * The type of a concept.
 */
export enum ConceptType {
    WORD = 'word',
    KANJI = 'kanji',
}

/**
 * A mapping between card types and concept types.
 */
const CARD_TYPE_TO_CONCEPT_TYPE: Record<CardType, ConceptType> = {
    [CardType.KANJI]: ConceptType.KANJI,
    [CardType.WORD]: ConceptType.WORD,
};

/**
 * Returns the concept type associated with a card type.
 * @param type A card type.
 * @returns A concept type.
 */
export function fromCardTypeToConceptType(type: CardType): ConceptType {
    return CARD_TYPE_TO_CONCEPT_TYPE[type];
}
