// scripts/seed-keywords.ts
import { prisma } from "@/lib/prisma";
import { TipoMovimiento } from "@prisma/client";

async function main() {
  const updates: { nombre: string; tipo: TipoMovimiento; palabrasClave: string[] }[] = [
    // GASTOS
    { nombre: "Alimentación", tipo: TipoMovimiento.GASTO, palabrasClave: ["mc donalds", "kfc", "subway", "sabor del negro", "lider", "spid"] },
    { nombre: "Transporte", tipo: TipoMovimiento.GASTO, palabrasClave: ["uber", "mt aut", "autopista", "point 24h"] },
    { nombre: "Bencina", tipo: TipoMovimiento.GASTO, palabrasClave: ["copec", "shell", "petrobras", "terpel"] },
    { nombre: "Streaming", tipo: TipoMovimiento.GASTO, palabrasClave: ["apple.com", "netflix", "spotify", "hbo", "disney"] },
    { nombre: "Entretenimiento", tipo: TipoMovimiento.GASTO, palabrasClave: ["betano"] },
    { nombre: "Remedios", tipo: TipoMovimiento.GASTO, palabrasClave: ["farmacia", "cruz verde", "salcobrand", "ahumada"] },
    // "Salud" queda sin keywords por ahora para no chocar con Remedios — la usas manual

    // INGRESOS
    { nombre: "Sueldo", tipo: TipoMovimiento.INGRESO, palabrasClave: ["remuneracion"] },
  ];

  for (const u of updates) {
    const result = await prisma.categoria.updateMany({
      where: { nombre: u.nombre, tipo: u.tipo },
      data: { palabrasClave: u.palabrasClave },
    });
    console.log(`${u.nombre} (${u.tipo}): ${result.count} actualizada(s)`);
  }
}

main().then(() => process.exit(0));