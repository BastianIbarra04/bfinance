import { prisma } from "@/lib/prisma";
import CuotasList from "@/components/cuotas/CuotasList";

export default async function Cuotas() {
  const deudas = await prisma.deuda.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-4 p-4 max-w-sm mx-auto">
      <CuotasList deudas={deudas} />
    </div>
  );
}