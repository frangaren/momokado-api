/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

const bcrypt: any = jest.createMockFromModule('bcrypt');

bcrypt.hash = (password: string): Promise<string> => {
    return Promise.resolve(password);
};

bcrypt.compare = (password: string, hash: string): Promise<boolean> => {
    return Promise.resolve(password === hash);
};

export default bcrypt;
