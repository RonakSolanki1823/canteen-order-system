import db from '../config/db.js';
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success:false, message:'Email and password required' });
  try {
    const [rows] = await db.query('SELECT userid, name, email, phone, role FROM User WHERE email = ? AND password = ?', [email, password]);
    if (rows.length > 0) {
      const user = rows[0];
      return res.json({ success:true, message:'Login successful', user: { userid: user.userid, id: user.userid, name: user.name, email: user.email, phone: user.phone, role: user.role } });
    }
    return res.status(401).json({ success:false, message:'Invalid email or password' });
  } catch (err) {
    console.error('Login error', err);
    return res.status(500).json({ success:false, message:'Server error' });
  }
};
export const registerUser = async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) return res.status(400).json({ success:false, message:'Name, email and password are required' });
  try {
    const query = 'INSERT INTO User (name, email, password, phone) VALUES (?, ?, ?, ?)';
    const [result] = await db.query(query, [name, email, password, phone]);
    return res.status(201).json({ success:true, message:'User registered successfully', userId: result.insertId });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') return res.status(400).json({ success:false, message:'Email or phone number already exists' });
    console.error('Register error', err);
    return res.status(500).json({ success:false, message:'Server error' });
  }
};
