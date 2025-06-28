import multer from "multer";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './public/temp') // Specify the directory where files will be stored
  },
  filename: function (req, file, cb) {
    // Use the original file name to avoid conflicts
    
    cb(null, file.originalname) // Use the original file name
  }
})

export const upload = multer({ storage,})