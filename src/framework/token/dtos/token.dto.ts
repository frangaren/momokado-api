import { JwtPayload } from 'jsonwebtoken';

/**
 * A token.
 */
export type Token = string;

/**
 * The payload in a token.
 */
export interface TokenPayload extends JwtPayload {}
