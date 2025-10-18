import express from 'express';
import db from '../config/db.js';

const router = express.Router();

// Get cart items for a user
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [cartItems] = await db.execute(`
      SELECT ci.*, fi.name, fi.price, fi.image_url, fi.availability
      FROM CartItem ci
      JOIN FoodItem fi ON ci.fooditemid = fi.fooditemid
      WHERE ci.userid = ?
    `, [userId]);
    res.json({ success: true, items: cartItems });
  } catch (error) {
    console.error('Error fetching cart items:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch cart items' });
  }
});

// Add item to cart
router.post('/', async (req, res) => {
  try {
    // Accept both camelCase and snake_case keys from frontend variants
    const userId = req.body.userId ?? req.body.userid;
    const foodItemId = req.body.foodItemId ?? req.body.fooditemid;
    const quantity = req.body.quantity != null ? req.body.quantity : 1;
    
    // Check if item already exists in cart
    const [existing] = await db.execute(
      'SELECT * FROM CartItem WHERE userid = ? AND fooditemid = ?',
      [userId, foodItemId]
    );
    
    if (existing.length > 0) {
      // Update quantity
      await db.execute(
        'UPDATE CartItem SET quantity = quantity + ? WHERE userid = ? AND fooditemid = ?',
        [quantity, userId, foodItemId]
      );
    } else {
      // Add new item
      await db.execute(
        'INSERT INTO CartItem (userid, fooditemid, quantity) VALUES (?, ?, ?)',
        [userId, foodItemId, quantity]
      );
    }
    
    res.json({ success: true, message: 'Item added to cart successfully' });
  } catch (error) {
    console.error('Error adding item to cart:', error);
    res.status(500).json({ success: false, error: 'Failed to add item to cart' });
  }
});

// Update cart item quantity
router.put('/:cartItemId', async (req, res) => {
  try {
    const { cartItemId } = req.params;
    const { quantity } = req.body;
    
    await db.execute(
      'UPDATE CartItem SET quantity = ? WHERE cartitemid = ?',
      [quantity, cartItemId]
    );
    
    res.json({ success: true, message: 'Cart item updated successfully' });
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({ success: false, error: 'Failed to update cart item' });
  }
});

// Remove item from cart
router.delete('/:cartItemId', async (req, res) => {
  try {
    const { cartItemId } = req.params;
    
    await db.execute('DELETE FROM CartItem WHERE cartitemid = ?', [cartItemId]);
    
    res.json({ success: true, message: 'Item removed from cart successfully' });
  } catch (error) {
    console.error('Error removing item from cart:', error);
    res.status(500).json({ success: false, error: 'Failed to remove item from cart' });
  }
});

// Clear cart for a user
router.delete('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    await db.execute('DELETE FROM CartItem WHERE userid = ?', [userId]);
    
    res.json({ success: true, message: 'Cart cleared successfully' });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ success: false, error: 'Failed to clear cart' });
  }
});

// Get cart count for a user
router.get('/:userId/count', async (req, res) => {
  try {
    const { userId } = req.params;
    const [result] = await db.execute(
      'SELECT COUNT(*) as count FROM CartItem WHERE userid = ?',
      [userId]
    );
    
    res.json({ success: true, count: result[0].count });
  } catch (error) {
    console.error('Error fetching cart count:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch cart count' });
  }
});

export default router;
