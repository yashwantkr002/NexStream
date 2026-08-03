import ffprobe from 'ffprobe-client';
import fs from 'fs';

export const getVideoDuration = async (filePath) => {
    try {
        if (!filePath || !fs.existsSync(filePath)) return 0;
        
        const info = await ffprobe(filePath);
        // Return the duration in seconds, rounded to the nearest whole number
        return Math.round(info.format.duration || 0);
    } catch (err) {
        console.error("⚠️ NexStream Media Probe Warning (Duration Parse Failed):", err.message);
        return 0; // Return a fallback duration of 0 seconds
    }
};