import dotenv from 'dotenv';
import {dbConnect} from './db/dbConnect.js';
import {app } from './app.js';
dotenv.config({
    path:"./.env"
});

dbConnect()
.then(() => {
    app.listen(process.env.PORT || 3000, () => {
        console.log(`Server is running on port http://127.0.0.1:${process.env.PORT }`);
    });
})
.catch((error) => {
    console.error("Database connection failed:", error);
    throw error;
});
