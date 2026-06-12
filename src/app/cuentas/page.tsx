import { prisma } from "@/lib/prisma";
import CuentasList from "@/components/cuentas/CuentasList";

export default async function Cuentas() {
  const cuentas = await prisma.cuenta.findMany({
    orderBy: { createdAt: "asc" },
    include: { movimientos: true },
  });

  const cuentasConSaldo = cuentas.map(c => {
    const saldoMovimientos = c.movimientos.reduce((acc: number, m) => {
      return m.tipo === "INGRESO" ? acc + m.monto : acc - m.monto;
    }, 0);
    return {
      ...c,
      saldoActual: c.saldoInicial + saldoMovimientos,
    };
  });

  const saldoTotal = cuentasConSaldo.reduce((acc: number, c) => acc + c.saldoActual, 0);

  return (
    <div className="flex flex-col gap-4 p-4 max-w-sm mx-auto">
      <CuentasList cuentas={cuentasConSaldo} saldoTotal={saldoTotal} />
    </div>
  );
}