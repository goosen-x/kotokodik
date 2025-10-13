/*
  Warnings:

  - You are about to drop the column `stripePriceId` on the `Subscription` table. All the data in the column will be lost.
  - You are about to drop the column `stripeSubscriptionId` on the `Subscription` table. All the data in the column will be lost.
  - You are about to drop the column `stripeCustomerId` on the `User` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "public"."Subscription_stripeSubscriptionId_key";

-- DropIndex
DROP INDEX "public"."User_stripeCustomerId_key";

-- AlterTable
ALTER TABLE "Subscription" DROP COLUMN "stripePriceId",
DROP COLUMN "stripeSubscriptionId";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "stripeCustomerId";
