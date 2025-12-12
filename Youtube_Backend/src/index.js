import dotenv from 'dotenv';
import { dbConnect } from './db/dbConnect.js';
import { app } from './app.js';

// Load environment variables
dotenv.config({
    path: process.env.NODE_ENV === 'production' ? "./.env.production" : "./.env"
});

// Validate required environment variables
const requiredEnvVars = ['MONGODB_URI', 'Access_Token'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
    console.error(`❌ Missing required environment variables: ${missingEnvVars.join(', ')}`);
    process.exit(1);
}

// Only run server locally, not on Vercel serverless
const isServerless = process.env.VERCEL === 'true';

if (!isServerless) {
    const PORT = process.env.PORT || 3000;
    let server = null;

    // Database connection and server startup
    dbConnect()
        .then(() => {
            server = app.listen(PORT, () => {
                console.log(`✅ Server running on http://localhost:${PORT}`);
                console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
            });
        

            // Graceful shutdown handlers
            const gracefulShutdown = async (signal) => {
                console.log(`\n⏹️  ${signal} received. Shutting down gracefully...`);

                // Close server
                if (server) {
                    server.close(async () => {
                        console.log('✅ HTTP Server closed');

                        // Close database connection
                        try {
                            const mongoose = (await import('mongoose')).default;
                            await mongoose.disconnect();
                            console.log('✅ Database disconnected');
                        } catch (err) {
                            console.error('❌ Error disconnecting database:', err.message);
                        }

                        process.exit(0);
                    });

                    // Force shutdown after 30 seconds
                    setTimeout(() => {
                        console.error('❌ Forced shutdown - graceful shutdown timeout');
                        process.exit(1);
                    }, 30000);
                }
            };

            // Handle termination signals
            process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
            process.on('SIGINT', () => gracefulShutdown('SIGINT'));

            // Handle uncaught exceptions
            process.on('uncaughtException', (error) => {
                console.error('❌ Uncaught Exception:', error);
                process.exit(1);
            });

            // Handle unhandled promise rejections
            process.on('unhandledRejection', (reason, promise) => {
                console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
                process.exit(1);
            });
        })
        .catch((error) => {
            console.error('❌ Database connection failed:', error.message);
            process.exit(1);
        });
} else {
    console.log('✅ Running on Vercel (serverless) - server startup skipped');
}
