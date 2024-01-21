import { Request } from 'express';
import { JwtFromRequestFunction } from 'passport-jwt';

/**
 * Extracts a JWT from a cookie of the request.
 * @param cookieName The name of the cookie.
 * @returns A function that extracts the JWT from the cookie with the name provided.
 */
export function extractJwtFromCookie(cookieName: string): JwtFromRequestFunction<Request> {
    return request => {
        if (!request.cookies) return null;
        const jwt: unknown = request.cookies[cookieName];
        if (typeof jwt !== 'string') return null;
        return jwt;
    };
}
