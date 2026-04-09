"use client";

import { useAuth } from "@/contexts/AuthContext";
import { getTemplates, saveTemplate, addEntriesToWorkout } from "@/lib/firestore";
import { Template, TemplateEntry } from "@/types";
import { useState, useEffect } from "react";
import { ClipboardList, Plus, Play, Edit2, Trash2, ChevronUp, ChevronDown, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function TemplatesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeAction, setActiveAction] = useState<{ id: string, type: 'loading' | 'success' } | null>(null);

  useEffect(() => {
    if (user) {
      getTemplates(user.uid).then(t => {
        setTemplates(t);
        setLoading(false);
      });
    }
  }, [user]);

  const handleLoadTemplate = async (template: Template) => {
    if (!user) return;
    setActiveAction({ id: template.id, type: 'loading' });
    
    const today = format(new Date(), "yyyy-MM-dd");
    const entries = template.entries.map(e => ({
       ...e,
       id: Math.random().toString(36).substr(2, 9),
       createdAt: Date.now()
    }));

    await addEntriesToWorkout(user.uid, today, entries);
    setActiveAction({ id: template.id, type: 'success' });
    
    setTimeout(() => {
       setActiveAction(null);
       router.push("/");
    }, 1200);
  };

  return (
    <div className="space-y-6 pt-4 animate-fade-in relative min-h-[calc(100vh-8rem)]">
      <div className="flex flex-col gap-1 -ml-1">
         <h1 className="text-3xl font-bold tracking-tighter">Your Templates</h1>
         <p className="text-text-tertiary font-bold uppercase tracking-widest text-[10px] ml-1">
            Re-use your favorite routines
         </p>
      </div>

      <div className="flex justify-center pb-4">
        <button className="bg-accent text-text-on-accent font-bold py-3.5 px-6 rounded-2xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 group">
           <Plus className="w-5 h-5" />
           New Template
        </button>
      </div>

      {loading ? (
        <div className="space-y-4 pt-4">
           {[1,2].map(i => <div key={i} className="h-28 card-depth skeleton opacity-50" />)}
        </div>
      ) : templates.length > 0 ? (
        <div className="space-y-4">
          {templates.map(t => (
            <div key={t.id} className="card-depth overflow-hidden group hover:ring-2 hover:ring-accent/20 transition-all">
               <div className="p-5 flex items-center justify-between border-b border-border/10">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-bg-accent rounded-2xl flex items-center justify-center text-accent ring-1 ring-accent/10 shadow-sm">
                        <ClipboardList className="w-6 h-6" />
                     </div>
                     <div className="flex flex-col gap-0.5">
                        <h3 className="font-bold tracking-tight text-xl leading-none flex items-center gap-2">
                          {t.name}
                          {t.name.toLowerCase().includes("majestic") && <Sparkles className="w-3.5 h-3.5 text-warning" />}
                        </h3>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-text-tertiary">
                          {t.entries.length} exercises · {t.entries.reduce((a,b) => a + (b.reps || 0), 0)} total reps
                        </span>
                     </div>
                  </div>
                  <div className="flex items-center gap-1">
                     <button className="p-3 text-text-tertiary hover:text-accent active:scale-90 transition-all"><ChevronUp className="w-4 h-4" /></button>
                     <button className="p-3 text-text-tertiary hover:text-accent active:scale-90 transition-all"><ChevronDown className="w-4 h-4" /></button>
                  </div>
               </div>

               <div className="bg-bg-tertiary/20 p-4 flex items-center justify-between gap-4">
                  <div className="flex -space-x-1 items-center overflow-hidden flex-1 opacity-60">
                    {t.entries.slice(0, 3).map((e, idx) => (
                      <div key={idx} className="bg-bg-secondary px-2 py-1.5 rounded-lg border border-border shadow-sm text-[10px] uppercase font-black truncate max-w-[80px]">
                        {e.movementName}
                      </div>
                    ))}
                    {t.entries.length > 3 && <span className="text-[10px] font-bold text-text-tertiary pl-4">+{t.entries.length - 3} more</span>}
                  </div>
                  
                  <div className="flex gap-2">
                     <button className="p-4 text-text-tertiary hover:text-danger active:scale-90 transition-all bg-bg-secondary rounded-xl shadow-sm border border-border/50">
                        <Trash2 className="w-4 h-4" />
                     </button>
                     <button className="p-4 text-text-tertiary hover:text-accent active:scale-90 transition-all bg-bg-secondary rounded-xl shadow-sm border border-border/50">
                        <Edit2 className="w-4 h-4" />
                     </button>
                     <button 
                       onClick={() => handleLoadTemplate(t)}
                       disabled={!!activeAction}
                       className={cn("bg-accent text-text-on-accent font-bold py-3.5 px-8 rounded-xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 group relative overflow-hidden", 
                         activeAction?.id === t.id && (activeAction.type === 'success' ? "bg-success" : "bg-accent-hover")
                       )}
                     >
                        {activeAction?.id === t.id ? (
                          activeAction.type === 'success' ? (
                            <>
                              <CheckCircle2 className="w-5 h-5 animate-modal-in" />
                              <span>Loaded!</span>
                            </>
                          ) : (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          )
                        ) : (
                          <>
                             <Play className="w-4 h-4" />
                             <span>Load</span>
                          </>
                        )}
                     </button>
                  </div>
               </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card-depth p-12 flex flex-col items-center justify-center text-center gap-4 text-text-tertiary animate-pulse mt-12">
            <div className="w-16 h-16 bg-bg-tertiary rounded-3xl flex items-center justify-center">
               <ClipboardList className="w-8 h-8 opacity-20" />
            </div>
            <p className="text-sm font-bold tracking-tight uppercase leading-relaxed">No templates saved<br/>Save your current workout as a template!</p>
        </div>
      )}
    </div>
  );
}
