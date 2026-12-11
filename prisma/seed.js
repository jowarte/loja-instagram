const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = bcrypt.hashSync('admin123', 10);

  // 1. Create a Vendor
  const vendor = await prisma.vendor.upsert({
    where: { email: 'contato@botvende.com' },
    update: {},
    create: {
      name: 'BotVende Oficial',
      email: 'contato@botvende.com',
      uid: 'vendor_main_01',
      status: 1,
    },
  });

  // 2. Create an Admin User
  const user = await prisma.user.upsert({
    where: { email: 'admin@botvende.com' },
    update: { password: hashedPassword },
    create: {
      firstName: 'Admin',
      lastName: 'BotVende',
      email: 'admin@botvende.com',
      password: hashedPassword,
      role: 'admin',
      vendorId: vendor.id,
    },
  });

  // 3. Create dummy contacts
  const contactsData = [
    { firstName: 'João', lastName: 'Silva', phoneNumber: '5511999999999', waId: '5511999999999@c.us', vendorId: vendor.id },
    { firstName: 'Maria', lastName: 'Oliveira', phoneNumber: '5521988888888', waId: '5521988888888@c.us', vendorId: vendor.id },
    { firstName: 'Carlos', lastName: 'Souza', phoneNumber: '5531977777777', waId: '5531977777777@c.us', vendorId: vendor.id, optOut: true },
  ];

  for (const contact of contactsData) {
    await prisma.contact.upsert({
      where: { waId: contact.waId },
      update: {},
      create: contact,
    });
  }

  console.log('Seed concluído com sucesso!', { vendorId: vendor.id, userEmail: user.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
