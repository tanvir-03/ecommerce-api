// src/config/migrate.ts
import { primaryDb } from './database';
import fs from 'fs';
import path from 'path';

const runMigration = async () => {
    try {
        console.log('Starting database migration...');
        
        // Read the SQL file
        const sqlPath = path.join(__dirname, 'schema.sql');
        const sql = fs.readFileSync(sqlPath, { encoding: 'utf8' });
        
        // Execute the schema creation
        await primaryDb.query(sql);
        
        console.log('Migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

runMigration();