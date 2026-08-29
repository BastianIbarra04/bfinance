import { obtenerCiclos } from "@/app/actions/ciclos";
import CiclosList from "@/components/ciclos/CiclosList";

export default async function Ciclos() {
  const ciclos = await obtenerCiclos();

  return (
    <div className="flex flex-col gap-3 p-4 max-w-sm mx-auto">
      <CiclosList ciclos={ciclos} />
    </div>
  );
}
