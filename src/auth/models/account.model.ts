import { WrongEmailOrPasswordError } from '@momokado/auth/errors/wrong-email-or-password.error';
import bcrypt from 'bcrypt';
import { Column, DataType, Index, Model, Table } from 'sequelize-typescript';

/**
 * A user account.
 */
@Table({ underscored: true })
export class Account extends Model<AccountAttributes, AccountCreationAttributes> {
    protected static HASHING_ROUNDS = 14;

    /**
     * The id of the account.
     */
    public declare id: number;

    /**
     * The email of the account.
     */
    @Index('accounts__email__index')
    @Column({
        type: DataType.STRING(254),
        unique: true,
        allowNull: false,
    })
    public declare email: string;

    /**
     * The password hash of the account.
     */
    @Column({
        type: DataType.STRING(60),
        allowNull: false,
    })
    public declare passwordHash: string;

    /**
     * Is the account verified?
     */
    @Column({
        type: DataType.BOOLEAN(),
        allowNull: false,
        defaultValue: false,
    })
    public declare isVerified: boolean;

    /**
     * Is the account an admin account?
     */
    @Column({
        type: DataType.BOOLEAN(),
        allowNull: false,
        defaultValue: false,
    })
    public declare isAdmin: boolean;

    /**
     * Signs up a new account.
     * @param email The email.
     * @param password The password.
     * @returns A new account.
     */
    public static async signUp(email: string, password: string): Promise<Account> {
        const passwordHash = await bcrypt.hash(password, Account.HASHING_ROUNDS);
        const account = new Account({
            email: email.toLowerCase(),
            passwordHash: passwordHash,
        });
        return account;
    }

    /**
     * Verifies the account.
     */
    public verify(): void {
        if (this.isVerified) return;
        this.isVerified = true;
    }

    /**
     * Authenticates an account.
     * @param password The password used to authenticate.
     * @throws An {@link WrongEmailOrPasswordError} if the email or the password are not correct.
     */
    public async authenticate(password: string): Promise<void> {
        const passwordsMatch = await bcrypt.compare(password, this.passwordHash);
        if (!passwordsMatch) {
            throw new WrongEmailOrPasswordError();
        }
    }

    /**
     * Sets the password of an account.
     * @param password The new password.
     */
    public async setPassword(password: string): Promise<void> {
        const passwordHash = await bcrypt.hash(password, Account.HASHING_ROUNDS);
        this.passwordHash = passwordHash;
    }

    /**
     * Sets the email of an account.
     * @param email The new email.
     */
    public setEmail(email: string): void {
        this.email = email.toLowerCase();
        this.isVerified = false;
    }
}

interface AccountAttributes {
    id: number;
    email: string;
    passwordHash: string;
    isVerified: boolean;
    isAdmin: boolean;
}

interface AccountCreationAttributes {
    email: string;
    passwordHash: string;
}
