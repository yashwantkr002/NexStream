import mongoose from 'mongoose';
const dbConnect = async () => {
    // if connection is already established, return
    if (mongoose.connection.readyState === 1) {
        return;
    }
    try {
    if (!process.env.MONGODB_URI || !process.env.DATABASE_NAME) {
            throw new Error("MONGODB_URI or DataBase environment variable is not set");
        }
        const connection =await mongoose.connect(`${process.env.MONGODB_URI}${process.env.DATABASE_NAME}`);
        console.log(`Database connected successfully: ${connection.connection.host}`);
        
    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
        
    }
}

export { dbConnect };