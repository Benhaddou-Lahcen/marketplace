import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Créer des catégories
  const categories = [
    { name: 'Outils', slug: 'outils', icon: '🔧', description: 'Perceuses, marteaux, scies...' },
    { name: 'Équipements sportifs', slug: 'equipements-sportifs', icon: '⚽', description: 'Vélos, skis, raquettes...' },
    { name: 'Instruments de musique', slug: 'instruments-musique', icon: '🎸', description: 'Guitares, pianos, batteries...' },
    { name: 'Électronique', slug: 'electronique', icon: '💻', description: 'Caméras, drones, consoles...' },
    { name: 'Jardinage', slug: 'jardinage', icon: '🌱', description: 'Tondeuses, taille-haies...' },
    { name: 'Camping', slug: 'camping', icon: '⛺', description: 'Tentes, sacs de couchage...' },
    { name: 'Bricolage', slug: 'bricolage', icon: '🔨', description: 'Échelles, échafaudages...' },
    { name: 'Photographie', slug: 'photographie', icon: '📷', description: 'Appareils photo, objectifs...' },
  ];

  console.log('Creating categories...');
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log('✅ Categories created');

  // Créer un admin
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@rental.com' },
    update: {},
    create: {
      email: 'admin@rental.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      stripeCustomerId: 'cus_admin_test',
    },
  });
  console.log('✅ Admin user created (admin@rental.com / admin123)');

  // Créer des utilisateurs de test
  const testUsers = [
    {
      email: 'john@test.com',
      password: await bcrypt.hash('password123', 10),
      firstName: 'John',
      lastName: 'Doe',
      phone: '+33612345678',
      stripeCustomerId: 'cus_john_test',
    },
    {
      email: 'marie@test.com',
      password: await bcrypt.hash('password123', 10),
      firstName: 'Marie',
      lastName: 'Martin',
      phone: '+33698765432',
      stripeCustomerId: 'cus_marie_test',
    },
    {
      email: 'pierre@test.com',
      password: await bcrypt.hash('password123', 10),
      firstName: 'Pierre',
      lastName: 'Dupont',
      phone: '+33687654321',
      stripeCustomerId: 'cus_pierre_test',
    },
  ];

  console.log('Creating test users...');
  const createdUsers = [];
  for (const userData of testUsers) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: userData,
    });
    createdUsers.push(user);
  }
  console.log('✅ Test users created');

  // Créer des items de test
  const outilsCategory = await prisma.category.findUnique({ where: { slug: 'outils' } });
  const sportCategory = await prisma.category.findUnique({ where: { slug: 'equipements-sportifs' } });
  const musiqueCategory = await prisma.category.findUnique({ where: { slug: 'instruments-musique' } });
  const electroCategory = await prisma.category.findUnique({ where: { slug: 'electronique' } });



  console.log('\n🎉 Seeding completed!');
  console.log('\n📝 Test accounts:');
  console.log('   Admin: admin@rental.com / admin123');
  console.log('   User 1: john@test.com / password123');
  console.log('   User 2: marie@test.com / password123');
  console.log('   User 3: pierre@test.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
