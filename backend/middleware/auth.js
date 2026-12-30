const jwt = require('jsonwebtoken');

function getToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7);
}

function requireAuth(req, res, next) {
  const token = getToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Cần đăng nhập và gửi Bearer token' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'change_this_secret');
    next();
  } catch (_error) {
    return res.status(401).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Chỉ admin được dùng API này' });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };
