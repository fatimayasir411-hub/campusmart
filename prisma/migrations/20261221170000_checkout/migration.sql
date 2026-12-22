-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CASH_ON_PICKUP', 'CASH_ON_DELIVERY');

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "address" TEXT,
ADD COLUMN     "fullName" TEXT,
ADD COLUMN     "note" TEXT,
ADD COLUMN     "paymentMethod" "PaymentMethod",
ADD COLUMN     "phone" TEXT;
