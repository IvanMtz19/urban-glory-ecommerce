// ── middleware/auth.js ──────────────────────────────────────────────────────
// Middleware JWT para proteger rutas de Admin
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'urban_glory_secret_2025';

/**
 * requireAuth — verifica token JWT válido en cualquier rol
 */
const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token requerido.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado.' });
  }
};

/**
 * requireAdmin — verifica que el usuario tenga role='admin'
 */
const requireAdmin = (req, res, next) => {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Acceso restringido a administradores.' });
    }
    next();
  });
};

/**
 * createToken — genera un JWT firmado
 */
const createToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

module.exports = { requireAuth, requireAdmin, createToken, JWT_SECRET };
