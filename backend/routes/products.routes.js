const router = require('express').Router();
const db = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.get('/products', async (req, res) => {
  try {
    const { keyword = '', brand = '' } = req.query;
    const [rows] = await db.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.name LIKE ? AND p.brand LIKE ?
       ORDER BY p.id DESC`,
      [`%${keyword}%`, `%${brand}%`]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách sản phẩm', error: error.message });
  }
});

router.get('/products/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy sản phẩm', error: error.message });
  }
});


