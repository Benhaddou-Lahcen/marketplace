interface EmailOptions {
    to: string;
    subject: string;
    template: string;
    context: Record<string, any>;
}
export declare const sendEmail: (options: EmailOptions) => Promise<void>;
export declare const sendWelcomeEmail: (to: string, firstName: string) => Promise<void>;
export declare const sendReservationConfirmedEmail: (to: string, data: {
    firstName: string;
    itemTitle: string;
    startDate: string;
    endDate: string;
    totalPrice: number;
}) => Promise<void>;
export declare const sendNewReservationEmail: (to: string, data: {
    firstName: string;
    itemTitle: string;
    startDate: string;
    endDate: string;
    renterName: string;
}) => Promise<void>;
export {};
//# sourceMappingURL=emailService.d.ts.map