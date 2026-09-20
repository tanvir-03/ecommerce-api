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