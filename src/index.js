require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const prisma = require('./prismaClient');

const tenantMiddleware = require('./middleware/tenant');
const { authMiddleware } = require('./middleware/auth');

const tenantsRouter = require('./routes/tenants');
const materialsRouter = require('./routes/materials');
const transactionsRouter = require('./routes/transactions');
const analyticsRouter = require('./routes/analytics');

const app = express();
app.use(bodyParser.json());

app.use('/tenants', tenantsRouter);

app.use('/materials', tenantMiddleware, authMiddleware, materialsRouter);

app.use('/materials', tenantMiddleware, authMiddleware, transactionsRouter);

app.use('/analytics', tenantMiddleware, authMiddleware, analyticsRouter);

app.get('/', (req, res) => {
  res.send({ message: 'Carboledger API — Multi-tenant demo' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
