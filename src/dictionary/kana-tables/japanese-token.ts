/**
 * A token for a syllabe.
 */
export type SyllabeToken = string;

/**
 * The chouonpu token value.
 */
export const CHOUONPU_TOKEN = '<chouonpu>';

/**
 * The chouonpu token type.
 */
export type ChouonpuToken = typeof CHOUONPU_TOKEN;

/**
 * The soukon token value.
 */
export const SOUKON_TOKEN = '<soukon>';

/**
 * The soukon token type.
 */
export type SoukonToken = typeof SOUKON_TOKEN;

/**
 * Japanese token type.
 */
export type KanaToken = SyllabeToken | ChouonpuToken | SoukonToken;
