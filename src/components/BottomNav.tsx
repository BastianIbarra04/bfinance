"use client";

import { usePathname, useRouter } from "next/navigation";
import { Home, BarChart2, WalletCards, CreditCard, Settings2 } from "lucide-react";
import { useTransition, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { href: "/",              icon: Home },
  { href: "/movimientos",   icon: BarChart2 },
  { href: "/cuentas",       icon: WalletCards },
  { href: "/cuotas",        icon: CreditCard },
  { href: "/configuracion", icon: Settings2 },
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

  const activeHref = isPending ? pendingHref : pathname;

  return (
    <nav className="fixed bottom-6 z-100 left-1/2 -translate-x-1/2 flex items-center gap-0.5
      bg-white/25 backdrop-blur-xl saturate-150
      border border-white/55 rounded-[28px] px-2 py-1.5
      shadow-[0_8px_32px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.6)]">

      {navItems.map(({ href, icon: Icon }) => {
        const isActive = activeHref === href;
        return (
          <motion.button
            key={href}
            onClick={() => navegar(href)}
            whileTap={{ scale: 0.88 }}
            className={`relative flex flex-col items-center gap-1 px-4 py-2 rounded-[22px]
              text-[11px] min-w-[60px]
              ${isActive ? "text-gray-900" : "text-gray-500"}`}
          >
            {isActive && (
              <motion.div
                layoutId="nav-active-pill"
                className="absolute inset-0 bg-white/55 rounded-[22px]
                  shadow-[0_2px_12px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.8)]"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative z-10">
              <Icon size={20} />
            </span>
          </motion.button>
        );
      })}
    </nav>
  );
}