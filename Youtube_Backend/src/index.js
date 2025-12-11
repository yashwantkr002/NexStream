import dotenv from 'dotenv';
import {dbConnect} from './db/dbConnect.js';
import {app } from './app.js';

dotenv.config({
    path:"./.env"
});

// Only run server locally, not on Vercel
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
    dbConnect()
    .then(() => {
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Server is running on http://127.0.0.1:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Database connection failed:", error);
        process.exit(1);
    });
}
