// lib/categoria-icons.tsx
import {
  Home, Car, UtensilsCrossed, HeartPulse, GraduationCap,
  Gamepad2, PawPrint, Plane, Zap, Phone, Shirt, Gift, Dumbbell,
  Baby, Wallet, Tag, Briefcase, TrendingUp, Coins, PiggyBank,
  ShoppingCart, Coffee, Music, Film, Wrench, CreditCard, Landmark,
  Laptop, Building2, Bed, PillBottle, Scissors, ArrowLeftRight, LucideIcon,
} from "lucide-react";

// ── Set de íconos seleccionables por el usuario ──────────────
export const ICONOS_DISPONIBLES: { key: string; icon: LucideIcon; label: string }[] = [
  { key: "home", icon: Home, label: "Hogar" },
  { key: "car", icon: Car, label: "Transporte" },
  { key: "food", icon: UtensilsCrossed, label: "Comida" },
  { key: "cart", icon: ShoppingCart, label: "Compras" },
  { key: "shirt", icon: Shirt, label: "Ropa" },
  { key: "health", icon: HeartPulse, label: "Salud" },
  { key: "education", icon: GraduationCap, label: "Educación" },
  { key: "game", icon: Gamepad2, label: "Entretenimiento" },
  { key: "film", icon: Film, label: "Streaming" },
  { key: "music", icon: Music, label: "Música" },
  { key: "pet", icon: PawPrint, label: "Mascota" },
  { key: "plane", icon: Plane, label: "Viaje" },
  { key: "zap", icon: Zap, label: "Servicios" },
  { key: "phone", icon: Phone, label: "Teléfono" },
  { key: "gift", icon: Gift, label: "Regalo" },
  { key: "gym", icon: Dumbbell, label: "Gimnasio" },
  { key: "baby", icon: Baby, label: "Hijos" },
  { key: "coffee", icon: Coffee, label: "Café" },
  { key: "wrench", icon: Wrench, label: "Mantención" },
  { key: "laptop", icon: Laptop, label: "Tecnología" },
  { key: "card", icon: CreditCard, label: "Tarjeta" },
  { key: "briefcase", icon: Briefcase, label: "Trabajo" },
  { key: "trending", icon: TrendingUp, label: "Inversión" },
  { key: "coins", icon: Coins, label: "Ingreso" },
  { key: "piggy", icon: PiggyBank, label: "Ahorro" },
  { key: "wallet", icon: Wallet, label: "Billetera" },
  { key: "bank", icon: Landmark, label: "Banco" },
  { key: "building", icon: Building2, label: "Empresa" },
  { key: "bed", icon: Bed, label: "Dormitorio" },
  { key: "pill", icon: PillBottle, label: "Remedios" },
  { key: "scissors", icon: Scissors, label: "Peluquería" },
  { key: "transfer", icon: ArrowLeftRight, label: "Transferencia" },
  { key: "tag", icon: Tag, label: "Otro" },
];

// ── Paleta de colores seleccionable ──────────────────────────
export const COLORES_DISPONIBLES: string[] = [
  "#f87171", "#fb923c", "#facc15", "#4ade80", "#34d399",
  "#22d3ee", "#60a5fa", "#818cf8", "#a78bfa", "#f472b6",
  "#fb7185", "#9ca3af",
];

function getIconByKey(key?: string | null): LucideIcon | null {
  if (!key) return null;
  return ICONOS_DISPONIBLES.find(i => i.key === key)?.icon ?? null;
}

// Cada entrada es un array de palabras clave que, si aparecen en el nombre
// de la categoría (sin importar mayúsculas/acentos), disparan ese ícono.
// Se usa solo como fallback cuando la categoría no tiene ícono/color propios.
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
  { keywords: ["ahorro", "inversion"], icon: PiggyBank, color: "#34d399" },
  { keywords: ["sueldo", "salario", "freelance", "ingreso"], icon: Coins, color: "#22c55e" },
  { keywords: ["dormitorio", "pieza", "cama"], icon: Bed, color: "#9ca3af" },
  { keywords: ["remedio", "medicamento", "farmacia"], icon: PillBottle, color: "#f472b6" },
  { keywords: ["cuota", "tarjeta", "credito"], icon: CreditCard, color: "#fb7185" },
  { keywords: ["pelo", "peluqueria", "corte", "barber"], icon: Scissors, color: "#f472b6" },
  { keywords: ["transferencia"], icon: ArrowLeftRight, color: "#9ca3af" },
];

function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // saca tildes
}

type CategoriaLike = {
  nombre: string;
  icono?: string | null;
  color?: string | null;
};

/**
 * Devuelve el ícono y color a usar para una categoría.
 * Prioridad: ícono/color elegidos manualmente por el usuario > coincidencia
 * por palabra clave en el nombre > ícono genérico (Tag, gris).
 *
 * Acepta también un string suelto (el nombre) para mantener compatibilidad
 * con llamadas antiguas.
 */
export function getIconoCategoria(categoria: CategoriaLike | string): { Icon: LucideIcon; color: string } {
  const cat: CategoriaLike = typeof categoria === "string" ? { nombre: categoria } : categoria;

  const iconoManual = getIconByKey(cat.icono);
  if (iconoManual && cat.color) {
    return { Icon: iconoManual, color: cat.color };
  }

  const nombreNorm = normalizar(cat.nombre ?? "");
  const porPalabraClave = mapaIconos.find(entrada =>
    entrada.keywords.some(k => nombreNorm.includes(k))
  );

  if (iconoManual) {
    return { Icon: iconoManual, color: cat.color ?? porPalabraClave?.color ?? "#9ca3af" };
  }
  if (cat.color && porPalabraClave) {
    return { Icon: porPalabraClave.icon, color: cat.color };
  }
  if (porPalabraClave) {
    return { Icon: porPalabraClave.icon, color: porPalabraClave.color };
  }
  return { Icon: Tag, color: cat.color ?? "#9ca3af" }; // fallback
}
