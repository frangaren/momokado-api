import internalJwt, {
    GetPublicKeyOrSecret,
    Jwt,
    JwtPayload,
    Secret,
    SignCallback,
    SignOptions,
    VerifyCallback,
    VerifyOptions,
} from 'jsonwebtoken';

/**
 * Signs the given payload into a JSON Web Token string.
 * @param payload Payload to sign, could be a literal, buffer or string.
 * @param secretOrPrivateKey Either the secret for HMAC algorithms, or the PEM encoded private key for RSA and ECDSA.
 * @param options Options for the signature.
 * @returns The JSON Web Token string.
 */
export function sign(
    payload: string | Buffer | object,
    secretOrPrivateKey: Secret,
    options?: SignOptions,
): Promise<string>;

export function sign(
    payload: string | Buffer | object,
    secretOrPrivateKey: null,
    options: SignOptions & { algorithm: 'none' },
): Promise<string>;

export function sign(
    payload: string | Buffer | object,
    secretOrPrivateKey: Secret | null,
    options?: SignOptions,
): Promise<string> {
    return new Promise((resolve, reject) => {
        const callback: SignCallback = (error, encoded) => {
            if (error) {
                reject(error);
            } else {
                resolve(encoded!);
            }
        };
        if (options) {
            internalJwt.sign(payload, secretOrPrivateKey!, options, callback);
        } else {
            internalJwt.sign(payload, secretOrPrivateKey!, callback);
        }
    });
}

/**
 * Verifies a given token using a secret or a public key to get a decoded token.
 * @param token JWT string to verify.
 * @param secretOrPublicKey A string or buffer containing either the secret for HMAC algorithms, or the PEM encoded
 * public key for RSA and ECDSA. {@link secretOrPublicKey} can be a function that should fetch the secret or public key.
 * @param options Options for the verification.
 * @returns The decoded token.
 */
export function verify(
    token: string,
    secretOrPublicKey: Secret | GetPublicKeyOrSecret,
    options: VerifyOptions & { complete: true },
): Promise<Jwt>;

export function verify(
    token: string,
    secretOrPublicKey: Secret | GetPublicKeyOrSecret,
    options?: VerifyOptions & { complete?: false },
): Promise<JwtPayload | string>;

export function verify(
    token: string,
    secretOrPublicKey: Secret | GetPublicKeyOrSecret,
    options?: VerifyOptions,
): Promise<Jwt | JwtPayload | string>;

export function verify(
    token: string,
    secretOrPublicKey: Secret | GetPublicKeyOrSecret,
    options?: VerifyOptions,
): Promise<Jwt | JwtPayload | string> {
    return new Promise((resolve, reject) => {
        const callback: VerifyCallback = (error, encoded) => {
            if (error) {
                reject(error);
            } else {
                resolve(encoded!);
            }
        };
        internalJwt.verify(token, secretOrPublicKey, options, callback);
    });
}

const jwt = { sign, verify };
export default jwt;
