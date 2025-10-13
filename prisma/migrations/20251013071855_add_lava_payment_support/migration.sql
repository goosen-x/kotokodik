/*
  Warnings:

  - A unique constraint covering the columns `[lavaSubscriptionId]` on the table `Subscription` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "SubscriptionPlan" AS ENUM ('MONTHLY', 'YEARLY');

-- CreateEnum
CREATE TYPE "InvoiceType" AS ENUM ('payment', 'recurring');

-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('pending', 'success', 'fail', 'expired');

-- CreateEnum
CREATE TYPE "ProductType" AS ENUM ('MONTHLY_SUBSCRIPTION', 'YEARLY_SUBSCRIPTION');

-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN     "amount" DECIMAL(10,2),
ADD COLUMN     "currency" TEXT DEFAULT 'RUB',
ADD COLUMN     "lavaSubscriptionId" TEXT,
ADD COLUMN     "plan" "SubscriptionPlan";

-- CreateTable
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lavaInvoiceId" TEXT NOT NULL,
    "type" "InvoiceType" NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'RUB',
    "status" "InvoiceStatus" NOT NULL,
    "productType" "ProductType" NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_lavaInvoiceId_key" ON "Invoice"("lavaInvoiceId");

-- CreateIndex
CREATE INDEX "Invoice_userId_idx" ON "Invoice"("userId");

-- CreateIndex
CREATE INDEX "Invoice_lavaInvoiceId_idx" ON "Invoice"("lavaInvoiceId");

-- CreateIndex
CREATE UNIQUE INDEX "Subscription_lavaSubscriptionId_key" ON "Subscription"("lavaSubscriptionId");

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
