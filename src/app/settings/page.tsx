"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";
import { useTheme } from "@/contexts/ThemeContext";
import { getWorkouts } from "@/lib/firestore";
import { LogOut, Sun, Moon, Monitor, Scale, Download, User, Database, Palette, ChevronRight, Info } from "lucide-react";
import { useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { seedDefaultData } from "@/lib/firestore";
import { DEFAULT_MOVEMENTS, DEFAULT_TEMPLATES, DEMO_WORKOUTS } from "@/lib/defaultData";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { settings, updateSettings } = useSettings();
  const { theme, setTheme } = useTheme();
  const [exporting, setExporting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState(false);

  const handleExportCSV = async () => {
    if (!user) return;
    setExporting(true);
    const workouts = await getWorkouts(user.uid);
    
    let csvContent = "Date,Movement,Weight,Unit,Reps,Notes\n";
    workouts.forEach(w => {
      w.entries.forEach(e => {
        csvContent += `${w.date},"${e.movementName}",${e.weight || 0},${e.unit},${e.reps || 0},"${e.notes || ""}"\n`;
      });
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = format(new Date(), "yyyy-MM-dd");
    link.href = url;
    link.setAttribute("download", `gym-log-${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setExporting(false);
  };

  const handleSeedDemoData = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await seedDefaultData(user.uid, DEFAULT_MOVEMENTS, DEFAULT_TEMPLATES, DEMO_WORKOUTS);
      setSeedSuccess(true);
      setTimeout(() => setSeedSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to seed demo data", err);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6 pt-4 animate-fade-in relative min-h-[calc(100vh-8rem)]">
      <div className="flex flex-col gap-1 -ml-1">
         <h1 className="text-3xl font-bold tracking-tighter">Your Settings</h1>
         <p className="text-text-tertiary font-bold uppercase tracking-widest text-[10px] ml-1">
            Personalize your experience
         </p>
      </div>

      {/* Profile */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-tertiary pl-1 flex items-center gap-2">
           <User className="w-3 h-3" /> Account
        </h2>
        <div className="card-depth p-5 flex items-center justify-between shadow-md">
           <div className="flex flex-col gap-1">
              <span className="font-bold tracking-tight text-lg leading-none">{user?.displayName || "Gym User"}</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-text-tertiary">{user?.email}</span>
           </div>
           <button 
             onClick={() => logout()}
             className="bg-danger/10 text-danger px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-danger hover:text-white transition-all active:scale-95"
           >
             Log Out
           </button>
        </div>
      </div>

      {/* Appearance */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-tertiary pl-1 flex items-center gap-2">
           <Palette className="w-3 h-3" /> Appearance
        </h2>
        <div className="card-depth p-4 shadow-md bg-bg-secondary grid grid-cols-3 gap-2">
            {[
              { id: 'light', icon: Sun, label: 'Light' },
              { id: 'dark', icon: Moon, label: 'Dark' },
              { id: 'system', icon: Monitor, label: 'Auto' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => { updateSettings({ theme: t.id as any }); setTheme(t.id as any); }}
                className={cn("relative flex flex-col items-center gap-2 p-3 rounded-2xl transition-all active:scale-95 group", 
                  settings.theme === t.id ? "text-accent" : "text-text-tertiary"
                )}
              >
                {settings.theme === t.id && (
                  <motion.div
                    layoutId="theme-active"
                    className="absolute inset-0 bg-bg-accent ring-1 ring-accent/20 shadow-md rounded-2xl"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <motion.div
                  className="z-10 relative"
                  whileHover={{ rotate: t.id === 'light' ? 90 : 15 }}
                  whileTap={{ scale: 0.8 }}
                >
                  <t.icon className="w-5 h-5" />
                </motion.div>
                <span className="z-10 relative text-[10px] font-bold uppercase tracking-widest leading-none">{t.label}</span>
              </button>
            ))}
        </div>
      </div>

      {/* Units */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-tertiary pl-1 flex items-center gap-2">
           <Scale className="w-3 h-3" /> Weight Unit
        </h2>
        <div className="card-depth p-4 shadow-md bg-bg-secondary grid grid-cols-2 gap-2">
           {[
             { id: 'kg', label: 'Kilograms' },
             { id: 'lbs', label: 'Pounds' }
           ].map(u => (
             <button
               key={u.id}
               onClick={() => updateSettings({ unit: u.id as any })}
               className={cn("flex flex-col items-center gap-2 p-4 rounded-2xl transition-all active:scale-95 font-bold uppercase tracking-widest text-[10px]", 
                 settings.unit === u.id ? "bg-bg-accent text-accent ring-1 ring-accent/20 shadow-md" : "hover:bg-bg-tertiary text-text-tertiary"
               )}
             >
               {u.label}
             </button>
           ))}
        </div>
      </div>

      {/* Data */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-tertiary pl-1 flex items-center gap-2">
           <Database className="w-3 h-3" /> Data Management
        </h2>
        <div className="card-depth shadow-md">
            <button 
              onClick={handleExportCSV}
              disabled={exporting}
              className="w-full p-5 flex items-center justify-between text-left group active:bg-bg-accent transition-all rounded-2xl"
            >
               <div className="flex items-center gap-4">
                  <motion.div 
                    whileHover={{ scale: 1.1, rotate: -5 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-10 h-10 bg-bg-tertiary rounded-xl flex items-center justify-center text-accent ring-1 ring-accent/10 shadow-sm"
                  >
                     <Download className="w-5 h-5" />
                  </motion.div>
                  <div className="flex flex-col gap-0.5">
                     <span className="font-bold tracking-tight text-lg leading-none">Export All Data</span>
                     <span className="text-[10px] uppercase font-bold tracking-widest text-text-tertiary">Download as CSV format</span>
                  </div>
               </div>
               <motion.div
                 whileHover={{ x: 4 }}
                 transition={{ repeat: Infinity, repeatType: "reverse", duration: 0.6 }}
               >
                 <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors" />
               </motion.div>
            </button>
        </div>
      </div>

      {/* Demo Section */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-tertiary pl-1 flex items-center gap-2">
           <Info className="w-3 h-3" /> System Helpers
        </h2>
        <div className="card-depth shadow-md">
            <button 
              onClick={handleSeedDemoData}
              disabled={seeding || seedSuccess}
              className="w-full p-5 flex items-center justify-between text-left group active:bg-bg-accent transition-all rounded-2xl"
            >
               <div className="flex items-center gap-4">
                  <motion.div 
                    animate={seeding ? { rotate: 360 } : {}}
                    transition={seeding ? { repeat: Infinity, duration: 2, ease: "linear" } : {}}
                    className={cn("w-10 h-10 rounded-xl flex items-center justify-center ring-1 shadow-sm", 
                      seedSuccess ? "bg-success/10 text-success ring-success/10" : "bg-bg-tertiary text-accent ring-accent/10"
                    )}
                  >
                     <Database className="w-5 h-5" />
                  </motion.div>
                  <div className="flex flex-col gap-0.5">
                     <span className="font-bold tracking-tight text-lg leading-none">
                       {seeding ? "Seeding..." : seedSuccess ? "Demo Data Seeded!" : "Seed Demo Data"}
                     </span>
                     <span className="text-[10px] uppercase font-bold tracking-widest text-text-tertiary">
                       {seedSuccess ? "Refresh pages to see changes" : "Initialize sample movements & history"}
                     </span>
                  </div>
               </div>
               {!seeding && !seedSuccess && (
                 <motion.div
                   whileHover={{ x: 4 }}
                   className="text-text-tertiary group-hover:text-accent transition-colors"
                 >
                   <ChevronRight className="w-4 h-4" />
                 </motion.div>
               )}
            </button>
        </div>
      </div>

      <div className="pt-8 pb-12 flex flex-col items-center gap-2 text-center opacity-40">
         <div className="flex items-center gap-2">
            <Info className="w-3 h-3" />
            <span className="text-[10px] uppercase tracking-widest font-bold">Gym Logger v1.0.0</span>
         </div>
         <p className="text-[10px] uppercase tracking-widest font-black leading-relaxed">
            Built with Next.js & Firebase<br/>
            Engineered for minimalist perfection
         </p>
      </div>
    </div>
  );
}
