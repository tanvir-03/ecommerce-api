import { primaryDb } from './database';

const applyIndex = async () => {
    try {
        // Adding an index to the orderDate column
        await primaryDb.query(`
            CREATE INDEX IF NOT EXISTS "idx_orders_orderDate" 
            ON "Orders" ("orderDate");
        `);
        console.log('Index created successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Failed to create index:', error);
        process.exit(1);
    }
};

applyIndex();