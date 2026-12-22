import { Request, Response } from 'express';
import * as userService from './user.service';
import { getUsersFromShard, insertUserIntoShard } from '../../config/sharding';

const ALLOWED_ROLES = ['customer', 'admin'];
const ALLOWED_REGIONS = ['US', 'EU'];

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, region } = req.body;
        if (!email || !password || !region) {
            return res.status(400).json({ error: 'Email, password and region are required' });
        }
        const user = await userService.registerUser(email, password, region);
        res.status(201).json(user);
    } catch (error: any) {
        console.error("REGISTRATION ERROR:", error);
        res.status(400).json({ error: error.message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await userService.loginUser(email, password);
        res.json({ message: 'Login successful', user });
    } catch (error: any) {
        res.status(401).json({ error: error.message });
    }
};

export const listUsers = async (req: Request, res: Response) => {
    try {
        const users = await userService.listUsers();
        res.json({ data: users });
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};

export const getUser = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid user ID' });

        const user = await userService.getUser(id);
        if (!user) return res.status(404).json({ error: 'User not found' });

        res.json({ data: user });
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to fetch user' });
    }
};

export const updateUser = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid user ID' });

        const { email, role, region, password } = req.body;

        if (!email || typeof email !== 'string' || !email.trim()) {
            return res.status(400).json({ error: 'Email is required' });
        }
        if (!ALLOWED_REGIONS.includes(region)) {
            return res.status(400).json({ error: 'Region must be US or EU' });
        }
        const safeRole = ALLOWED_ROLES.includes(role) ? role : 'customer';

        const user = await userService.updateUser(
            id,
            email.trim().toLowerCase(),
            safeRole,
            region,
            password ? String(password) : undefined
        );
        if (!user) return res.status(404).json({ error: 'User not found' });

        res.json({ message: 'User updated', data: user });
    } catch (error: any) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'A user with this email already exists' });
        }
        res.status(400).json({ error: error.message || 'Failed to update user' });
    }
};

export const deleteUser = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid user ID' });

        const deleted = await userService.deleteUser(id);
        if (!deleted) return res.status(404).json({ error: 'User not found' });

        res.json({ message: 'User deleted' });
    } catch (error: any) {
        res.status(400).json({ error: error.message || 'Failed to delete user' });
    }
};

export const insertShardTest = async (req: Request, res: Response) => {
    try {
        const { email, region } = req.body;
        if (!email || !region) return res.status(400).json({ error: 'Email and region required' });

        const newUser = await insertUserIntoShard(email, region);
        res.json({ message: `Saved to ${region} shard`, user: newUser });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getShardTest = async (req: Request, res: Response) => {
    try {
        // Extract it explicitly as a string to satisfy TypeScript
        const region = req.params.region as string;

        const users = await getUsersFromShard(region.toUpperCase());

        res.json({
            source: `Physical Shard: shop_${region.toLowerCase()}`,
            data: users
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
