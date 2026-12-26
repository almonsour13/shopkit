-- DropForeignKey
ALTER TABLE "RolePermission" DROP CONSTRAINT "RolePermission_roleId_fkey";

-- DropForeignKey
ALTER TABLE "RolePermission" DROP CONSTRAINT "RolePermission_permissionId_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_roleId_fkey";

-- DropIndex
DROP INDEX "Permission_key_key";

-- DropIndex
DROP INDEX "Permission_sortOrder_idx";

-- DropIndex
DROP INDEX "Role_slug_key";

-- DropIndex
DROP INDEX "Role_name_key";

-- DropIndex
DROP INDEX "RolePermission_permissionId_idx";

-- DropIndex
DROP INDEX "User_roleId_idx";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "roleId";

-- DropTable
DROP TABLE "RolePermission";

-- DropTable
DROP TABLE "Permission";

-- DropTable
DROP TABLE "Role";
