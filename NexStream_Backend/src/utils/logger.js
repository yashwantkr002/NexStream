// src/utils/logger.js
const logger = {
    info: (message, meta = {}) => {
        const logData = {
            level: "INFO",
            timestamp: new Date().toISOString(),
            message,
            ...meta
        };
        console.log(`ℹ️ [INFO] ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ""}`);
    },
    error: (message, error = {}) => {
        console.error(`❌ [ERROR] [${new Date().toISOString()}] ${message}:`, {
            message: error.message,
            stack: error.stack,
            ...error
        });
    },
    warn: (message, meta = {}) => {
        console.warn(`⚠️ [WARN] [${new Date().toISOString()}] ${message}`, meta);
    }
};

export default logger;