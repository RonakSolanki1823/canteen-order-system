import express from 'express';
import db from '../config/db.js';

const router = express.Router();

// Get all orders for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [orders] = await db.execute(`
      SELECT o.*, 
             GROUP_CONCAT(
               CONCAT(fi.name, ' x ', oi.quantity, ' @ $', oi.price_at_order) 
               SEPARATOR ', '
             ) as items
      FROM Orders o
      LEFT JOIN OrderItem oi ON o.orderid = oi.orderid
      LEFT JOIN FoodItem fi ON oi.fooditemid = fi.fooditemid
      WHERE o.userid = ?
      GROUP BY o.orderid
      ORDER BY o.order_date DESC
    `, [userId]);
    
    res.json(orders);
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Get all orders (admin)
router.get('/', async (req, res) => {
  try {
    const [orders] = await db.execute(`
      SELECT o.*, u.name as user_name, u.email,
             GROUP_CONCAT(
               CONCAT(fi.name, ' x ', oi.quantity, ' @ $', oi.price_at_order) 
               SEPARATOR ', '
             ) as items
      FROM Orders o
      LEFT JOIN User u ON o.userid = u.userid
      LEFT JOIN OrderItem oi ON o.orderid = oi.orderid
      LEFT JOIN FoodItem fi ON oi.fooditemid = fi.fooditemid
      GROUP BY o.orderid
      ORDER BY o.order_date DESC
    `);
    
    res.json(orders);
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Alias: pending orders
router.get('/pending', async (req, res) => {
  try {
    const [orders] = await db.execute(`
      SELECT o.*, u.name as user_name, u.email, u.phone
      FROM Orders o
      JOIN User u ON o.userid = u.userid
      WHERE o.status = 'Pending'
      ORDER BY o.order_date ASC
    `);
    res.json({ success: true, orders });
  } catch (error) {
    console.error('Error fetching pending orders:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch pending orders' });
  }
});

// Alias: completed orders
router.get('/completed', async (req, res) => {
  try {
    const [orders] = await db.execute(`
      SELECT o.*, u.name as user_name, u.email, u.phone
      FROM Orders o
      JOIN User u ON o.userid = u.userid
      WHERE o.status = 'Completed'
      ORDER BY o.order_date DESC
    `);
    res.json({ success: true, orders });
  } catch (error) {
    console.error('Error fetching completed orders:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch completed orders' });
  }
});

// Alias: order details
router.get('/:orderId/details', async (req, res) => {
  try {
    const { orderId } = req.params;
    const [orderDetails] = await db.execute(`
      SELECT o.*, u.name as user_name, u.email, u.phone
      FROM Orders o
      JOIN User u ON o.userid = u.userid
      WHERE o.orderid = ?
    `, [orderId]);
    const [orderItems] = await db.execute(`
      SELECT oi.*, fi.name, fi.image_url
      FROM OrderItem oi
      JOIN FoodItem fi ON oi.fooditemid = fi.fooditemid
      WHERE oi.orderid = ?
    `, [orderId]);
    res.json({ success: true, order: orderDetails[0] || null, items: orderItems });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch order details' });
  }
});

// Get order details
router.get('/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const [orderDetails] = await db.execute(`
      SELECT o.*, u.name as user_name, u.email, u.phone
      FROM Orders o
      JOIN User u ON o.userid = u.userid
      WHERE o.orderid = ?
    `, [orderId]);
    
    const [orderItems] = await db.execute(`
      SELECT oi.*, fi.name, fi.image_url
      FROM OrderItem oi
      JOIN FoodItem fi ON oi.fooditemid = fi.fooditemid
      WHERE oi.orderid = ?
    `, [orderId]);
    
    res.json({
      order: orderDetails[0],
      items: orderItems
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
});

// Current order for a user (latest non-completed/non-cancelled)
router.get('/current/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [orders] = await db.execute(`
      SELECT o.*
      FROM Orders o
      WHERE o.userid = ? AND o.status IN ('Pending','Processing')
      ORDER BY o.order_date DESC
      LIMIT 1
    `, [userId]);
    if (orders.length === 0) {
      return res.json({ success: true, order: null, items: [] });
    }
    const order = orders[0];
    const [orderItems] = await db.execute(`
      SELECT oi.*, fi.name, fi.image_url
      FROM OrderItem oi
      JOIN FoodItem fi ON oi.fooditemid = fi.fooditemid
      WHERE oi.orderid = ?
    `, [order.orderid]);
    res.json({ success: true, order, items: orderItems });
  } catch (error) {
    console.error('Error fetching current order:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch current order' });
  }
});

// Order history for a user (completed/cancelled)
router.get('/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [orders] = await db.execute(`
      SELECT 
        o.orderid,
        o.userid,
        o.order_date,
        o.status,
        COALESCE(SUM(oi.price_at_order * oi.quantity), 0) AS total_amount,
        COUNT(oi.orderitemid) AS item_count,
        GROUP_CONCAT(CONCAT(fi.name, ' x ', oi.quantity, ' @ ₹', oi.price_at_order) SEPARATOR ', ') AS items
      FROM Orders o
      LEFT JOIN OrderItem oi ON o.orderid = oi.orderid
      LEFT JOIN FoodItem fi ON oi.fooditemid = fi.fooditemid
      WHERE o.userid = ? AND o.status IN ('Completed','Cancelled')
      GROUP BY o.orderid
      ORDER BY o.order_date DESC
    `, [userId]);
    res.json({ success: true, orders });
  } catch (error) {
    console.error('Error fetching order history:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch order history' });
  }
});

// Create new order
router.post('/', async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const { userId, items: bodyItems, notes } = req.body;

    // If items not provided by client, build from CartItem for the user
    let orderItems = bodyItems;
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      const [cartItems] = await connection.execute(`
        SELECT ci.fooditemid as foodItemId, ci.quantity, fi.price, fi.name
        FROM CartItem ci
        JOIN FoodItem fi ON ci.fooditemid = fi.fooditemid
        WHERE ci.userid = ?
      `, [userId]);
      orderItems = cartItems.map(ci => ({
        foodItemId: ci.foodItemId,
        quantity: ci.quantity,
        price: ci.price,
        name: ci.name,
      }));
    }

    // Create order
    const [orderResult] = await connection.execute(
      'INSERT INTO Orders (userid, notes) VALUES (?, ?)',
      [userId, notes ?? null]
    );
    const orderId = orderResult.insertId;

    // Insert order items
    for (const item of orderItems) {
      await connection.execute(
        'INSERT INTO OrderItem (orderid, fooditemid, quantity, price_at_order) VALUES (?, ?, ?, ?)',
        [orderId, item.foodItemId, item.quantity, item.price]
      );
    }

    // Clear user's cart
    await connection.execute('DELETE FROM CartItem WHERE userid = ?', [userId]);

    await connection.commit();
    res.json({ success: true, message: 'Order created successfully', orderId, items: orderItems });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, error: 'Failed to create order' });
  } finally {
    connection.release();
  }
});

// Update order status
router.put('/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    
    await db.execute(
      'UPDATE Orders SET status = ? WHERE orderid = ?',
      [status, orderId]
    );
    
    res.json({ success: true, message: 'Order status updated successfully' });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ success: false, error: 'Failed to update order status' });
  }
});

// Delete order
router.delete('/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    await db.execute('DELETE FROM Orders WHERE orderid = ?', [orderId]);
    
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

export default router;
