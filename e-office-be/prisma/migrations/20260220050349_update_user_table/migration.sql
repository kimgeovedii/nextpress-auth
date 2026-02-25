/*
  Warnings:

  - A unique constraint covering the columns `[nik]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `bod_minus` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `golongan` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `is_kontrak` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `jabatan` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `job_grade` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nama` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nik` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `person_grade` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status_karyawan` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unit_kerja` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "bod_minus" INTEGER NOT NULL,
ADD COLUMN     "golongan" TEXT NOT NULL,
ADD COLUMN     "is_kontrak" BOOLEAN NOT NULL,
ADD COLUMN     "jabatan" TEXT NOT NULL,
ADD COLUMN     "job_grade" TEXT NOT NULL,
ADD COLUMN     "nama" TEXT NOT NULL,
ADD COLUMN     "nik" TEXT NOT NULL,
ADD COLUMN     "person_grade" TEXT NOT NULL,
ADD COLUMN     "status_karyawan" TEXT NOT NULL,
ADD COLUMN     "unit_kerja" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_nik_key" ON "User"("nik");
