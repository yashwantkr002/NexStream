import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { app } from '../src/app.js';

dotenv.config({
    path: "./.env.local"
});

// Global variable to store the MongoDB connection
let cachedConnection = null;

// Function to connect to MongoDB with proper error handling
const connectDB = async () => {
    if (cachedConnection) {
        return cachedConnection;
    }

    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI environment variable is not set");
        }

        const connection = await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            maxPoolSize: 5,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });

        cachedConnection = connection;
        console.log("Database connected successfully from serverless function");
        return connection;

    } catch (error) {
        console.error("Database connection failed:", error.message);
        throw error;
    }
};

// Middleware to ensure DB connection
const ensureDBConnection = async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Database connection failed",
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Apply DB connection middleware
app.use(ensureDBConnection);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'production'
    });
});

// Export the app as a Vercel handler
export default app;
