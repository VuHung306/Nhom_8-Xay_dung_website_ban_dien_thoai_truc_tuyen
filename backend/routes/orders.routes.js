const router = require('express').Router();
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

router.post('/orders', requireAuth, async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { shipping_name, shipping_phone, shipping_address, payment_method = 'COD' } = req.body;
    if (!shipping_name || !shipping_phone || !shipping_address) {
      return res.status(400).json({ message: 'Thông tin nhận hàng là bắt buộc' });
    }

    await connection.beginTransaction();
    const [[cart]] = await connection.query('SELECT id FROM carts WHERE user_id = ?', [req.user.id]);
    if (!cart) return res.status(400).json({ message: 'Giỏ hàng đang trống' });

    const [items] = await connection.query(
      `SELECT ci.product_id, ci.quantity, p.price, p.quantity AS stock
       FROM cart_items ci JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = ? FOR UPDATE`,
      [cart.id]
    );
    if (!items.length) return res.status(400).json({ message: 'Giỏ hàng đang trống' });
    if (items.some((item) => item.quantity > item.stock)) {
      return res.status(400).json({ message: 'Có sản phẩm không đủ tồn kho' });
    }

    const amount = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const [orderResult] = await connection.query(
      `INSERT INTO orders
       (user_id, shipping_name, shipping_phone, shipping_address, payment_method, amount)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, shipping_name, shipping_phone, shipping_address, payment_method, amount]
    );

    for (const item of items) {
      const subtotal = Number(item.price) * item.quantity;
      await connection.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [orderResult.insertId, item.product_id, item.quantity, item.price, subtotal]
      );
      await connection.query('UPDATE products SET quantity = quantity - ? WHERE id = ?', [item.quantity, item.product_id]);
    }
    await connection.query('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);
    await connection.commit();

    res.status(201).json({ message: 'Đặt hàng thành công', orderId: orderResult.insertId, amount });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: 'Lỗi tạo đơn hàng', error: error.message });
  } finally {
    connection.release();
  }
});

router.get('/orders', requireAuth, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const [rows] = await db.query(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email
       FROM orders o JOIN users u ON u.id = o.user_id
       ${isAdmin ? '' : 'WHERE o.user_id = ?'}
       ORDER BY o.id DESC`,
      isAdmin ? [] : [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách đơn hàng', error: error.message });
  }
});

router.post('/orders/:id/pay', requireAuth, async (req, res) => {
  try {
    const [result] = await db.query(
      `UPDATE orders SET payment_status = 'paid'
       WHERE id = ? AND (user_id = ? OR ? = 'admin')`,
      [req.params.id, req.user.id, req.user.role]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    res.json({ message: 'Thanh toán demo thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thanh toán', error: error.message });
  }
});

module.exports = router;
