export declare const createCustomer: (email: string, name: string) => Promise<string>;
export declare const createPaymentIntent: (amount: number, customerId: string, metadata: Record<string, string>) => Promise<string>;
export declare const capturePaymentIntent: (paymentIntentId: string) => Promise<void>;
export declare const cancelPaymentIntent: (paymentIntentId: string) => Promise<void>;
export declare const createRefund: (paymentIntentId: string, amount?: number) => Promise<string>;
export declare const releaseDeposit: (paymentIntentId: string) => Promise<void>;
//# sourceMappingURL=stripeService.d.ts.map