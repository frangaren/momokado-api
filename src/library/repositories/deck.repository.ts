import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { AbstractRepository } from '@momokado/framework/scaffold/abstract.repository';
import { EntityNotFoundError, IRepository, IRepositoryOptions } from '@momokado/framework/scaffold/repository.protocol';
import { diffArraySet, handleDiff } from '@momokado/framework/util/diff';
import { Deck } from '@momokado/library/models/deck';
import { KanjiCard } from '@momokado/library/models/kanji-card';
import { WordCard } from '@momokado/library/models/word-card';
import { BadRequestException, Injectable } from '@nestjs/common';

/**
 * The interface of a repository for decks.
 */
export interface IDeckRepository extends IRepository<Deck> {
    /**
     * Lists the decks owned by the specified owner id.
     * @param ownerId The owner of the decks.
     * @param options Options for the repository method.
     * @returns The list of decks for the specified owner.
     */
    findByOwnerId(ownerId: number, options?: IRepositoryOptions | undefined): Promise<Deck[]>;

    /**
     * Gets a deck by its id and owner id.
     * @param deckId The id of the deck.
     * @param ownerId The owner of the deck.
     * @param options Options for the repostiory method.
     * @returns The deck with that deck id and owner id.
     * @throws If no deck exists.
     */
    getByDeckIdAndOwnerId(deckId: number, ownerId: number, options?: IRepositoryOptions | undefined): Promise<Deck>;

    /**
     * Deletes an entity.
     * @param entity The entity to delete.
     * @param options Options for the repository method.
     */
    delete(entity: Deck, options?: IRepositoryOptions | undefined): Promise<void>;
}

export const IDeckRepository = Symbol('IDeckRepository');

/**
 * The implementation of a repository for decks.
 */
@Injectable()
export class DeckRepository extends AbstractRepository<Deck> implements IDeckRepository {
    public async findByOwnerId(ownerId: number, options?: IRepositoryOptions | undefined): Promise<Deck[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entities = await Deck.findAll({ where: { ownerId: ownerId }, ...sequelizeOptions });
        return entities;
    }

    public override async get(id: number, options?: IRepositoryOptions | undefined): Promise<Deck> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Deck.findByPk(id, sequelizeOptions);
        if (!entity) {
            throw new EntityNotFoundError('deck', id);
        }
        return entity;
    }

    public async getByDeckIdAndOwnerId(
        deckId: number,
        ownerId: number,
        options?: IRepositoryOptions | undefined,
    ): Promise<Deck> {
        const entity = await this.get(deckId, options);
        if (entity.ownerId !== ownerId) {
            throw new EntityNotFoundError('deck', deckId);
        }
        return entity;
    }

    public override async save(entity: Deck, options?: IRepositoryOptions | undefined): Promise<number> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const savedEntity = await entity.save(sequelizeOptions);
        await Promise.all([
            this.saveKanjiCards(savedEntity, entity.kanjiCards, options),
            this.saveWordCards(savedEntity, entity.wordCards, options),
        ]);
        return savedEntity.id;
    }

    public async delete(entity: Deck, options?: IRepositoryOptions | undefined): Promise<void> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        await entity.destroy(sequelizeOptions);
    }

    /**
     * Saves the kanji cards of the deck to the database.
     * @param entity The entity to save.
     * @param cards The cards to save.
     * @param options The sequelize options.
     */
    private async saveKanjiCards(
        entity: Deck,
        cards: KanjiCard[],
        options?: IRepositoryOptions | undefined,
    ): Promise<void> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const oldCards = await KanjiCard.findAll({ where: { deckId: entity.id }, ...sequelizeOptions });
        const cardsDiff = diffArraySet(oldCards, cards, card => card.contentId);
        await handleDiff(cardsDiff, {
            async onAdded(card) {
                const kanji = await Kanji.findByPk(card.contentId, sequelizeOptions);
                if (!kanji) throw new BadRequestException(`no kanji exists with id "${card.contentId}"`);
                card.deckId = entity.id;
                await card.save(sequelizeOptions);
            },
            async onRemoved(meaning) {
                await meaning.destroy(sequelizeOptions);
            },
        });
    }

    /**
     * Saves the word cards of the deck to the database.
     * @param entity The entity to save.
     * @param cards The cards to save.
     * @param options The sequelize options.
     */
    private async saveWordCards(
        entity: Deck,
        cards: WordCard[],
        options?: IRepositoryOptions | undefined,
    ): Promise<void> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const oldCards = await WordCard.findAll({ where: { deckId: entity.id }, ...sequelizeOptions });
        const cardsDiff = diffArraySet(oldCards, cards, card => card.contentId);
        await handleDiff(cardsDiff, {
            async onAdded(card) {
                const word = await Word.findByPk(card.contentId, sequelizeOptions);
                if (!word) throw new BadRequestException(`no word exists with id "${card.contentId}"`);
                card.deckId = entity.id;
                await card.save(sequelizeOptions);
            },
            async onRemoved(meaning) {
                await meaning.destroy(sequelizeOptions);
            },
        });
    }
}
