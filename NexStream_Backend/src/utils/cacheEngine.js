// src/utils/cacheEngine.js
import Valkey from 'iovalkey';
import NodeCache from 'node-cache';

// L1 Cache: Node-Cache
const localCache = new NodeCache({
    stdTTL: 60,
    checkperiod: 120
});

// L2 Cache: Valkey Client Setup (single-node connection)
const valkeyClient = new Valkey(process.env.VALKEY_URL || 'redis://127.0.0.1:6379');

let isValkeyOperational = false;

// Valkey connection events
valkeyClient.on('connect', () => {
    console.log('🚀 NexStream Engine: Valkey Connected Safely.');
    isValkeyOperational = true;
});

valkeyClient.on('error', (err) => {
    if (isValkeyOperational) {
        console.error('⚠️ NexStream Valkey Alert: Connection disrupted. Failing over to L1 Local Cache.');
    }
    isValkeyOperational = false;
});

export const cacheEngine = {
    // 1. Set a value in both L1 and L2 caches
    set: async (key, value, ttlInSeconds = 300) => {
        try {

            localCache.set(key, value, ttlInSeconds);

            // Set in Valkey only if operational
            if (isValkeyOperational) {
                await valkeyClient.set(key, JSON.stringify(value), 'EX', ttlInSeconds);
            }
        } catch (err) {
            console.error("Valkey Engine Set Failure:", err.message);
        }
    },

    get: async (key) => {
        try {

            const localData = localCache.get(key);
            if (localData) {
                return localData;
            }

            // If not found in L1, check L2 (Valkey)
            if (isValkeyOperational) {
                const valkeyData = await valkeyClient.get(key);
                if (valkeyData) {
                    const parsedData = JSON.parse(valkeyData);
                    localCache.set(key, parsedData, 60);
                    return parsedData;
                }
            }
        } catch (err) {
            console.error("Valkey Engine Get Failure:", err.message);
        }
        return null;
    },

    // 3. Delete a key from both L1 and L2 caches
    del: async (key) => {
        try {
            localCache.del(key);
            if (isValkeyOperational) {
                await valkeyClient.del(key);
            }
        } catch (err) {
            console.error("Valkey Engine Del Failure:", err.message);
        }
    },

    delByPattern: async (pattern) => {
        try {

            const keys = localCache.keys();
            const cleanPattern = pattern.replace('*', '');
            const matchingKeys = keys.filter(k => k.includes(cleanPattern));
            matchingKeys.forEach(k => localCache.del(k));


            if (isValkeyOperational) {
                const valkeyKeys = await valkeyClient.keys(pattern);
                if (valkeyKeys.length > 0) {
                    await valkeyClient.del(valkeyKeys);
                }
            }
        } catch (err) {
            console.error("Valkey Engine Pattern Del Failure:", err.message);
        }
    }
};