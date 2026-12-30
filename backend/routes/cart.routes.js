const router = require('express').Router();
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

router.get('/cart', requireAuth, async (req, res) => {
  try {
    await db.query('INSERT IGNORE INTO carts (user_id) VALUES (?)', [req.user.id]);
    const [rows] = await db.query(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.image,
              (ci.quantity * p.price) AS subtotal
       FROM cart_items ci
       JOIN carts c ON c.id = ci.cart_id
       JOIN products p ON p.id = ci.product_id
       WHERE c.user_id = ?`,
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy giỏ hàng', error: error.message });
  }
});

router.post('/cart', requireAuth, async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;
    if (!product_id || quantity < 1) {
      return res.status(400).json({ message: 'product_id và quantity hợp lệ là bắt buộc' });
    }

    const [products] = await db.query('SELECT id, quantity FROM products WHERE id = ?', [product_id]);
    if (!products.length) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    if (products[0].quantity < quantity) return res.status(400).json({ message: 'Sản phẩm không đủ tồn kho' });

    await db.query('INSERT IGNORE INTO carts (user_id) VALUES (?)', [req.user.id]);
    const [[cart]] = await db.query('SELECT id FROM carts WHERE user_id = ?', [req.user.id]);
    await db.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [cart.id, product_id, quantity]
    );
    res.status(201).json({ message: 'Đã thêm sản phẩm vào giỏ hàng' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm vào giỏ hàng', error: error.message });
  }
});

router.delete('/cart/:id', requireAuth, async (req, res) => {
  try {
    const [result] = await db.query(
      `DELETE ci FROM cart_items ci
       JOIN carts c ON c.id = ci.cart_id
       WHERE ci.id = ? AND c.user_id = ?`,
      [req.params.id, req.user.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Không tìm thấy sản phẩm trong giỏ' });
    res.json({ message: 'Đã xóa sản phẩm khỏi giỏ hàng' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa khỏi giỏ hàng', error: error.message });
  }
});

module.exports = router;
