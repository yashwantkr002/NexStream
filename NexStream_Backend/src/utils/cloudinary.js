import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

// Startup Configuration Validation
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.warn("⚠️ NexStream Warning: Cloudinary credentials missing in environment config.");
}

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadItem = async (localFilePath) => {
    try {
        if (!localFilePath) return null;

        // Cloudinary upload with a dedicated folder for your brand
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto",
            folder: "nexstream_assets" 
        });

        // Clean up local file after successful upload to avoid disk space issues
        if (fs.existsSync(localFilePath)) {
            await fs.promises.unlink(localFilePath);
        }
        return response;

    } catch (error) {
        console.error("❌ Cloudinary Upload Engine Failure:", error.message);
        
        // Attempt to clean up local file even if upload fails
        if (fs.existsSync(localFilePath)) {
            await fs.promises.unlink(localFilePath).catch((err) => 
                console.warn("Failed to clean up local file after failed upload:", err.message)
            );
        }
        return null;
    }
};

// Delete a file from Cloudinary by its public ID
export const deleteFromCloudinary = async (publicId, resourceType = "image") => {
    try {
        if (!publicId) return null;
        return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (error) {
        console.error("❌ Cloudinary Asset Deletion Failure:", error.message);
        return null;
    }
};