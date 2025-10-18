import express from 'express';
import db from '../config/db.js';
import path from 'path';

const router = express.Router();

// Get user's favorite items
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [favorites] = await db.execute(`
      SELECT uf.*, fi.name, fi.description, fi.price, fi.image_url, fi.availability
      FROM UserFavorites uf
      JOIN FoodItem fi ON uf.fooditemid = fi.fooditemid
      WHERE uf.userid = ?
      ORDER BY uf.created_at DESC
    `, [userId]);
    const items = favorites.map(item => ({
      ...item,
      image_url: item.image_url ? `http://localhost:${process.env.PORT||3000}/uploads/${path.basename(item.image_url)}` : null
    }));
    res.json({ success: true, items });
  } catch (error) {
    console.error('Error fetching user favorites:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch favorites' });
  }
});

// Add item to favorites (body)
router.post('/', async (req, res) => {
  try {
    const { userId, foodItemId } = req.body;
    
    // Check if already in favorites
    const [existing] = await db.execute(
      'SELECT * FROM UserFavorites WHERE userid = ? AND fooditemid = ?',
      [userId, foodItemId]
    );
    
    if (existing.length > 0) {
      return res.status(200).json({ success: true, message: 'Already in favorites' });
    }
    
    await db.execute(
      'INSERT INTO UserFavorites (userid, fooditemid) VALUES (?, ?)',
      [userId, foodItemId]
    );
    res.json({ success: true, message: 'Item added to favorites successfully' });
  } catch (error) {
    console.error('Error adding item to favorites:', error);
    res.status(500).json({ success: false, error: 'Failed to add item to favorites' });
  }
});

// Add item to favorites (params) to match frontend: POST /:userId/:foodItemId
router.post('/:userId/:foodItemId', async (req, res) => {
  try {
    const { userId, foodItemId } = req.params;
    const [existing] = await db.execute(
      'SELECT 1 FROM UserFavorites WHERE userid = ? AND fooditemid = ?',
      [userId, foodItemId]
    );
    if (existing.length === 0) {
      await db.execute('INSERT INTO UserFavorites (userid, fooditemid) VALUES (?, ?)', [userId, foodItemId]);
    }
    res.json({ success: true, message: 'Item added to favorites successfully' });
  } catch (error) {
    console.error('Error adding item to favorites (params):', error);
    res.status(500).json({ success: false, error: 'Failed to add item to favorites' });
  }
});

// Remove item from favorites
router.delete('/:userId/:foodItemId', async (req, res) => {
  try {
    const { userId, foodItemId } = req.params;
    
    await db.execute(
      'DELETE FROM UserFavorites WHERE userid = ? AND fooditemid = ?',
      [userId, foodItemId]
    );
    
    res.json({ success: true, message: 'Item removed from favorites successfully' });
  } catch (error) {
    console.error('Error removing item from favorites:', error);
    res.status(500).json({ success: false, error: 'Failed to remove item from favorites' });
  }
});

// Check if item is in favorites
router.get('/:userId/:foodItemId', async (req, res) => {
  try {
    const { userId, foodItemId } = req.params;
    
    const [favorite] = await db.execute(
      'SELECT * FROM UserFavorites WHERE userid = ? AND fooditemid = ?',
      [userId, foodItemId]
    );
    
    res.json({ success: true, isFavorite: favorite.length > 0 });
  } catch (error) {
    console.error('Error checking favorite status:', error);
    res.status(500).json({ success: false, error: 'Failed to check favorite status' });
  }
});

export default router;
