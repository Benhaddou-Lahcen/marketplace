"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.releaseDeposit = exports.createRefund = exports.cancelPaymentIntent = exports.capturePaymentIntent = exports.createPaymentIntent = exports.createCustomer = void 0;
const stripe_1 = __importDefault(require("../config/stripe"));
const errors_1 = require("../utils/errors");
const logger_1 = __importDefault(require("../config/logger"));
const createCustomer = async (email, name) => {
    const customer = await stripe_1.default.customers.create({
        email,
        name,
    });
    return customer.id;
};
exports.createCustomer = createCustomer;
const createPaymentIntent = async (amount, customerId, metadata) => {
    const paymentIntent = await stripe_1.default.paymentIntents.create({
        amount: Math.round(amount * 100), // Convertir en centimes
        currency: 'eur',
        customer: customerId,
        capture_method: 'manual', // Autorisation seulement, capture plus tard
        metadata,
    });
    return paymentIntent.id;
};
exports.createPaymentIntent = createPaymentIntent;
const capturePaymentIntent = async (paymentIntentId) => {
    try {
        await stripe_1.default.paymentIntents.capture(paymentIntentId);
        logger_1.default.info(`Payment captured: ${paymentIntentId}`);
    }
    catch (error) {
        logger_1.default.error(`Failed to capture payment: ${paymentIntentId}`, error);
        throw new errors_1.BadRequestError('Payment capture failed');
    }
};
exports.capturePaymentIntent = capturePaymentIntent;
const cancelPaymentIntent = async (paymentIntentId) => {
    try {
        await stripe_1.default.paymentIntents.cancel(paymentIntentId);
        logger_1.default.info(`Payment cancelled: ${paymentIntentId}`);
    }
    catch (error) {
        logger_1.default.error(`Failed to cancel payment: ${paymentIntentId}`, error);
        throw error;
    }
};
exports.cancelPaymentIntent = cancelPaymentIntent;
const createRefund = async (paymentIntentId, amount) => {
    const refund = await stripe_1.default.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount ? Math.round(amount * 100) : undefined,
    });
    return refund.id;
};
exports.createRefund = createRefund;
const releaseDeposit = async (paymentIntentId) => {
    try {
        await stripe_1.default.paymentIntents.cancel(paymentIntentId);
        logger_1.default.info(`Deposit released: ${paymentIntentId}`);
    }
    catch (error) {
        logger_1.default.error(`Failed to release deposit: ${paymentIntentId}`, error);
        throw error;
    }
};
exports.releaseDeposit = releaseDeposit;
//# sourceMappingURL=stripeService.js.map