import stripe from '../config/stripe';
import { BadRequestError } from '../utils/errors';
import logger from '../config/logger';

export const createCustomer = async (email: string, name: string): Promise<string> => {
  const customer = await stripe.customers.create({
    email,
    name,
  });
  return customer.id;
};

export const createPaymentIntent = async (
  amount: number,
  customerId: string,
  metadata: Record<string, string>
): Promise<string> => {
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Convertir en centimes
    currency: 'eur',
    customer: customerId,
    capture_method: 'manual', // Autorisation seulement, capture plus tard
    metadata,
  });

  return paymentIntent.id;
};

export const capturePaymentIntent = async (paymentIntentId: string): Promise<void> => {
  try {
    await stripe.paymentIntents.capture(paymentIntentId);
    logger.info(`Payment captured: ${paymentIntentId}`);
  } catch (error) {
    logger.error(`Failed to capture payment: ${paymentIntentId}`, error);
    throw new BadRequestError('Payment capture failed');
  }
};

export const cancelPaymentIntent = async (paymentIntentId: string): Promise<void> => {
  try {
    await stripe.paymentIntents.cancel(paymentIntentId);
    logger.info(`Payment cancelled: ${paymentIntentId}`);
  } catch (error) {
    logger.error(`Failed to cancel payment: ${paymentIntentId}`, error);
    throw error;
  }
};

export const createRefund = async (
  paymentIntentId: string,
  amount?: number
): Promise<string> => {
  const refund = await stripe.refunds.create({
    payment_intent: paymentIntentId,
    amount: amount ? Math.round(amount * 100) : undefined,
  });
  return refund.id;
};

export const releaseDeposit = async (paymentIntentId: string): Promise<void> => {
  try {
    await stripe.paymentIntents.cancel(paymentIntentId);
    logger.info(`Deposit released: ${paymentIntentId}`);
  } catch (error) {
    logger.error(`Failed to release deposit: ${paymentIntentId}`, error);
    throw error;
  }
};
