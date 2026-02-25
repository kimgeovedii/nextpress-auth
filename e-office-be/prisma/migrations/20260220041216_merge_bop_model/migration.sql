/*
  Warnings:

  - You are about to drop the column `komponenBopId` on the `BOP` table. All the data in the column will be lost.
  - You are about to drop the `KomponenBOP` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `jenisBiayaId` to the `BOP` table without a default value. This is not possible if the table is not empty.
  - Added the required column `komponenBiayaId` to the `BOP` table without a default value. This is not possible if the table is not empty.
  - Added the required column `uraianBiayaId` to the `BOP` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "BOP" DROP CONSTRAINT "BOP_komponenBopId_fkey";

-- DropForeignKey
ALTER TABLE "KomponenBOP" DROP CONSTRAINT "KomponenBOP_jenisBiayaId_fkey";

-- DropForeignKey
ALTER TABLE "KomponenBOP" DROP CONSTRAINT "KomponenBOP_komponenBiayaId_fkey";

-- DropForeignKey
ALTER TABLE "KomponenBOP" DROP CONSTRAINT "KomponenBOP_uraianBiayaId_fkey";

-- AlterTable
ALTER TABLE "BOP" DROP COLUMN "komponenBopId",
ADD COLUMN     "jenisBiayaId" TEXT NOT NULL,
ADD COLUMN     "komponenBiayaId" TEXT NOT NULL,
ADD COLUMN     "uraianBiayaId" TEXT NOT NULL;

-- DropTable
DROP TABLE "KomponenBOP";

-- AddForeignKey
ALTER TABLE "BOP" ADD CONSTRAINT "BOP_komponenBiayaId_fkey" FOREIGN KEY ("komponenBiayaId") REFERENCES "KomponenBiaya"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BOP" ADD CONSTRAINT "BOP_jenisBiayaId_fkey" FOREIGN KEY ("jenisBiayaId") REFERENCES "JenisBiaya"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BOP" ADD CONSTRAINT "BOP_uraianBiayaId_fkey" FOREIGN KEY ("uraianBiayaId") REFERENCES "UraianBiaya"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
