import { CardReference } from '@momokado/library/dtos/card-reference.dto';
import { Deck } from '@momokado/library/models/deck';
import { IDeckRepository } from '@momokado/library/repositories/deck.repository';
import { Inject, Injectable } from '@nestjs/common';

/**
 * The deck service.
 */
@Injectable()
export class DeckService {
    public constructor(@Inject(IDeckRepository) private readonly deckRepository: IDeckRepository) {}

    /**
     * Retireves a deck by id and owner id.
     * @param ownerId The id of the owner.
     * @param deckId The id of the deck.
     * @returns The deck with that id belonging to that owner id.
     */
    public async list(ownerId: number): Promise<Deck[]> {
        const decks = await this.deckRepository.findByOwnerId(ownerId);
        return decks;
    }

    /**
     * Retireves a deck by id and owner id.
     * @param ownerId The id of the owner.
     * @param deckId The id of the deck.
     * @returns The deck with that id belonging to that owner id.
     */
    public async retrieve(ownerId: number, deckId: number): Promise<Deck> {
        const deck = await this.deckRepository.getByDeckIdAndOwnerId(deckId, ownerId);
        return deck;
    }

    /**
     * Creates a new deck.
     * @param ownerId The id of the owner.
     * @param name The name of the deck.
     * @param cards The cards to add to the deck.
     * @returns A new deck.
     */
    public async create(ownerId: number, name: string, cards: CardReference[]): Promise<Deck> {
        const newDeck = Deck.from(ownerId, name, cards);
        newDeck.id = await this.deckRepository.save(newDeck);
        return newDeck;
    }

    /**
     * Updates a deck.
     * @param ownerId The id of the owner.
     * @param deckId The id of the deck.
     * @param newName The new name for the deck.
     * @param newCards The new cards for the deck.
     * @returns The updated deck.
     */
    public async update(ownerId: number, deckId: number, newName: string, newCards: CardReference[]): Promise<Deck> {
        const deck = await this.deckRepository.getByDeckIdAndOwnerId(deckId, ownerId);
        deck.setName(newName);
        deck.setCards(newCards);
        deck.id = await this.deckRepository.save(deck);
        return deck;
    }

    /**
     * Deletes a deck.
     * @param ownerId The id of the owner.
     * @param deckId The id of the deck.
     * @param newName The new name for the deck.
     * @param newCards The new cards for the deck.
     * @returns The updated deck.
     */
    public async delete(ownerId: number, deckId: number): Promise<void> {
        const deck = await this.deckRepository.getByDeckIdAndOwnerId(deckId, ownerId);
        await this.deckRepository.delete(deck);
    }
}
