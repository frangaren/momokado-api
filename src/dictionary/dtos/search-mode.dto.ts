/**
 * The search mode.
 */
export enum SearchMode {
    /**
     * Selects the mode automatically:
     * - If the string contains no Japanese characters and can be transcribed to roomaji, it will use ROOMAJI.
     * - If the string contains no Japanese characters and cannot be transcribed to roomaji, it will use MEANING.
     * - If the string contains Japanese characters, it will use JAPANESE.
     */
    AUTO = 'auto',
    /**
     * Query by the Japanese basic form, reading or pronunciation.
     */
    JAPANESE = 'japanese',
    /**
     * Query by the meaning.
     */
    MEANING = 'meaning',
    /**
     * Query by the romanized reading or pronunciation.
     */
    ROOMAJI = 'roomaji',
}
