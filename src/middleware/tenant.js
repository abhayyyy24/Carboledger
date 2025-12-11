const prisma = require('../prismaClient');
const sendError = require('../utils/sendError');

async function tenantMiddleware(req, res, next) {
  const tenantId = req.header('x-tenant-id');
  if (!tenantId) return sendError(res, 400, 'Missing x-tenant-id header');

  const tenant = await prisma.tenant.findUnique({
    where: { id: Number(tenantId) }
  });

  if (!tenant) return sendError(res, 404, 'Tenant not found');

  req.tenant = tenant;
  next();
}

module.exports = tenantMiddleware;
