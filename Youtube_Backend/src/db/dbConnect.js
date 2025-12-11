import mongoose from 'mongoose';

const dbConnect = async () => {
    try {
        // Check if already connected
        if (mongoose.connection.readyState === 1) {
            console.log("Database already connected");
            return mongoose.connection;
        }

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

        console.log(`Database connected successfully: ${connection.connection.host}`);
        return connection;
        
    } catch (error) {
        console.error("Database connection failed:", error.message);
        // Don't exit on serverless, just throw
        if (process.env.VERCEL) {
            throw error;
        }
        process.exit(1);
    }
}

export { dbConnect };