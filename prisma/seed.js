const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.transaction.deleteMany();
  await prisma.material.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tenant.deleteMany();

  const free = await prisma.tenant.create({
    data: {
      name: 'FreeCorp',
      plan: 'FREE',
      users: {
        create: [
          { email: 'admin@freecorp.local', name: 'Free Admin', role: 'ADMIN' },
          { email: 'user@freecorp.local', name: 'Free User', role: 'USER' }
        ]
      }
    }
  });

  const pro = await prisma.tenant.create({
    data: {
      name: 'ProCo',
      plan: 'PRO',
      users: {
        create: [
          { email: 'admin@proco.local', name: 'Pro Admin', role: 'ADMIN' },
          { email: 'user@proco.local', name: 'Pro User', role: 'USER' }
        ]
      }
    }
  });

  await prisma.material.createMany({
    data: [
      { tenantId: pro.id, name: 'Cement', unit: 'kg', currentStock: 1000 },
      { tenantId: pro.id, name: 'Steel Rod', unit: 'meter', currentStock: 500 }
    ]
  });

  console.log('Seed complete');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect();});
