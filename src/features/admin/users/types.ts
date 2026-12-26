export type AdminUser = {
    id: string;
    name: string;
    username: string;
    isActive: boolean;
    isOwner: boolean;
    lastLoginAt: string | null;
    deactivatedAt: string | null;
    createdAt: string;
};

export type AdminUsersResponse = {
    items: AdminUser[];
};

export type UserActivity = {
    days: number;
    onlineOrdersReviewed: number;
    walkInSales: number;
    stockUpdates: number;
    productsAdded: number;
    salesVoided: number;
    lastActiveAt: string | null;
};

export type AdminUserDetails = AdminUser & {
    activity: UserActivity;
};
