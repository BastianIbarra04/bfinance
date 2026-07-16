"use client";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORES = [
  "#6366f1", // índigo
  "#f97316", // naranja
  "#10b981", // esmeralda
  "#ec4899", // rosa
  "#0ea5e9", // celeste
  "#f59e0b", // ámbar
  "#8b5cf6", // violeta
  "#14b8a6", // teal
];

export default function GraficoGastos({ data }: { data: { name: string; value: number }[] }) {
  const fmt = (n: number) => `$${n.toLocaleString("es-CL")}`;

  return (
    <ResponsiveContainer width="100%" height={270}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORES[i % COLORES.length]} stroke="#fff" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => fmt(Number(value))}
          contentStyle={{
            borderRadius: "12px",
            border: "1px solid #f3f4f6",
            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
            fontSize: "13px",
          }}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value) => <span className="text-xs text-gray-600">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}