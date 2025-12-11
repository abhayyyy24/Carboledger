const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const sendError = require('../utils/sendError');

router.get('/summary', async (req, res) => {
  try {
    const tenant = req.tenant;
    const totalMaterials = await prisma.material.count({
      where: { tenantId: tenant.id, deletedAt: null }
    });

    const aggIn = await prisma.transaction.aggregate({
      where: { tenantId: tenant.id, type: 'IN' },
      _sum: { quantity: true }
    });

    const aggOut = await prisma.transaction.aggregate({
      where: { tenantId: tenant.id, type: 'OUT' },
      _sum: { quantity: true }
    });

    const summary = {
      totalMaterials,
      totalIn: aggIn._sum.quantity || 0,
      totalOut: aggOut._sum.quantity || 0
    };

    if (tenant.plan === 'PRO') {
      const topMaterials = await prisma.material.findMany({
        where: { tenantId: tenant.id, deletedAt: null },
        orderBy: { currentStock: 'desc' },
        take: 3
      });
      summary.topMaterials = topMaterials;
    }

    res.json(summary);
  } catch (err) {
    console.error(err);
    sendError(res, 500, 'Server error');
  }
});

module.exports = router;
