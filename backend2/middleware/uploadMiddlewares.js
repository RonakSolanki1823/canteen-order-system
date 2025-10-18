// middleware/uploadMiddlewares.js
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';

const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Only image files are allowed!'), false);
};

export const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

export const resizeImage = (width = 600, height = 400) => async (req, res, next) => {
  if (!req.file) return next();
  try {
    const inputPath = req.file.path;
    const resizedFilename = `resized-${req.file.filename}`;
    const resizedPath = path.join(uploadDir, resizedFilename);
    await sharp(inputPath)
      .resize(width, height, { fit: 'cover', position: 'center' })
      .toFile(resizedPath);
    // delete original
    try { fs.unlinkSync(inputPath); } catch (e) { /* ignore */ }
    req.file.filename = resizedFilename;
    req.file.path = resizedPath;
    next();
  } catch (err) {
    console.error('Error resizing image', err);
    next();
  }
};
