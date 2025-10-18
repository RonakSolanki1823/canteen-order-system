import express from 'express';
import { upload, resizeImage } from '../middleware/uploadMiddlewares.js';
import { handleUpload } from '../controllers/uploadController.js';
const router = express.Router();
router.post('/', upload.single('image'), resizeImage(), handleUpload);
export default router;
