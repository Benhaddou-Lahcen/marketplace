interface CreateNotificationData {
    userId: string;
    type: string;
    title: string;
    message: string;
    data?: any;
}
export declare const notificationService: {
    create: (data: CreateNotificationData) => Promise<{
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        id: string;
        createdAt: Date;
        title: string;
        userId: string;
        type: string;
        isRead: boolean;
    }>;
    createForReservation: (reservation: any) => Promise<{
        notif1: {
            data: import("@prisma/client/runtime/library").JsonValue | null;
            message: string;
            id: string;
            createdAt: Date;
            title: string;
            userId: string;
            type: string;
            isRead: boolean;
        };
        notif2: {
            data: import("@prisma/client/runtime/library").JsonValue | null;
            message: string;
            id: string;
            createdAt: Date;
            title: string;
            userId: string;
            type: string;
            isRead: boolean;
        };
    }>;
    createForCancellation: (reservation: any, userId: string) => Promise<{
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        id: string;
        createdAt: Date;
        title: string;
        userId: string;
        type: string;
        isRead: boolean;
    }>;
    createForPayment: (reservation: any) => Promise<{
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        id: string;
        createdAt: Date;
        title: string;
        userId: string;
        type: string;
        isRead: boolean;
    }>;
    createForDepositRelease: (reservation: any) => Promise<{
        data: import("@prisma/client/runtime/library").JsonValue | null;
        message: string;
        id: string;
        createdAt: Date;
        title: string;
        userId: string;
        type: string;
        isRead: boolean;
    }>;
};
export {};
//# sourceMappingURL=notificationService.d.ts.map