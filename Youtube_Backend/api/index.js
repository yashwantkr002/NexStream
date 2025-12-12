import dotenv from 'dotenv';
import serverless from "serverless-http";
import { app } from "../src/app.js";
import { dbConnect } from "../src/db/dbConnect.js";

dotenv.config({ path: './.env' });

let initialized = false;

async function init() {
    if (!initialized) {
        try {
            await dbConnect();
            initialized = true;
            console.log("Database connected successfully");
        } catch (error) {
            console.error("Database connection error:", error);
            throw error;
        }
    }
}

const expressHandler = serverless(app);

export default async (req, res) => {
    try {
        await init();
        return expressHandler(req, res);
    } catch (error) {
        console.error("Handler error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
