-- CreateTable
CREATE TABLE "public"."devices" (
    "uuid" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "sn" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "devices_pkey" PRIMARY KEY ("uuid")
);

-- CreateTable
CREATE TABLE "public"."heartbeats" (
    "id" TEXT NOT NULL,
    "cpuPercent" DOUBLE PRECISION NOT NULL,
    "ramPercent" DOUBLE PRECISION NOT NULL,
    "diskFreePct" DOUBLE PRECISION NOT NULL,
    "temperature" DOUBLE PRECISION NOT NULL,
    "dnsLatencyMs" DOUBLE PRECISION NOT NULL,
    "connectivity" INTEGER NOT NULL,
    "bootTimestamp" TIMESTAMP(3) NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deviceId" TEXT NOT NULL,

    CONSTRAINT "heartbeats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "devices_sn_key" ON "public"."devices"("sn");

-- AddForeignKey
ALTER TABLE "public"."devices" ADD CONSTRAINT "devices_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."heartbeats" ADD CONSTRAINT "heartbeats_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "public"."devices"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
