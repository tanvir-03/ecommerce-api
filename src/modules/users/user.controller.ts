import { Request, Response } from 'express';
import * as userService from './user.service';
import { getUsersFromShard, insertUserIntoShard } from '../../config/sharding';

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, region } = req.body;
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