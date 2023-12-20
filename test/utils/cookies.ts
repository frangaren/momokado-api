import request from 'supertest';

export function getCookies(response: request.Response): Record<string, string> {
    const rawCookieArray = response.headers['set-cookie'] as unknown as string[] | undefined;
    if (!rawCookieArray) return {};
    const cookieArray = rawCookieArray.map(rawCookie => {
        const [name, others] = rawCookie.split(/=/s);
        const value = others!.split(/;/s)[0];
        return [name, value];
    });
    const cookies = Object.fromEntries(cookieArray);
    return cookies;
}

export function formatCookies(cookies: Record<string, string>): string[] {
    const rawCookieArray = Object.entries(cookies).map(([key, value]) => `${key}=${value}`);
    return rawCookieArray;
}
