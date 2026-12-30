-- CreateTable: StoreSetting (singleton store configuration for Admin Pengaturan)
CREATE TABLE "StoreSetting" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "storeName" TEXT NOT NULL DEFAULT 'CoffeeTime',
    "storeEmail" TEXT,
    "storePhone" TEXT,
    "storeAddress" TEXT,
    "notifyNewOrder" BOOLEAN NOT NULL DEFAULT true,
    "notifyLowStock" BOOLEAN NOT NULL DEFAULT true,
    "notifyWeeklyReport" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreSetting_pkey" PRIMARY KEY ("id")
);

INSERT INTO "StoreSetting" ("id", "storeName", "notifyNewOrder", "notifyLowStock", "notifyWeeklyReport", "updatedAt")
VALUES ('default', 'CoffeeTime', true, true, false, NOW())
ON CONFLICT ("id") DO NOTHING;
