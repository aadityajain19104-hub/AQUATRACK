/**
 * Ensures the authenticated user has paid their security deposit before placing orders.
 */
function requireDepositPaid(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (req.user.role !== 'ADMIN' && !req.user.depositPaid) {
    return res.status(403).json({
      error: 'Security deposit must be paid before placing an order',
      code: 'DEPOSIT_REQUIRED',
    });
  }
  return next();
}

module.exports = { requireDepositPaid };
