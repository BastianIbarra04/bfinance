"use client";

import { usePathname, useRouter } from "next/navigation";
import { Home, BarChart2, WalletCards, CreditCard, Settings2 } from "lucide-react";
import { useTransition, useState } from "react";

const navItems = [
  { href: "/",              icon: Home,          label: "Inicio" },
  { href: "/movimientos",   icon: BarChart2,      label: "Movimientos" },
  { href: "/cuentas",       icon: WalletCards, label: "Cuentas" },
  { href: "/cuotas", icon: CreditCard,         label: "Cuotas" },
  { href: "/configuracion", icon: Settings2,         label: "Categorias" },

];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  function navegar(href: string) {
    setPendingHref(href);
    startTransition(() => {
      router.push(href);
    });
  }

  // cuando termina la navegación, limpia el pendingHref
  const activeHref = isPending ? pendingHref : pathname;

  return (
    <nav className="fixed bottom-6 z-100 left-1/2 -translate-x-1/2 flex items-center gap-0.5
      bg-white/25 backdrop-blur-xl saturate-150
      border border-white/55 rounded-[28px] px-2 py-1.5
      shadow-[0_8px_32px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.6)]">

      {navItems.map(({ href, icon: Icon, label }) => (
        <button
          key={href}
          onClick={() => navegar(href)}
          className={`flex flex-col items-center gap-1 px-4 py-2 rounded-[22px]
            text-[11px] transition-all duration-200 min-w-[60px]
            ${activeHref === href
              ? "bg-white/55 text-gray-900 shadow-[0_2px_12px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.8)]"
              : "text-gray-500 hover:bg-white/35"
            }`}
        >
          <Icon size={20} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}