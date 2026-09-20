import { primaryDb } from '../../config/database';

export const archiveOldOrders = async () => {
    const client = await primaryDb.connect();
    try {
        await client.query('BEGIN'); // Start transaction

        // 1. Copy orders older than 2 years into the Archive table
        const copySql = `
            INSERT INTO "ArchivedOrders" 
            SELECT * FROM "Orders" 
            WHERE "orderDate" < NOW() - INTERVAL '2 years'
        `;
        const copyResult = await client.query(copySql);

        // 2. Delete those same orders from the main table
        const deleteSql = `
            DELETE FROM "Orders" 
            WHERE "orderDate" < NOW() - INTERVAL '2 years'
        `;
        await client.query(deleteSql);

        await client.query('COMMIT');
        console.log(`Successfully archived ${copyResult.rowCount} orders.`);
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Archiving failed, rolling back.', error);
    } finally {
        client.release();
    }
};