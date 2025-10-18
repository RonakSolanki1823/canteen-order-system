import express from 'express';
import { getFoodItems, createFoodItem, updateFoodItem, deleteFoodItem } from '../controllers/foodController.js';
import { upload, resizeImage } from '../middleware/uploadMiddlewares.js';
const router = express.Router();
router.get('/', getFoodItems);
router.post('/', upload.single('image'), resizeImage(), createFoodItem);
router.put('/:id', upload.single('image'), resizeImage(), updateFoodItem);
router.delete('/:id', deleteFoodItem);
export default router;
