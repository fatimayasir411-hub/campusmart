-- AlterEnum
ALTER TYPE "PaymentMethod" ADD VALUE 'MOBILE_WALLET';

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "location" TEXT;
