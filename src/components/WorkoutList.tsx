"use client";

import { WorkoutEntry } from "@/types";
import { Trash2, Copy, Pencil, Check } from "lucide-react";
import { useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion, AnimatePresence } from "framer-motion";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface WorkoutListProps {
  entries: WorkoutEntry[];
  onDelete: (id: string) => void;
  onDuplicate: (entry: WorkoutEntry) => void;
  onUpdate: (id: string, updates: Partial<WorkoutEntry>) => void;
  onDeleteMovement: (movementName: string) => void;
}

export const WorkoutList = ({ 
  entries, 
  onDelete, 
  onDuplicate, 
  onUpdate, 
  onDeleteMovement 
}: WorkoutListProps) => {
  // Group entries by movement name
  const grouped = entries.reduce((acc, entry) => {
    if (!acc[entry.movementName]) acc[entry.movementName] = [];
    acc[entry.movementName].push(entry);
    return acc;
  }, {} as Record<string, WorkoutEntry[]>);

  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="space-y-6 pt-4 pb-12 animate-fade-in">
      {Object.entries(grouped).map(([movementName, sets]) => (
        <div key={movementName} className="card-depth overflow-hidden animate-slide-up group">
          <div className="bg-bg-tertiary px-4 py-3 flex items-center justify-between border-b">
            <div className="flex items-center gap-2">
               <h3 className="font-bold text-lg">{movementName}</h3>
               <span className="bg-bg-accent text-accent px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest">{sets.length} sets</span>
            </div>
            <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9, rotate: -10 }}
                onClick={() => onDeleteMovement(movementName)}
                className="text-danger/40 hover:text-danger p-1 transition-colors"
            >
                <Trash2 className="w-4 h-4" />
            </motion.button>
          </div>
          
          <div className="divide-y divide-border/20">
            {sets.map((set, idx) => (
              <div key={set.id} className="p-4 flex items-center justify-between hover:bg-bg-accent/30 transition-colors">
                <div className="flex items-center gap-4">
                  <span className="text-text-tertiary font-bold text-xs w-4">#{sets.length - idx}</span>
                  
                  {editingId === set.id ? (
                    <div className="flex items-center gap-2 animate-fade-in">
                      <input 
                        type="number" 
                        defaultValue={set.weight || ""} 
                        id={`weight-${set.id}`}
                        className="w-16 bg-bg-tertiary p-1.5 rounded-md text-center font-bold text-accent"
                        autoFocus
                      />
                      <span className="text-text-tertiary">×</span>
                      <input 
                        type="number" 
                        defaultValue={set.reps || ""} 
                        id={`reps-${set.id}`}
                        className="w-16 bg-bg-tertiary p-1.5 rounded-md text-center font-bold text-accent"
                      />
                      <button 
                        onClick={() => {
                          const w = parseFloat((document.getElementById(`weight-${set.id}`) as HTMLInputElement).value);
                          const r = parseInt((document.getElementById(`reps-${set.id}`) as HTMLInputElement).value);
                          onUpdate(set.id, { weight: w || null, reps: r || null });
                          setEditingId(null);
                        }}
                        className="bg-accent text-text-on-accent p-1.5 rounded-md active:scale-95"
                      >
                         <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div 
                      onClick={() => setEditingId(set.id)}
                      className="flex items-center gap-2 cursor-pointer group-hover:bg-bg-accent px-2 py-1 rounded-lg transition-all"
                    >
                      <span className="text-2xl font-bold tracking-tight">{set.weight || "-"}</span>
                      <span className="text-text-tertiary text-lg">kg ×</span>
                      <span className="text-2xl font-bold tracking-tight">{set.reps || "-"}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <motion.button 
                    whileHover={{ scale: 1.2, rotate: 5 }}
                    whileTap={{ scale: 0.8 }}
                    onClick={() => onDuplicate(set)}
                    className="p-3 text-text-tertiary hover:text-accent hover:bg-bg-secondary rounded-xl transition-all"
                    title="Copy Set"
                  >
                     <Copy className="w-4 h-4" />
                  </motion.button>
                  <motion.button 
                     whileHover={{ scale: 1.2, rotate: -5 }}
                     whileTap={{ scale: 0.8 }}
                     onClick={() => onDelete(set.id)}
                     className="p-3 text-text-tertiary hover:text-danger hover:bg-bg-secondary rounded-xl transition-all"
                     title="Delete Set"
                  >
                     <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
