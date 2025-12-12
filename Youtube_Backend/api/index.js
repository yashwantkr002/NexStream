import dotenv from 'dotenv';
import { dbConnect } from '../src/db/dbConnect.js';
import { app } from '../src/app.js';

// Load environment variables
dotenv.config({ path: './.env' });

// Initialize database connection on cold start
let dbConnected = false;

async function initializeDb() {
    if (!dbConnected) {
        try {
            await dbConnect();
            dbConnected = true;
            console.log('✓ Database connected for Vercel');
        } catch (error) {
            console.error('✗ Database connection failed:', error);
            throw error;
        }
    }
}

// Vercel serverless handler
export default async (req, res) => {
    // Initialize database on first request
    if (!dbConnected) {
        await initializeDb();
    }

    // Handle the request with Express app
    return app(req, res);
};
