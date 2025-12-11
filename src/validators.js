const { z } = require('zod');

const createTenantSchema = z.object({
  name: z.string().min(2),
  plan: z.enum(['FREE', 'PRO']).optional()
});

const createMaterialSchema = z.object({
  name: z.string().min(1),
  unit: z.string().min(1),
  currentStock: z.number().optional()
});

const createTransactionSchema = z.object({
  type: z.enum(['IN', 'OUT']),
  quantity: z.number().positive()
});

module.exports = {
  createTenantSchema,
  createMaterialSchema,
  createTransactionSchema
};
