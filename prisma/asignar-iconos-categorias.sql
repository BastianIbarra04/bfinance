-- Asigna ícono y color a las categorías existentes.
-- Corre esto una sola vez en el SQL Editor de Supabase (o con
-- `npx prisma db execute --file prisma/asignar-iconos-categorias.sql --schema prisma/schema.prisma`)
-- DESPUÉS de aplicar la migración que agrega las columnas icono/color.

-- Gastos
UPDATE "Categoria" SET icono = 'piggy',    color = '#34d399' WHERE nombre = 'Ahorro'          AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'food',     color = '#fb923c' WHERE nombre = 'Alimentación'    AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'car',      color = '#60a5fa' WHERE nombre = 'Bencina'         AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'card',     color = '#fb7185' WHERE nombre = 'Cuotas'          AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'bed',      color = '#818cf8' WHERE nombre = 'Dormitorio'      AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'game',     color = '#a78bfa' WHERE nombre = 'Entretenimiento' AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'pill',     color = '#f472b6' WHERE nombre = 'Remedios'        AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'shirt',    color = '#f87171' WHERE nombre = 'Ropa'            AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'health',   color = '#ec4899' WHERE nombre = 'Salud'           AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'zap',      color = '#facc15' WHERE nombre = 'Servicios'       AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'film',     color = '#22d3ee' WHERE nombre = 'Streaming'       AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'transfer', color = '#9ca3af' WHERE nombre = 'Transferencias'  AND tipo = 'GASTO';
UPDATE "Categoria" SET icono = 'car',      color = '#3b82f6' WHERE nombre = 'Transporte'      AND tipo = 'GASTO';

-- Ingresos
UPDATE "Categoria" SET icono = 'scissors', color = '#f472b6' WHERE nombre = 'Corte de pelo'      AND tipo = 'INGRESO';
UPDATE "Categoria" SET icono = 'tag',      color = '#9ca3af' WHERE nombre = 'Otros'               AND tipo = 'INGRESO';
UPDATE "Categoria" SET icono = 'coins',    color = '#4ade80' WHERE nombre = 'Sueldo'              AND tipo = 'INGRESO';
UPDATE "Categoria" SET icono = 'transfer', color = '#34d399' WHERE nombre = 'Transferencia mama'  AND tipo = 'INGRESO';
UPDATE "Categoria" SET icono = 'transfer', color = '#60a5fa' WHERE nombre = 'Transferencia tata'  AND tipo = 'INGRESO';
