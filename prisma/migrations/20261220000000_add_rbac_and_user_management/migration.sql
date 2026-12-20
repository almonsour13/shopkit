-- CreateTable
CREATE TABLE "Permission" (
    "id" TEXT NOT NULL,
    "key" VARCHAR(64) NOT NULL,
    "group" VARCHAR(64) NOT NULL,
    "label" VARCHAR(100) NOT NULL,
    "description" VARCHAR(255),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "slug" VARCHAR(64) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" VARCHAR(255),
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolePermission" (
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("roleId","permissionId")
);

-- AlterTable
ALTER TABLE "User"
ADD COLUMN "roleId" TEXT,
ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "deactivatedAt" TIMESTAMP(3),
ADD COLUMN "lastLoginAt" TIMESTAMP(3),
ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX "Permission_key_key" ON "Permission"("key");

-- CreateIndex
CREATE INDEX "Permission_sortOrder_idx" ON "Permission"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Role_slug_key" ON "Role"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Role_name_key" ON "Role"("name");

-- CreateIndex
CREATE INDEX "RolePermission_permissionId_idx" ON "RolePermission"("permissionId");

-- CreateIndex
CREATE INDEX "User_roleId_idx" ON "User"("roleId");

-- CreateIndex
CREATE INDEX "User_isActive_idx" ON "User"("isActive");

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Seed the permission catalog (mirrors src/shared/lib/permissions.ts)
INSERT INTO "Permission" ("id", "key", "group", "label", "description", "sortOrder", "updatedAt") VALUES
('perm_dashboard_view', 'dashboard.view', 'Overview', 'View dashboard', 'See today''s tasks, sales metrics, and recent activity.', 1, CURRENT_TIMESTAMP),
('perm_reports_view', 'reports.view', 'Overview', 'View reports', 'Open sales, profit, and inventory reports.', 2, CURRENT_TIMESTAMP),
('perm_orders_view', 'orders.view', 'Selling', 'View orders', 'Browse online orders and open their details.', 3, CURRENT_TIMESTAMP),
('perm_orders_manage', 'orders.manage', 'Selling', 'Manage orders', 'Approve, reject, complete, void, and edit orders.', 4, CURRENT_TIMESTAMP),
('perm_pos_use', 'pos.use', 'Selling', 'Use the POS', 'Record in-store sales.', 5, CURRENT_TIMESTAMP),
('perm_sales_view', 'sales.view', 'Selling', 'View sales', 'Browse completed sales and their details.', 6, CURRENT_TIMESTAMP),
('perm_sales_manage', 'sales.manage', 'Selling', 'Manage sales', 'Void or return a completed sale.', 7, CURRENT_TIMESTAMP),
('perm_products_view', 'products.view', 'Catalog', 'View products', 'Browse products, pricing, and details.', 8, CURRENT_TIMESTAMP),
('perm_products_manage', 'products.manage', 'Catalog', 'Manage products', 'Create, edit, archive, and upload product images.', 9, CURRENT_TIMESTAMP),
('perm_categories_view', 'categories.view', 'Catalog', 'View categories', 'Browse product categories.', 10, CURRENT_TIMESTAMP),
('perm_categories_manage', 'categories.manage', 'Catalog', 'Manage categories', 'Add, rename, and remove categories.', 11, CURRENT_TIMESTAMP),
('perm_inventory_view', 'inventory.view', 'Catalog', 'View inventory', 'Check stock levels and stock movements.', 12, CURRENT_TIMESTAMP),
('perm_inventory_manage', 'inventory.manage', 'Catalog', 'Manage inventory', 'Add stock and record stock counts.', 13, CURRENT_TIMESTAMP),
('perm_users_view', 'users.view', 'Access', 'View users', 'See admin accounts, their roles, and activity.', 14, CURRENT_TIMESTAMP),
('perm_users_manage', 'users.manage', 'Access', 'Manage users', 'Create, edit, deactivate, and reset passwords for admin accounts.', 15, CURRENT_TIMESTAMP),
('perm_roles_view', 'roles.view', 'Access', 'View roles', 'See roles and the permissions each one grants.', 16, CURRENT_TIMESTAMP),
('perm_roles_manage', 'roles.manage', 'Access', 'Manage roles', 'Create and edit roles and their permissions.', 17, CURRENT_TIMESTAMP);

-- Seed the built-in roles
INSERT INTO "Role" ("id", "slug", "name", "description", "isSystem", "updatedAt") VALUES
('role_super_admin', 'super-admin', 'Super Admin', 'Full access to every section, including users, roles, and settings.', true, CURRENT_TIMESTAMP),
('role_manager', 'manager', 'Manager', 'Runs the day-to-day store: orders, sales, catalog, inventory, and reports.', true, CURRENT_TIMESTAMP),
('role_cashier', 'cashier', 'Cashier', 'Handles the POS, checks orders and sales, and browses the catalog.', true, CURRENT_TIMESTAMP),
('role_stock_keeper', 'stock-keeper', 'Stock Keeper', 'Looks after stock levels, product details, and stock movements.', true, CURRENT_TIMESTAMP);

-- Super Admin: every permission
INSERT INTO "RolePermission" ("roleId", "permissionId") VALUES
('role_super_admin', 'perm_dashboard_view'),
('role_super_admin', 'perm_reports_view'),
('role_super_admin', 'perm_orders_view'),
('role_super_admin', 'perm_orders_manage'),
('role_super_admin', 'perm_pos_use'),
('role_super_admin', 'perm_sales_view'),
('role_super_admin', 'perm_sales_manage'),
('role_super_admin', 'perm_products_view'),
('role_super_admin', 'perm_products_manage'),
('role_super_admin', 'perm_categories_view'),
('role_super_admin', 'perm_categories_manage'),
('role_super_admin', 'perm_inventory_view'),
('role_super_admin', 'perm_inventory_manage'),
('role_super_admin', 'perm_users_view'),
('role_super_admin', 'perm_users_manage'),
('role_super_admin', 'perm_roles_view'),
('role_super_admin', 'perm_roles_manage');

-- Manager: everything except users and roles
INSERT INTO "RolePermission" ("roleId", "permissionId") VALUES
('role_manager', 'perm_dashboard_view'),
('role_manager', 'perm_reports_view'),
('role_manager', 'perm_orders_view'),
('role_manager', 'perm_orders_manage'),
('role_manager', 'perm_pos_use'),
('role_manager', 'perm_sales_view'),
('role_manager', 'perm_sales_manage'),
('role_manager', 'perm_products_view'),
('role_manager', 'perm_products_manage'),
('role_manager', 'perm_categories_view'),
('role_manager', 'perm_categories_manage'),
('role_manager', 'perm_inventory_view'),
('role_manager', 'perm_inventory_manage');

-- Cashier: dashboard, orders, POS, sales, catalog browsing
INSERT INTO "RolePermission" ("roleId", "permissionId") VALUES
('role_cashier', 'perm_dashboard_view'),
('role_cashier', 'perm_orders_view'),
('role_cashier', 'perm_pos_use'),
('role_cashier', 'perm_sales_view'),
('role_cashier', 'perm_products_view'),
('role_cashier', 'perm_categories_view');

-- Stock Keeper: dashboard, catalog browsing, and inventory management
INSERT INTO "RolePermission" ("roleId", "permissionId") VALUES
('role_stock_keeper', 'perm_dashboard_view'),
('role_stock_keeper', 'perm_products_view'),
('role_stock_keeper', 'perm_categories_view'),
('role_stock_keeper', 'perm_inventory_view'),
('role_stock_keeper', 'perm_inventory_manage');

-- Existing admin accounts keep full access under the Super Admin role
UPDATE "User" SET "roleId" = 'role_super_admin' WHERE "roleId" IS NULL;
