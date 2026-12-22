import bcrypt from 'bcrypt';
import * as userRepository from './user.repository';

export const registerUser = async (email: string, plainPassword: string, region: string) => {
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(plainPassword, saltRounds);
    return await userRepository.createUser(email, passwordHash, region);
};

export const loginUser = async (email: string, plainPassword: string) => {
    const user = await userRepository.getUserByEmail(email);
    if (!user) throw new Error('User not found');

    const isValid = await bcrypt.compare(plainPassword, user.passwordHash);
    if (!isValid) throw new Error('Invalid credentials');

    // Remove passwordHash before returning to the controller
    const { passwordHash, ...safeUser } = user;
    return safeUser;
};

export const listUsers = async () => {
    return await userRepository.getAllUsers();
};

export const getUser = async (id: number) => {
    return await userRepository.getUserById(id);
};

export const updateUser = async (
    id: number,
    email: string,
    role: string,
    region: string,
    plainPassword?: string
) => {
    let passwordHash: string | undefined;
    if (plainPassword) {
        const saltRounds = 10;
        passwordHash = await bcrypt.hash(plainPassword, saltRounds);
    }
    return await userRepository.updateUser(id, email, role, region, passwordHash);
};

export const deleteUser = async (id: number) => {
    return await userRepository.deleteUser(id);
};
