import express from 'express';
import db from '../config/db.js';

const router = express.Router();

// Get all users
router.get('/users', async (req, res) => {
  try {
    const [users] = await db.execute(`
      SELECT userid, name, email, phone, role, created_at
      FROM User
      ORDER BY created_at DESC
    `);
    
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user by ID
router.get('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [users] = await db.execute(
      'SELECT userid, name, email, phone, role, created_at FROM User WHERE userid = ?',
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(users[0]);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user role
router.put('/users/:userId/role', async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    
    await db.execute(
      'UPDATE User SET role = ? WHERE userid = ?',
      [role, userId]
    );
    
    res.json({ message: 'User role updated successfully' });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Delete user
router.delete('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    await db.execute('DELETE FROM User WHERE userid = ?', [userId]);
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Get dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    // Get total users
    const [userCount] = await db.execute('SELECT COUNT(*) as count FROM User');
    
    // Get total orders
    const [orderCount] = await db.execute('SELECT COUNT(*) as count FROM Orders');
    
    // Get total food items
    const [foodCount] = await db.execute('SELECT COUNT(*) as count FROM FoodItem');
    
    // Get total categories
    const [categoryCount] = await db.execute('SELECT COUNT(*) as count FROM Category');
    
    // Get recent orders
    const [recentOrders] = await db.execute(`
      SELECT o.*, u.name as user_name
      FROM Orders o
      JOIN User u ON o.userid = u.userid
      ORDER BY o.order_date DESC
      LIMIT 10
    `);
    
    // Get orders by status
    const [ordersByStatus] = await db.execute(`
      SELECT status, COUNT(*) as count
      FROM Orders
      GROUP BY status
    `);
    
    res.json({
      stats: {
        totalUsers: userCount[0].count,
        totalOrders: orderCount[0].count,
        totalFoodItems: foodCount[0].count,
        totalCategories: categoryCount[0].count
      },
      recentOrders,
      ordersByStatus
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Today's revenue (simple aggregation based on Orders marked Completed and optional total_amount column)
router.get('/revenue/today', async (req, res) => {
  try {
    // If there is an order total stored in OrderItem, sum price_at_order * quantity for today's completed orders
    const [rows] = await db.execute(`
      SELECT SUM(oi.price_at_order * oi.quantity) as total
      FROM Orders o
      JOIN OrderItem oi ON o.orderid = oi.orderid
      WHERE DATE(o.order_date) = CURDATE() AND o.status = 'Completed'
    `);
    const total = rows[0]?.total || 0;
    res.json({ success: true, today_revenue: total });
  } catch (error) {
    console.error('Error fetching today revenue:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch today revenue' });
  }
});

// Admin: list all orders with aggregates
router.get('/orders', async (req, res) => {
  try {
    const [orders] = await db.execute(`
      SELECT 
        o.orderid,
        o.userid,
        o.order_date,
        o.status,
        u.name AS user_name,
        u.email,
        COUNT(oi.orderitemid) AS items_count,
        COALESCE(SUM(oi.price_at_order * oi.quantity), 0) AS total_amount
      FROM Orders o
      JOIN User u ON o.userid = u.userid
      LEFT JOIN OrderItem oi ON o.orderid = oi.orderid
      GROUP BY o.orderid
      ORDER BY o.order_date DESC
    `);
    res.json({ success: true, orders });
  } catch (error) {
    console.error('Error fetching admin orders:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

// Admin: order details
router.get('/orders/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const [orderRows] = await db.execute(`
      SELECT o.orderid, o.userid, o.order_date, o.status, u.name AS user_name, u.email, u.phone
      FROM Orders o
      JOIN User u ON o.userid = u.userid
      WHERE o.orderid = ?
    `, [orderId]);
    if (orderRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const [itemRows] = await db.execute(`
      SELECT oi.orderitemid, oi.fooditemid, oi.quantity, oi.price_at_order, fi.name
      FROM OrderItem oi
      JOIN FoodItem fi ON oi.fooditemid = fi.fooditemid
      WHERE oi.orderid = ?
    `, [orderId]);

    const items = itemRows.map(r => ({
      orderitemid: r.orderitemid,
      name: r.name,
      quantity: r.quantity,
      price: parseFloat(r.price_at_order),
      total: parseFloat(r.price_at_order) * r.quantity,
    }));
    const subtotal = items.reduce((s, it) => s + it.total, 0);
    const orderDetails = {
      items,
      subtotal,
      delivery_fee: 0,
      tax: 0,
      discount: 0,
      total: subtotal,
      delivery_address: null,
      phone: orderRows[0].phone,
      payment_method: null,
      payment_id: null,
    };

    res.json({ success: true, orderDetails });
  } catch (error) {
    console.error('Error fetching admin order details:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch order details' });
  }
});

// Admin: update order status
router.put('/orders/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    await db.execute('UPDATE Orders SET status = ? WHERE orderid = ?', [status, orderId]);
    res.json({ success: true, message: 'Order status updated successfully' });
  } catch (error) {
    console.error('Error updating order status (admin):', error);
    res.status(500).json({ success: false, message: 'Failed to update order status' });
  }
});

// Get pending orders
router.get('/orders/pending', async (req, res) => {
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

// Get completed orders
router.get('/orders/completed', async (req, res) => {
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

export default router;
