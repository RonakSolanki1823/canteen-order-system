import db from '../config/db.js';
import path from 'path';
import fs from 'fs';
const uploadDir = path.join(process.cwd(), 'uploads');
export const getFoodItems = async (req, res) => {
  try {
    const query = `SELECT f.*, c.name as category_name FROM FoodItem f LEFT JOIN Category c ON f.categoryid = c.categoryid`;
    const [rows] = await db.query(query);
    const items = rows.map(item => ({ ...item, image_url: item.image_url ? `http://localhost:${process.env.PORT||3000}/uploads/${path.basename(item.image_url)}` : null }));
    return res.json({ success:true, foodItems: items });
  } catch (err) {
    console.error('Error fetching food items', err);
    return res.status(500).json({ success:false, message:'Server error' });
  }
};
