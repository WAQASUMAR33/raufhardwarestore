const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const DEFAULT_USERS = [
  { full_name: 'Rauf Admin', email: 'admin@raufhardware.com', password: 'Admin@123', role: 'BRANCH_SUPER_ADMIN' },
  { full_name: 'Store Manager', email: 'manager@raufhardware.com', password: 'Manager@123', role: 'MANAGER' },
  { full_name: 'Chief Accountant', email: 'accountant@raufhardware.com', password: 'Account@123', role: 'ACCOUNTANT' },
  { full_name: 'Stock Keeper', email: 'stock@raufhardware.com', password: 'Stock@123', role: 'STOCK_MANAGER' },
  { full_name: 'Counter Salesman', email: 'sales@raufhardware.com', password: 'Sales@123', role: 'SALESMAN' },
];

async function main() {
  let branch = await prisma.branch.findUnique({ where: { branch_code: 'MAIN' } });
  if (!branch) {
    branch = await prisma.branch.create({
      data: {
        branch_code: 'MAIN',
        branch_name: 'Rauf Hardware Store',
        status: 'ACTIVE',
        isolation_mode: 'SHARED',
        table_prefix: 'main',
        tables_provisioned: true,
        provision_status: 'ACTIVE',
      },
    });
  }

  for (const u of DEFAULT_USERS) {
    const hashedPassword = await bcrypt.hash(u.password, 10);
    await prisma.users.upsert({
      where: { email: u.email },
      update: {
        full_name: u.full_name,
        password: hashedPassword,
        role: u.role,
        branch_id: branch.branch_id,
        is_verified: true,
        status: 'ACTIVE',
      },
      create: {
        full_name: u.full_name,
        email: u.email,
        password: hashedPassword,
        role: u.role,
        branch_id: branch.branch_id,
        is_verified: true,
        status: 'ACTIVE',
      },
    });
  }

  const seeded = await prisma.users.findMany({
    select: { user_id: true, full_name: true, email: true, role: true, status: true, branch_id: true },
    orderBy: { user_id: 'asc' },
  });

  console.log(`Branch: ${branch.branch_code} - ${branch.branch_name} (id=${branch.branch_id})`);
  console.table(seeded);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
