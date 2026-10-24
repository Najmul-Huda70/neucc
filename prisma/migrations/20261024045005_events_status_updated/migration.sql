/*
  Warnings:

  - The values [CANCELLED,COMPLETED] on the enum `EventStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `contactPerson` on the `sponsors` table. All the data in the column will be lost.
  - You are about to drop the column `email` on the `sponsors` table. All the data in the column will be lost.
  - You are about to drop the column `phone` on the `sponsors` table. All the data in the column will be lost.
  - Made the column `startDate` on table `events` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "messageRole" AS ENUM ('CHAIRMAN', 'ADVISOR');

-- AlterEnum
BEGIN;
CREATE TYPE "EventStatus_new" AS ENUM ('DRAFT', 'PUBLISHED');
ALTER TABLE "public"."events" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "events" ALTER COLUMN "status" TYPE "EventStatus_new" USING ("status"::text::"EventStatus_new");
ALTER TYPE "EventStatus" RENAME TO "EventStatus_old";
ALTER TYPE "EventStatus_new" RENAME TO "EventStatus";
DROP TYPE "public"."EventStatus_old";
ALTER TABLE "events" ALTER COLUMN "status" SET DEFAULT 'DRAFT';
COMMIT;

-- AlterTable
ALTER TABLE "event_sponsors" ADD COLUMN     "contactPerson" TEXT,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "phone" TEXT;

-- AlterTable
ALTER TABLE "events" ALTER COLUMN "startDate" SET NOT NULL;

-- AlterTable
ALTER TABLE "galleries" ADD COLUMN     "isHero" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "sponsors" DROP COLUMN "contactPerson",
DROP COLUMN "email",
DROP COLUMN "phone";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "signature" TEXT;

-- CreateTable
CREATE TABLE "messages" (
    "messageId" TEXT NOT NULL,
    "role" "messageRole" NOT NULL,
    "name" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "photoUrl" TEXT,
    "displayOrder" INTEGER NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "messages_pkey" PRIMARY KEY ("messageId")
);

-- CreateTable
CREATE TABLE "system_settings" (
    "id" TEXT NOT NULL,
    "isMembershipOpen" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "notices" (
    "noticeId" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "committeeId" TEXT NOT NULL,
    "signatoryId" TEXT NOT NULL,
    "noticeUrl" TEXT,
    "isSignatoryApproved" BOOLEAN NOT NULL DEFAULT false,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notices_pkey" PRIMARY KEY ("noticeId")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_name_key" ON "categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "categories_shortName_key" ON "categories"("shortName");

-- AddForeignKey
ALTER TABLE "notices" ADD CONSTRAINT "notices_committeeId_fkey" FOREIGN KEY ("committeeId") REFERENCES "committees"("committeeId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notices" ADD CONSTRAINT "notices_shortName_fkey" FOREIGN KEY ("shortName") REFERENCES "categories"("shortName") ON DELETE CASCADE ON UPDATE CASCADE;
