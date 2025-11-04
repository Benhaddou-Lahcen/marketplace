import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Génération de notifications de test...');

  // Récupérer les utilisateurs
  const users = await prisma.user.findMany({ take: 3 });

  if (users.length === 0) {
    console.log('❌ Aucun utilisateur trouvé. Exécutez d\'abord: npm run prisma:seed');
    return;
  }

  // Créer des notifications pour chaque utilisateur
  for (const user of users) {
    await prisma.notification.createMany({
      data: [
        {
          userId: user.id,
          type: 'reservation',
          title: 'Nouvelle réservation',
          message: 'Vous avez reçu une nouvelle réservation pour votre bien.',
          isRead: false,
        },
        {
          userId: user.id,
          type: 'payment',
          title: 'Paiement reçu',
          message: 'Un paiement de 150€ a été effectué pour votre location.',
          isRead: false,
        },
        {
          userId: user.id,
          type: 'review',
          title: 'Nouvel avis',
          message: 'Un locataire a laissé un avis 5 étoiles sur votre bien.',
          isRead: true,
        },
      ],
    });
    console.log(`✅ 3 notifications créées pour ${user.email}`);
  }

  console.log('\n🎉 Génération terminée!');
}

main()
  .catch((e) => {
    console.error('❌ Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
