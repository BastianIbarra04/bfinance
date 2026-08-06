"use client";
import { useState } from "react";
import { ICONOS_DISPONIBLES, COLORES_DISPONIBLES } from "@/lib/categoria-icons";

export default function IconColorPicker({
  nombreIcono = "icono",
  nombreColor = "color",
  iconoInicial = null,
  colorInicial = null,
}: {
  nombreIcono?: string;
  nombreColor?: string;
  iconoInicial?: string | null;
  colorInicial?: string | null;
}) {
  const [icono, setIcono] = useState<string>(iconoInicial ?? ICONOS_DISPONIBLES[0].key);
  const [color, setColor] = useState<string>(colorInicial ?? COLORES_DISPONIBLES[0]);

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name={nombreIcono} value={icono} />
      <input type="hidden" name={nombreColor} value={color} />

      <div>
        <label className="text-xs font-medium text-gray-500">Ícono</label>
        <div className="mt-1 grid grid-cols-7 gap-2 max-h-32 overflow-y-auto pr-1">
          {ICONOS_DISPONIBLES.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              type="button"
              title={label}
              onClick={() => setIcono(key)}
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all
                ${icono === key ? "border-gray-900 bg-gray-100" : "border-gray-200 bg-white"}`}
            >
              <Icon
                className="w-4 h-4"
                style={{ color: icono === key ? color : "#9ca3af" }}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-gray-500">Color</label>
        <div className="mt-1 flex flex-wrap gap-2">
          {COLORES_DISPONIBLES.map((c) => (
            <button
              key={c}
              type="button"
              title={c}
              onClick={() => setColor(c)}
              className="w-7 h-7 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: c,
                outline: color === c ? "2px solid #111827" : "none",
                outlineOffset: "2px",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
