-- CreateEnum
CREATE TYPE "TipoNotificacion" AS ENUM ('PRESUPUESTO_CERCA', 'PRESUPUESTO_SUPERADO', 'RESUMEN_SEMANAL', 'RESUMEN_CICLO', 'MOVIMIENTO');

-- CreateTable
CREATE TABLE "Notificacion" (
    "id" TEXT NOT NULL,
    "tipo" "TipoNotificacion" NOT NULL,
    "titulo" TEXT NOT NULL,
    "cuerpo" TEXT NOT NULL,
    "leida" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notificacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notificacion_createdAt_idx" ON "Notificacion"("createdAt");
