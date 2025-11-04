"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleStripeWebhook = void 0;
const stripe_1 = __importDefault(require("../config/stripe"));
const database_1 = __importDefault(require("../config/database"));
const logger_1 = __importDefault(require("../config/logger"));
const asyncHandler_1 = require("../utils/asyncHandler");
exports.handleStripeWebhook = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;
    try {
        event = stripe_1.default.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    }
    catch (err) {
        logger_1.default.error(`Webhook signature verification failed: ${err.message}`);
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
            logger_1.default.info(`Unhandled event type: ${event.type}`);
    }
    res.json({ received: true });
});
async function handlePaymentIntentSucceeded(paymentIntent) {
    logger_1.default.info(`PaymentIntent succeeded: ${paymentIntent.id}`);
    const reservation = await database_1.default.reservation.findFirst({
        where: { stripePaymentIntentId: paymentIntent.id },
    });
    if (reservation) {
        await database_1.default.payment.upsert({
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
        logger_1.default.info(`Payment recorded for reservation ${reservation.id}`);
    }
}
async function handlePaymentIntentFailed(paymentIntent) {
    logger_1.default.error(`PaymentIntent failed: ${paymentIntent.id}`);
    const reservation = await database_1.default.reservation.findFirst({
        where: { stripePaymentIntentId: paymentIntent.id },
    });
    if (reservation) {
        await database_1.default.reservation.update({
            where: { id: reservation.id },
            data: { status: 'CANCELLED' },
        });
        await database_1.default.payment.upsert({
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
async function handleChargeRefunded(charge) {
    logger_1.default.info(`Charge refunded: ${charge.id}`);
    const payment = await database_1.default.payment.findFirst({
        where: { stripeChargeId: charge.id },
    });
    if (payment) {
        await database_1.default.payment.update({
            where: { id: payment.id },
            data: {
                status: 'REFUNDED',
                refundedAt: new Date(),
                refundAmount: charge.amount_refunded / 100,
            },
        });
    }
}
//# sourceMappingURL=webhookController.js.map