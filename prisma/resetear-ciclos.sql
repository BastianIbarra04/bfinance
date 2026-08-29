-- Borra todos los ciclos para empezar de cero. No borra ningún movimiento:
-- por el onDelete: SetNull del schema, los movimientos que tenían un ciclo
-- asignado simplemente quedan con cicloId = null, listos para "Recalcular".
--
-- Córrelo en el SQL Editor de Supabase, o con:
-- npx prisma db execute --file prisma/resetear-ciclos.sql --schema prisma/schema.prisma

DELETE FROM "Ciclo";
