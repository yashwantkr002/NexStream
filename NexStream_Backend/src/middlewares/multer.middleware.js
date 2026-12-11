import multer from "multer";
import path from "path";
import ApiError from "../utils/ApiError.js";
import crypto from "crypto";

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './public/temp');
    },
    filename: function (req, file, cb) {  
        const uniqueId = crypto.randomUUID(); 
        const extension = path.extname(file.originalname);
        
        const baseName = path.basename(file.originalname, extension)
                             .replace(/\s+/g, "_")
                             .substring(0, 30); 
        
        cb(null, `${baseName}_${uniqueId}${extension}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        "image/jpeg", "image/png", "image/webp", 
        "video/mp4", "video/mpeg", "video/quicktime", "video/mkv"
    ];
    
    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new ApiError(400, `Unsupported File Format: Only specific images and videos are permitted`), false);
    }
};

const imageFileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(
            new ApiError(
                400,
                "Unsupported image format. Only JPEG, PNG, and WebP are allowed."
            ),
            false
        );
    }
};

export const imageUpload = multer({
    storage,
    fileFilter: imageFileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
    },
});

export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 100 * 1024 * 1024 // 100MB Max Limit
    }
});
