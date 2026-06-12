'use client';

function saludo() {
  const hora = new Date().getHours();
  if (hora < 12) return "Buenos días";
  if (hora < 19) return "Buenas tardes";
  return "Buenas noches";
}

export default function Saludo() {
  return (
    <div className="flex flex-col gap-2 p-4 max-w-sm mx-auto">
      <p className="text-sm text-gray-500">{saludo()}</p>
      <p className="text-lg font-medium">Bastian Gianny</p>
    </div>
  );
}