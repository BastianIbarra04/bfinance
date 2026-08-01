// lib/categoria-icons.tsx
import {
  Home, Car, UtensilsCrossed, HeartPulse, GraduationCap,
  Gamepad2, PawPrint, Plane, Zap, Phone, Shirt, Gift, Dumbbell,
  Baby, Wallet, Tag, LucideIcon
} from "lucide-react";

// Cada entrada es un array de palabras clave que, si aparecen en el nombre
// de la categoría (sin importar mayúsculas/acentos), disparan ese ícono.
const mapaIconos: { keywords: string[]; icon: LucideIcon; color: string }[] = [
  { keywords: ["arriendo", "hipoteca", "vivienda", "casa", "hogar"], icon: Home, color: "#f87171" },
  { keywords: ["auto", "bencina", "transporte", "uber", "taxi", "metro", "bus"], icon: Car, color: "#60a5fa" },
  { keywords: ["comida", "super", "supermercado", "restaurant", "delivery"], icon: UtensilsCrossed, color: "#fb923c" },
  { keywords: ["ropa", "vestuario"], icon: Shirt, color: "#818cf8" },
  { keywords: ["salud", "doctor", "farmacia", "medico"], icon: HeartPulse, color: "#f472b6" },
  { keywords: ["educacion", "estudio", "colegio", "universidad", "curso"], icon: GraduationCap, color: "#34d399" },
  { keywords: ["entretenimiento", "streaming", "cine", "juego", "ocio"], icon: Gamepad2, color: "#a78bfa" },
  { keywords: ["mascota", "perro", "gato", "veterinario"], icon: PawPrint, color: "#fbbf24" },
  { keywords: ["viaje", "vacaciones", "vuelo"], icon: Plane, color: "#38bdf8" },
  { keywords: ["luz", "agua", "gas", "cuenta", "servicio"], icon: Zap, color: "#facc15" },
  { keywords: ["telefono", "celular", "internet", "plan"], icon: Phone, color: "#4ade80" },
  { keywords: ["regalo"], icon: Gift, color: "#fb7185" },
  { keywords: ["gimnasio", "deporte"], icon: Dumbbell, color: "#f97316" },
  { keywords: ["hijo", "hija", "niño", "bebe"], icon: Baby, color: "#c084fc" },
  { keywords: ["ahorro", "inversion"], icon: Wallet, color: "#22c55e" },
];

function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // saca tildes
}

export function getIconoCategoria(nombre: string): { Icon: LucideIcon; color: string } {
  const nombreNorm = normalizar(nombre);
  for (const entrada of mapaIconos) {
    if (entrada.keywords.some(k => nombreNorm.includes(k))) {
      return { Icon: entrada.icon, color: entrada.color };
    }
  }
  return { Icon: Tag, color: "#9ca3af" }; // fallback
}