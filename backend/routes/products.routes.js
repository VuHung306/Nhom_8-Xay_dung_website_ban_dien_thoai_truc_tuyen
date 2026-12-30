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

router.post('/products', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, brand, price, quantity = 0, image = null, description = null, category_id = null } = req.body;
    if (!name || !brand || price === undefined) {
      return res.status(400).json({ message: 'name, brand và price là bắt buộc' });
    }
    const [result] = await db.query(
      `INSERT INTO products (name, brand, price, quantity, image, description, category_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, brand, price, quantity, image, description, category_id]
    );
    res.status(201).json({ message: 'Thêm sản phẩm thành công', productId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm sản phẩm', error: error.message });
  }
});

router.put('/products/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, brand, price, quantity, image = null, description = null, category_id = null } = req.body;
    const [result] = await db.query(
      `UPDATE products
       SET name = ?, brand = ?, price = ?, quantity = ?, image = ?, description = ?, category_id = ?
       WHERE id = ?`,
      [name, brand, price, quantity, image, description, category_id, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json({ message: 'Cập nhật sản phẩm thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật sản phẩm', error: error.message });
  }
});

router.delete('/products/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json({ message: 'Xóa sản phẩm thành công' });
  } catch (error) {
    res.status(409).json({ message: 'Không thể xóa sản phẩm đang nằm trong giỏ hàng hoặc đơn hàng' });
  }
});

module.exports = router;

