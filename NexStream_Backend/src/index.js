import dotenv from 'dotenv';
dotenv.config({ path: './.env' });
import { dbConnect } from './db/dbConnect.js';
const{ app }= await import('./app.js');

// Boot function for both dev + production
async function startServer() {
    try {
        await dbConnect();

        const PORT = process.env.PORT || 3000;

        // Only start HTTP server if not running on Vercel
        // Vercel handles it automatically
        if (!process.env.VERCEL) {
            app.listen(PORT, () => {
                console.log(`⚡ NexStream Core Engine running on: http://127.0.0.1:${PORT}`);
            });
        }
    } catch (error) {
        console.error("💥 NexStream Boot Control Failure:", error);
        process.exit(1)
        throw error;
    }
}

startServer();
