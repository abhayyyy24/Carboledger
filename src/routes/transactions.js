const express = require('express');
const router = express.Router({ mergeParams: true });
const prisma = require('../prismaClient');
const { createTransactionSchema } = require('../validators');
const sendError = require('../utils/sendError');
const { requireRole } = require('../middleware/auth');

router.post('/:id/transactions', requireRole('ADMIN'), async (req, res) => {
  try {
    const parsed = createTransactionSchema.parse(req.body);
    const tenant = req.tenant;
    const materialId = Number(req.params.id);
    const material = await prisma.material.findFirst({
      where: { id: materialId, tenantId: tenant.id, deletedAt: null }
    });
    if (!material) return sendError(res, 404, 'Material not found');

    await prisma.$transaction(async (tx) => {
      let newStock = material.currentStock;
      if (parsed.type === 'IN') newStock += parsed.quantity;
      else {
        if (parsed.quantity > newStock) throw new Error('Insufficient stock for OUT transaction');
        newStock -= parsed.quantity;
      }

      await tx.transaction.create({
        data: {
          tenantId: tenant.id,
          materialId,
          type: parsed.type,
          quantity: parsed.quantity
        }
      });

      await tx.material.update({
        where: { id: materialId },
        data: { currentStock: newStock }
      });
    });

    res.status(201).json({ success: true });
  } catch (err) {
    if (err.message && err.message.includes('Insufficient stock')) {
      return sendError(res, 400, err.message);
    }
    if (err.errors) return sendError(res, 400, err.errors);
    console.error(err);
    sendError(res, 500, 'Server error');
  }
});

module.exports = router;
