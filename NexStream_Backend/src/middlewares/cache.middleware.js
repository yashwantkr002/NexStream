import { cacheEngine } from "../utils/cacheEngine.js";
import ApiResponse from "../utils/ApiResponse.js";

export const cacheMiddleware = (ttlInSeconds = 300) => {
    return async (req, res, next) => {
        if (req.method !== "GET") return next();

        const cacheKey = `nexstream_cache:${req.originalUrl || req.url}`;

        try {
            const cachedData = await cacheEngine.get(cacheKey);

            if (cachedData) {
                return res
                    .status(200)
                    .json(new ApiResponse(200, cachedData, "Fetched via NexStream High-Availability Cache Engine"));
            }

            // Cache Miss:
            res.sendResponse = res.json;
            res.json = (body) => {
                if (body && body.success && body.data) {
                    cacheEngine.set(cacheKey, body.data, ttlInSeconds);
                }
                res.sendResponse(body);
            };

            next();
        } catch (err) {
            console.error("Cache Middleware Safety Fallback Triggered:", err.message);
            next();
        }
    };
};