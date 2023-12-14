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
    @Index('email_index')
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
    public declare verified: boolean;

    /**
     * Signs up a new account.
     * @param email The email.
     * @param password The password.
     * @returns A new account.
     */
    public static async signUp(email: string, password: string): Promise<Account> {
        const passwordHash = await bcrypt.hash(password, Account.HASHING_ROUNDS);
        const account = new Account({
            email: email,
            passwordHash: passwordHash,
        });
        return account;
    }

    /**
     * Verifies the account.
     */
    public verify(): void {
        if (this.verified) return;
        this.verified = true;
    }
}

interface AccountAttributes {
    id: number;
    email: string;
    passwordHash: string;
    verified: boolean;
}

interface AccountCreationAttributes {
    email: string;
    passwordHash: string;
}
