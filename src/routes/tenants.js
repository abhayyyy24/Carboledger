const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const { createTenantSchema } = require('../validators');
const sendError = require('../utils/sendError');

router.post('/', async (req, res) => {
  try {
    const parsed = createTenantSchema.parse(req.body);
    const plan = parsed.plan || 'FREE';
    const tenant = await prisma.tenant.create({
      data: {
        name: parsed.name,
        plan,
        users: {
          create: {
            email: `admin+${Date.now()}@${parsed.name.replace(/\s+/g, '').toLowerCase()}.local`,
            name: `${parsed.name} Admin`,
            role: 'ADMIN'
          }
        }
      },
      include: {
        users: true
      }
    });

    const admin = tenant.users[0];
    res.status(201).json({
      tenant: { id: tenant.id, name: tenant.name, plan: tenant.plan },
      admin
    });
  } catch (err) {
    if (err.errors) return sendError(res, 400, err.errors);
    console.error(err);
    sendError(res, 500, 'Server error');
  }
});

module.exports = router;
