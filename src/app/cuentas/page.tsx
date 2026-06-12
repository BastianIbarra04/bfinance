import { prisma } from "@/lib/prisma";
import CuentasList from "@/components/cuentas/CuentasList";

export default async function Cuentas() {
  const cuentas = await prisma.cuenta.findMany({
    orderBy: { createdAt: "asc" },
  });

  const saldoTotal = cuentas.reduce((acc, c) => acc + c.saldoActual, 0);

  return (
    <div className="flex flex-col gap-4 p-4 max-w-sm mx-auto">
      <CuentasList cuentas={cuentas} saldoTotal={saldoTotal} />
    </div>
  );
}