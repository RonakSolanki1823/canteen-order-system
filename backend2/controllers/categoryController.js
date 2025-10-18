import db from '../config/db.js';
import path from 'path';
import fs from 'fs';
const uploadDir = path.join(process.cwd(), 'uploads');
export const getCategories = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Category');
    const categories = rows.map(c => ({ ...c, image_url: c.image_url ? `http://localhost:${process.env.PORT||3000}/uploads/${path.basename(c.image_url)}` : null }));
    return res.json({ success:true, categories });
  } catch (err) {
    console.error('Error fetching categories', err);
    return res.status(500).json({ success:false, message:'Server error' });
  }
};
export const createCategory = async (req, res) => {
  try {
    const { name, description, image_url } = req.body;
    let imageUrl = image_url;
    if (req.file) imageUrl = req.file.filename;
    const [result] = await db.query('INSERT INTO Category (name, description, image_url) VALUES (?, ?, ?)', [name, description, imageUrl]);
    return res.json({ success:true, categoryId: result.insertId });
  } catch (err) {
    console.error('Error creating category', err);
    return res.status(500).json({ success:false, message:'Server error', error: err.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, image_url } = req.body;
    let imageUrl = image_url;
    if (req.file) imageUrl = req.file.filename;
    
    await db.query('UPDATE Category SET name = ?, description = ?, image_url = ? WHERE categoryid = ?', 
      [name, description, imageUrl, id]);
    return res.json({ success:true, message: 'Category updated successfully' });
  } catch (err) {
    console.error('Error updating category', err);
    return res.status(500).json({ success:false, message:'Server error', error: err.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if category has food items
    const [foodItems] = await db.query('SELECT COUNT(*) as count FROM FoodItem WHERE categoryid = ?', [id]);
    if (foodItems[0].count > 0) {
      return res.status(400).json({ success:false, message: 'Cannot delete category with existing food items' });
    }
    
    await db.query('DELETE FROM Category WHERE categoryid = ?', [id]);
    return res.json({ success:true, message: 'Category deleted successfully' });
  } catch (err) {
    console.error('Error deleting category', err);
    return res.status(500).json({ success:false, message:'Server error', error: err.message });
  }
};
