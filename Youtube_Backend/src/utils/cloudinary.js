import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

// Configure Cloudinary once at startup
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME||'dzrezalpw',
  api_key: process.env.CLOUDINARY_API_KEY||'635898877229585',
  api_secret: process.env.CLOUDINARY_API_SECRET||'Kp5dOuMTG-ktPxi6w3-tkTzSDYw',
});

// Optionally validate env vars
if (
  !process.env.CLOUDINARY_CLOUD_NAME ||
  !process.env.CLOUDINARY_API_KEY ||
  !process.env.CLOUDINARY_API_SECRET
) {
  throw new Error("Cloudinary environment variables are not set.");
}

export const uploadItem = async (filePath) => {
  try {
    if (!filePath) return null; // Check if filePath is provided
    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
    });
    try {
      fs.unlinkSync(filePath); // Delete the file after upload
    } catch (unlinkErr) {
      console.warn("Failed to delete local file after upload:", unlinkErr);
    }
    return result; // Return the full Cloudinary response
  } catch (error) {
    console.error("Error uploading image to Cloudinary:", error);
    try {
      fs.unlinkSync(filePath); // Ensure the file is deleted even if upload fails
    } catch (unlinkErr) {
      console.warn("Failed to delete local file after failed upload:", unlinkErr);
    }
    throw error;
  }
};
