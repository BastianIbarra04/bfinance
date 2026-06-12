import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.categoria.createMany({
    data: [
      { nombre: "Alimentación",    tipo: "GASTO",   limiteMensual: null },
      { nombre: "Transporte",      tipo: "GASTO",   limiteMensual: null  },
      { nombre: "Entretenimiento", tipo: "GASTO",   limiteMensual: null  },
      { nombre: "Salud",           tipo: "GASTO",   limiteMensual: null  },
      { nombre: "Educación",       tipo: "GASTO",   limiteMensual: null  },
      { nombre: "Ropa",            tipo: "GASTO",   limiteMensual: null  },
      { nombre: "Servicios",       tipo: "GASTO",   limiteMensual: null  },
      { nombre: "Sueldo",          tipo: "INGRESO", limiteMensual: null   },
      { nombre: "Freelance",       tipo: "INGRESO", limiteMensual: null   },
    ],
    skipDuplicates: true,
  });

  console.log("✅ Categorías cargadas");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());