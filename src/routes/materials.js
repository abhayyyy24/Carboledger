const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const { createMaterialSchema } = require('../validators');
const sendError = require('../utils/sendError');
const { requireRole } = require('../middleware/auth');

router.post('/', requireRole('ADMIN'), async (req, res) => {
  try {
    const parsed = createMaterialSchema.parse(req.body);
    const tenant = req.tenant;

    if (tenant.plan === 'FREE') {
      const count = await prisma.material.count({
        where: { tenantId: tenant.id, deletedAt: null }
      });
      if (count >= 5) return sendError(res, 403, 'FREE plan limit reached (max 5 materials)');
    }

    const material = await prisma.material.create({
      data: {
        tenantId: tenant.id,
        name: parsed.name,
        unit: parsed.unit,
        currentStock: parsed.currentStock || 0
      }
    });

    res.status(201).json(material);
  } catch (err) {
    if (err.errors) return sendError(res, 400, err.errors);
    console.error(err);
    sendError(res, 500, 'Server error');
  }
});

router.get('/', async (req, res) => {
  try {
    const tenant = req.tenant;
    const { name, unit, limit = 50, offset = 0 } = req.query;
    const where = {
      tenantId: tenant.id,
      deletedAt: null,
      AND: []
    };
    if (name) where.AND.push({ name: { contains: name, mode: 'insensitive' } });
    if (unit) where.AND.push({ unit: { equals: unit } });

    if (where.AND.length === 0) delete where.AND;

    const materials = await prisma.material.findMany({
      where,
      take: Number(limit),
      skip: Number(offset),
      orderBy: { createdAt: 'desc' }
    });

    res.json({ data: materials });
  } catch (err) {
    console.error(err);
    sendError(res, 500, 'Server error');
  }
});

router.get('/:id', async (req, res) => {
  try {
    const tenant = req.tenant;
    const id = Number(req.params.id);

    const material = await prisma.material.findFirst({
      where: { id, tenantId: tenant.id, deletedAt: null }
    });
    if (!material) return sendError(res, 404, 'Material not found');

    const transactions = await prisma.transaction.findMany({
      where: { materialId: id, tenantId: tenant.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ material, transactions });
  } catch (err) {
    console.error(err);
    sendError(res, 500, 'Server error');
  }
});

router.delete('/:id', requireRole('ADMIN'), async (req, res) => {
  try {
    const tenant = req.tenant;
    const id = Number(req.params.id);

    const mat = await prisma.material.findFirst({ where: { id, tenantId: tenant.id, deletedAt: null }});
    if (!mat) return sendError(res, 404, 'Material not found or already deleted');

    await prisma.material.update({
      where: { id },
      data: { deletedAt: new Date() }
    });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    sendError(res, 500, 'Server error');
  }
});

module.exports = router;
