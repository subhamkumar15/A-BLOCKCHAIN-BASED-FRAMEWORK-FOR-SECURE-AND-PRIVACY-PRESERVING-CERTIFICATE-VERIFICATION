import multer from 'multer';
import path from 'path';

// Use memory storage for direct SHA-256 calculation & AES encryption before saving
const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|pdf|csv|xlsx|xls|txt|json/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype) || file.mimetype.includes('spreadsheet') || file.mimetype.includes('excel') || file.mimetype.includes('octet-stream');

    if (extname || mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only document files (PDF, PNG, JPG, CSV, XLSX, JSON) are allowed'));
  },
});
