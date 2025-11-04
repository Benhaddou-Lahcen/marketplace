const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('\n📊 DIAGNOSTIC DES NOTIFICATIONS\n');
  
  // Compter les notifications
  const notifCount = await prisma.notification.count();
  console.log(`Total notifications: ${notifCount}`);
  
  if (notifCount > 0) {
    // Grouper par userId
    const notifsByUser = await prisma.notification.groupBy({
      by: ['userId'],
      _count: true,
    });
    
    console.log('\nNotifications par utilisateur:');
    for (const group of notifsByUser) {
      const user = await prisma.user.findUnique({
        where: { id: group.userId },
        select: { email: true, firstName: true }
      });
      console.log(`  - ${user?.email}: ${group._count} notifications`);
    }
    
    // Afficher les 5 dernières
    const recent = await prisma.notification.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { email: true } } }
    });
    
    console.log('\n5 dernières notifications:');
    recent.forEach(n => {
      console.log(`  - [${n.type}] ${n.title} pour ${n.user.email}`);
    });
  } else {
    console.log('\n⚠️  AUCUNE NOTIFICATION TROUVÉE\n');
  }
  
  // Compter les réservations
  const resCount = await prisma.reservation.count();
  console.log(`\nTotal réservations: ${resCount}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
