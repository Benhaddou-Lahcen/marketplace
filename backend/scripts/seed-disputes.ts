import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Génération de litiges de test...');

  // Récupérer une réservation existante
  const reservation = await prisma.reservation.findFirst({
    include: { renter: true },
  });

  if (!reservation) {
    console.log('❌ Aucune réservation trouvée. Créez d\'abord une réservation.');
    return;
  }

  // Créer des litiges de test
  const disputes = [
    {
      reservationId: reservation.id,
      reporterId: reservation.renterId,
      reason: 'Bien non conforme',
      description: 'Le bien ne correspond pas à la description. Il manque plusieurs équipements mentionnés dans l\'annonce.',
      status: 'OPEN' as const,
    },
    {
      reservationId: reservation.id,
      reporterId: reservation.renterId,
      reason: 'Problème de propreté',
      description: 'Le bien n\'était pas propre à l\'arrivée, nécessité de faire un nettoyage approfondi.',
      status: 'OPEN' as const,
    },
  ];

  for (const dispute of disputes) {
    await prisma.dispute.create({ data: dispute });
    console.log(`✅ Litige créé: ${dispute.reason}`);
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
