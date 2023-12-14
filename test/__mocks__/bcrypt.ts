/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

const bcrypt: any = jest.createMockFromModule('bcrypt');

bcrypt.hash = (password: string): Promise<string> => {
    return Promise.resolve(password);
};

export default bcrypt;
