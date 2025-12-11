const prisma = require('../prismaClient');
const sendError = require('../utils/sendError');

async function authMiddleware(req, res, next) {
  const userId = req.header('x-user-id');
  if (!userId) {
    req.user = null;
    return next();
  }

  const user = await prisma.user.findUnique({ where: { id: Number(userId) } });
  if (!user) return sendError(res, 401, 'Invalid x-user-id');
  if (req.tenant && user.tenantId !== req.tenant.id) {
    return sendError(res, 403, 'User does not belong to tenant');
  }
  req.user = user;
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return sendError(res, 401, 'Missing user header');
    if (req.user.role !== role) return sendError(res, 403, 'Insufficient role');
    next();
  };
}

module.exports = {
  authMiddleware,
  requireRole
};
