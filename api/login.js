const { isAuthenticated, issueSession, safeEqual } = require('../lib/auth');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'GET') {
    return isAuthenticated(req)
      ? res.status(200).json({ authenticated: true })
      : res.status(401).json({ authenticated: false });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const expectedPassword = process.env.BB_ACCESS_PASSWORD;
  const secret = process.env.BB_AUTH_SECRET;
  if (!expectedPassword || !secret) {
    return res.status(500).json({ error: 'A autenticação ainda não está configurada.' });
  }

  const suppliedPassword = req.body && typeof req.body.password === 'string' ? req.body.password : '';
  if (!safeEqual(suppliedPassword, expectedPassword)) {
    return res.status(401).json({ error: 'Palavra-passe incorreta.' });
  }

  issueSession(res);
  return res.status(200).json({ ok: true });
};
