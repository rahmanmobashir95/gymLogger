"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Activity, ClipboardList, Dumbbell, BarChart2, Settings } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion } from "framer-motion";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const tabs = [
  { name: "Workout", href: "/", icon: Activity },
  { name: "Templates", href: "/templates", icon: ClipboardList },
  { name: "Movements", href: "/movements", icon: Dumbbell },
  { name: "History", href: "/history", icon: BarChart2 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export const BottomNav = () => {
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient || !pathname || pathname === "/login") return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex flex-col items-center pointer-events-none">
      <div className="w-full max-w-lg bg-glass-bg backdrop-blur-xl border-t border-border flex items-center justify-around px-2 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pointer-events-auto shadow-lg">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          const Icon = tab.icon;

          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-1 group transition-all duration-200",
                isActive ? "text-accent" : "text-text-tertiary hover:text-accent/70"
              )}
            >
              <motion.div 
                className="relative"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Icon className={cn("w-6 h-6 transition-all duration-300", isActive ? "drop-shadow-glow scale-110" : "opacity-70 group-hover:opacity-100")} />
                {isActive && (
                   <motion.div 
                    layoutId="activeTab"
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_8px_rgba(var(--accent-rgb),0.6)]" 
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                   />
                )}
              </motion.div>
              <span className={cn(
                "uppercase font-bold tracking-tighter text-[10px] transition-all",
                isActive ? "opacity-100 translate-y-0" : "opacity-60 group-hover:opacity-100"
              )}>
                {tab.name}
              </span>
            </Link>
          );
        })}
      </div>
      {/* iOS Home Indicator Spacer */}
      <div className="h-[env(safe-area-inset-bottom)] bg-glass-bg w-full max-w-lg -mt-[1px]" />
    </nav>
  );
};
