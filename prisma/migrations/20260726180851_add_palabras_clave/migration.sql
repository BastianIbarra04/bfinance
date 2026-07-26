-- AlterTable
ALTER TABLE "Categoria" ADD COLUMN     "palabrasClave" TEXT[] DEFAULT ARRAY[]::TEXT[];
