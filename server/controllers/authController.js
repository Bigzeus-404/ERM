const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
  const { email, password, role, home_lat, home_lng } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const userResult = await db.query(
      'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role',
      [email, hashedPassword, role]
    );
    const user = userResult.rows[0];

    if (role === 'volunteer') {
      await db.query(
        'INSERT INTO volunteers (user_id, home_lat, home_lng, current_lat, current_lng) VALUES ($1, $2, $3, $2, $3)',
        [user.id, home_lat, home_lng]
      );
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'your_jwt_secret');
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await db.query(
      'SELECT u.*, v.home_lat, v.home_lng FROM users u LEFT JOIN volunteers v ON u.id = v.user_id WHERE u.email = $1',
      [email]
    );
    const user = result.rows[0];

    if (user && await bcrypt.compare(password, user.password_hash)) {
      const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'your_jwt_secret');
      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          home_lat: user.home_lat,
          home_lng: user.home_lng
        }
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { register, login };
