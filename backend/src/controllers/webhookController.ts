import { Request, Response } from 'express';
import stripe from '../config/stripe';
import prisma from '../config/database';
import logger from '../config/logger';
import { asyncHandler } from '../utils/asyncHandler';

export const handleStripeWebhook = asyncHandler(async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    logger.error(`Webhook signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Gérer les différents événements Stripe
  switch (event.type) {
    case 'payment_intent.succeeded':
      await handlePaymentIntentSucceeded(event.data.object);
      break;

    case 'payment_intent.payment_failed':
      await handlePaymentIntentFailed(event.data.object);
      break;

    case 'charge.refunded':
      await handleChargeRefunded(event.data.object);
      break;

    default:
      logger.info(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
});

async function handlePaymentIntentSucceeded(paymentIntent: any) {
  logger.info(`PaymentIntent succeeded: ${paymentIntent.id}`);

  const reservation = await prisma.reservation.findFirst({
    where: { stripePaymentIntentId: paymentIntent.id },
  });

  if (reservation) {
    await prisma.payment.upsert({
      where: { reservationId: reservation.id },
      create: {
        reservationId: reservation.id,
        amount: reservation.totalPrice,
        depositAmount: reservation.depositAmount,
        platformFee: reservation.platformFee,
        status: 'CAPTURED',
        stripePaymentIntentId: paymentIntent.id,
        paidAt: new Date(),
      },
      update: {
        status: 'CAPTURED',
        paidAt: new Date(),
      },
    });

    logger.info(`Payment recorded for reservation ${reservation.id}`);
  }
}

async function handlePaymentIntentFailed(paymentIntent: any) {
  logger.error(`PaymentIntent failed: ${paymentIntent.id}`);

  const reservation = await prisma.reservation.findFirst({
    where: { stripePaymentIntentId: paymentIntent.id },
  });

  if (reservation) {
    await prisma.reservation.update({
      where: { id: reservation.id },
      data: { status: 'CANCELLED' },
    });

    await prisma.payment.upsert({
      where: { reservationId: reservation.id },
      create: {
        reservationId: reservation.id,
        amount: reservation.totalPrice,
        depositAmount: reservation.depositAmount,
        platformFee: reservation.platformFee,
        status: 'FAILED',
        stripePaymentIntentId: paymentIntent.id,
      },
      update: {
        status: 'FAILED',
      },
    });
  }
}

async function handleChargeRefunded(charge: any) {
  logger.info(`Charge refunded: ${charge.id}`);

  const payment = await prisma.payment.findFirst({
    where: { stripeChargeId: charge.id },
  });

  if (payment) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'REFUNDED',
        refundedAt: new Date(),
        refundAmount: charge.amount_refunded / 100,
      },
    });
  }
}
