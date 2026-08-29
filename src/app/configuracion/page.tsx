import Link from "next/link";
import { RefreshCw, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import CategoriasList from "@/components/categoria/CategoriasList";
import BotonNotificaciones from "@/components/categoria/BotonNotificaciones";

export default async function Configuracion() {
  const categorias = await prisma.categoria.findMany({
    orderBy: { nombre: "asc" },
  });

  return (
    <div className="flex flex-col gap-3 p-4 max-w-sm mx-auto">
      <BotonNotificaciones />

      <Link
        href="/ciclos"
        className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3"
      >
        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
          <RefreshCw className="w-4 h-4 text-gray-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900">Ciclos financieros</p>
          <p className="text-xs text-gray-500">Renombrar y recalcular tus ciclos</p>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
      </Link>

      <CategoriasList categorias={categorias} />
    </div>
  );
}