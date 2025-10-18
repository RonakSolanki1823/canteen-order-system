import express from 'express';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { upload, resizeImage } from '../middleware/uploadMiddlewares.js';
const router = express.Router();
router.get('/', getCategories);
router.post('/', upload.single('image'), resizeImage(), createCategory);
router.put('/:id', upload.single('image'), resizeImage(), updateCategory);
router.delete('/:id', deleteCategory);
export default router;
