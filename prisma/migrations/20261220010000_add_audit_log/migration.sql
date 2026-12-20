-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "actorName" VARCHAR(100) NOT NULL,
    "actorUsername" VARCHAR(64) NOT NULL,
    "action" VARCHAR(64) NOT NULL,
    "entityType" VARCHAR(40) NOT NULL,
    "entityId" VARCHAR(64),
    "summary" VARCHAR(300) NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "AuditLog_action_createdAt_idx" ON "AuditLog"("action", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType", "entityId");

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Seed the audit log permission (mirrors src/shared/lib/permissions.ts)
INSERT INTO "Permission" ("id", "key", "group", "label", "description", "sortOrder", "updatedAt") VALUES
('perm_audit_view', 'audit.view', 'Access', 'View audit log', 'Review who changed users, roles, orders, stock, and catalog settings.', 18, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;

-- Super Admin keeps full access; other roles stay as they are.
INSERT INTO "RolePermission" ("roleId", "permissionId")
SELECT "Role"."id", "Permission"."id"
FROM "Role", "Permission"
WHERE "Role"."slug" = 'super-admin' AND "Permission"."key" = 'audit.view'
ON CONFLICT ("roleId", "permissionId") DO NOTHING;
