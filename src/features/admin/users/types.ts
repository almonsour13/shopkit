export type AdminUserRole = {
    id: string;
    slug: string;
    name: string;
};

export type AdminUser = {
    id: string;
    name: string;
    username: string;
    role: AdminUserRole | null;
    isActive: boolean;
    isOwner: boolean;
    isSuperAdmin: boolean;
    lastLoginAt: string | null;
    deactivatedAt: string | null;
    createdAt: string;
};

export type AdminRoleOption = {
    id: string;
    slug: string;
    name: string;
    isSystem: boolean;
    isSuperAdmin: boolean;
};

export type AdminUsersResponse = {
    items: AdminUser[];
    roles: AdminRoleOption[];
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
