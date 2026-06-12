import { prisma } from "@/lib/prisma";
import CategoriasList from "@/components/categoria/CategoriasList";

export default async function Configuracion({
  searchParams,
}: {
  searchParams: { mes?: string; tipo?: string; q?: string };
}) {



  const categorias = await prisma.categoria.findMany({
    orderBy: { nombre: "asc" },
  });

  return (
    <div className="flex flex-col gap-3 p-4 max-w-sm mx-auto">
      <CategoriasList categorias={categorias} />
    </div>
  );
}