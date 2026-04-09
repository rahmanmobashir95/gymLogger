"use client";

import { useAuth } from "@/contexts/AuthContext";
import { getMovements, getWorkoutByDate, addEntriesToWorkout, updateWorkout } from "@/lib/firestore";
import { Movement, Workout, WorkoutEntry } from "@/types";
import { useState, useEffect, useCallback, useRef } from "react";
import { WorkoutForm } from "@/components/WorkoutForm";
import { WorkoutList } from "@/components/WorkoutList";
import { format } from "date-fns";
import { Check, Undo2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function HomePage() {
  const { user, movements } = useAuth();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [undoState, setUndoState] = useState<{ entries: WorkoutEntry[]; timer: NodeJS.Timeout | null } | null>(null);
  const [loading, setLoading] = useState(true);

  const today = format(new Date(), "yyyy-MM-dd");

  const fetchWorkout = useCallback(async () => {
    if (!user) return;
    const w = await getWorkoutByDate(user.uid, today);
    setWorkout(w);
    setLoading(false);
  }, [user, today]);

  useEffect(() => {
    if (user) {
      fetchWorkout();
    }
  }, [user, fetchWorkout]);

  const handleLogSet = async (newEntry: Omit<WorkoutEntry, "id" | "createdAt">) => {
    if (!user) return;
    
    const entry: WorkoutEntry = {
      ...newEntry,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
    };

    // Optimistic Update
    setWorkout(prev => {
      const entries = prev ? [entry, ...prev.entries] : [entry];
      return {
        id: prev?.id || "temp-id",
        date: today,
        entries,
        createdAt: prev?.createdAt || Date.now(),
        completed: false
      };
    });

    // Background sync
    await addEntriesToWorkout(user.uid, today, [entry], workout?.id);
    // No fetchWorkout() needed as we're optimistic and persistence is on
  };

  const handleDuplicate = (entry: WorkoutEntry) => {
    handleLogSet({
      movementName: entry.movementName,
      reps: entry.reps,
      weight: entry.weight,
      unit: entry.unit,
      notes: entry.notes
    });
  };

  const handleDelete = async (entryId: string) => {
    if (!user || !workout) return;
    
    const updatedEntries = workout.entries.filter(e => e.id !== entryId);
    setWorkout({ ...workout, entries: updatedEntries });

    await updateWorkout(user.uid, workout.id, { entries: updatedEntries });
  };

  const handleUpdate = async (entryId: string, updates: Partial<WorkoutEntry>) => {
    if (!user || !workout) return;
    
    const updatedEntries = workout.entries.map(e => 
      e.id === entryId ? { ...e, ...updates } : e
    );
    setWorkout({ ...workout, entries: updatedEntries });

    await updateWorkout(user.uid, workout.id, { entries: updatedEntries });
  };

  const handleDeleteMovement = async (movementName: string) => {
    if (!user || !workout) return;

    // Undo System
    const deletedEntries = workout.entries.filter(e => e.movementName === movementName);
    const remainingEntries = workout.entries.filter(e => e.movementName !== movementName);
    
    setWorkout({ ...workout, entries: remainingEntries });

    // Show undo toast
    if (undoState?.timer) clearTimeout(undoState.timer);
    
    const timer = setTimeout(async () => {
       await updateWorkout(user.uid, workout.id, { entries: remainingEntries });
       setUndoState(null);
    }, 5000);

    setUndoState({ entries: deletedEntries, timer });
  };

  const handleUndo = () => {
    if (!undoState || !workout) return;
    if (undoState.timer) clearTimeout(undoState.timer);
    
    setWorkout({ ...workout, entries: [...undoState.entries, ...workout.entries] });
    setUndoState(null);
  };

  return (
    <div className="space-y-6 pt-4 animate-fade-in relative min-h-[calc(100vh-8rem)]">
      <div className="flex flex-col gap-1 -ml-1">
         <h1 className="text-3xl font-bold tracking-tighter">Your Workout</h1>
         <p className="text-text-tertiary font-bold uppercase tracking-widest text-[10px] ml-1">
            {format(new Date(), "EEEE, MMMM do")}
         </p>
      </div>

      <WorkoutForm 
        movements={movements} 
        lastEntry={workout?.entries[0]} 
        onLog={handleLogSet} 
      />

      {workout && workout.entries.length > 0 ? (
        <div className="space-y-4">
           <div className="flex items-center justify-between px-2 pt-2 border-b border-border/10 pb-2">
              <h2 className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Logged Sets</h2>
              <span className="text-[10px] font-bold text-accent uppercase tracking-tighter">
                {workout.entries.length} sets 
                {workout.entries.some(e => e.weight) && ` · ${workout.entries.reduce((a,b) => a + (b.weight || 0), 0)} kg volume`}
              </span>
           </div>
           <WorkoutList 
             entries={workout.entries}
             onDelete={handleDelete}
             onDuplicate={handleDuplicate}
             onUpdate={handleUpdate}
             onDeleteMovement={handleDeleteMovement}
           />
        </div>
      ) : (
        !loading && (
          <div className="card-depth p-12 flex flex-col items-center justify-center text-center gap-4 text-text-tertiary animate-pulse-ring">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="w-16 h-16 bg-bg-tertiary rounded-3xl flex items-center justify-center"
            >
               <Check className="w-8 h-8 opacity-20" />
            </motion.div>
            <p className="text-sm font-bold tracking-tight uppercase leading-relaxed">No sets logged yet<br/>Start your training session!</p>
          </div>
        )
      )}

      {undoState && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-[60] animate-modal-in">
          <div className="bg-text-primary text-bg-primary p-4 rounded-2xl flex items-center justify-between shadow-2xl">
            <span className="font-bold text-sm tracking-tight ml-2">Movement deleted</span>
            <button 
              onClick={handleUndo}
              className="bg-accent text-text-on-accent px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 active:scale-95 transition-all"
            >
              <Undo2 className="w-4 h-4" />
              Undo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
