import dotenv from 'dotenv';
import { dbConnect } from './db/dbConnect.js';
import { app } from './app.js';

dotenv.config({ path: './.env' });

// Boot function for both dev + production
async function startServer() {
    try {
        await dbConnect();

        const PORT = process.env.PORT || 3000;
        app.get('/', (req, res) => {
        res.status(200).send('Welcome to the Video Platform API');
       });

        // Only start HTTP server if not running on Vercel
        // Vercel handles it automatically
        if (!process.env.VERCEL) {
            app.listen(PORT, () => {
                console.log(`Server running on http://127.0.0.1:${PORT}`);
            });
        }
    } catch (error) {
        console.error("DB connection failed:", error);
        throw error;
    }
}

startServer();
