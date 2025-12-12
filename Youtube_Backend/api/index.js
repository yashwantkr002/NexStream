import serverless from "serverless-http";
import { app } from "../src/app.js";
import { dbConnect } from "../src/db/dbConnect.js";

let initialized = false;

async function init() {
    if (!initialized) {
        await dbConnect();
        initialized = true;
    }
    
}

export default async function handler(req, res) {
    await init();
    const expressHandler = serverless(app);
    return expressHandler(req, res);
}
