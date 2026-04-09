"use client";

import { useAuth } from "@/contexts/AuthContext";
import { getWorkouts, deleteWorkout, updateWorkout } from "@/lib/firestore";
import { Workout, WorkoutEntry } from "@/types";
import { useState, useEffect, useMemo } from "react";
import { format, startOfWeek, endOfWeek, parseISO } from "date-fns";
import { ChevronDown, ChevronRight, Trash2, Calendar, MoreVertical } from "lucide-react";
import { WorkoutList } from "@/components/WorkoutList";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function HistoryPage() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      getWorkouts(user.uid).then(w => {
        setWorkouts(w);
        setLoading(false);
      });
    }
  }, [user]);

  // Group by week
  const groupedWorkouts = useMemo(() => {
    return workouts.reduce((acc, w) => {
      const date = parseISO(w.date);
      const weekStart = startOfWeek(date, { weekStartsOn: 0 }); // Sunday
      const weekEnd = endOfWeek(date, { weekStartsOn: 0 }); // Saturday
      const weekKey = `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d")}`;
      
      if (!acc[weekKey]) acc[weekKey] = [];
      acc[weekKey].push(w);
      return acc;
    }, {} as Record<string, Workout[]>);
  }, [workouts]);

  const handleDeleteWorkout = async (id: string) => {
     if (!user) return;
     if (!confirm("Are you sure you want to delete this entire workout?")) return;
     
     setWorkouts(prev => prev.filter(w => w.id !== id));
     await deleteWorkout(user.uid, id);
  };

  const handleDeleteEntry = async (workoutId: string, entryId: string) => {
     if (!user) return;
     const workout = workouts.find(w => w.id === workoutId);
     if (!workout) return;
     
     const updatedEntries = workout.entries.filter(e => e.id !== entryId);
     
     if (updatedEntries.length === 0) {
        setWorkouts(prev => prev.filter(w => w.id !== workoutId));
        await deleteWorkout(user.uid, workoutId);
     } else {
        setWorkouts(prev => prev.map(w => w.id === workoutId ? { ...w, entries: updatedEntries } : w));
        await updateWorkout(user.uid, workoutId, { entries: updatedEntries });
     }
  };

  const handleUpdateEntry = async (workoutId: string, entryId: string, updates: Partial<WorkoutEntry>) => {
    if (!user) return;
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;
    
    const updatedEntries = workout.entries.map(e => e.id === entryId ? { ...e, ...updates } : e);
    setWorkouts(prev => prev.map(w => w.id === workoutId ? { ...w, entries: updatedEntries } : w));
    await updateWorkout(user.uid, workoutId, { entries: updatedEntries });
  };

  const handleDeleteMovement = async (workoutId: string, movementName: string) => {
    if (!user) return;
    if (!confirm(`Delete all ${movementName} sets for this session?`)) return;

    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    const updatedEntries = workout.entries.filter(e => e.movementName !== movementName);
    
    if (updatedEntries.length === 0) {
       setWorkouts(prev => prev.filter(w => w.id !== workoutId));
       await deleteWorkout(user.uid, workoutId);
    } else {
       setWorkouts(prev => prev.map(w => w.id === workoutId ? { ...w, entries: updatedEntries } : w));
       await updateWorkout(user.uid, workoutId, { entries: updatedEntries });
    }
  };

  return (
    <div className="space-y-6 pt-4 animate-fade-in relative min-h-[calc(100vh-8rem)]">
      <div className="flex flex-col gap-1 -ml-1">
         <h1 className="text-3xl font-bold tracking-tighter">Your History</h1>
         <p className="text-text-tertiary font-bold uppercase tracking-widest text-[10px] ml-1">
            Track your journey
         </p>
      </div>

      {loading ? (
        <div className="space-y-4">
           {[1,2,3].map(i => (
             <div key={i} className="card-depth h-24 skeleton opacity-50" />
           ))}
        </div>
      ) : Object.keys(groupedWorkouts).length > 0 ? (
        Object.entries(groupedWorkouts).map(([week, weekWorkouts]) => (
          <div key={week} className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-accent border-b border-accent/20 pb-2 mb-2">
               Week of {week}
            </h2>
            <div className="space-y-3">
              {weekWorkouts.map(w => (
                <div key={w.id} className="card-depth overflow-hidden group">
                   <div 
                     onClick={() => setExpandedId(expandedId === w.id ? null : w.id)}
                     className="p-5 flex items-center justify-between cursor-pointer active:bg-bg-accent"
                   >
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-bg-tertiary rounded-2xl flex flex-col items-center justify-center text-accent ring-1 ring-accent/10 group-hover:scale-105 transition-all">
                           <span className="text-[10px] uppercase font-bold tracking-widest">{format(parseISO(w.date), "MMM")}</span>
                           <span className="text-lg font-bold tracking-tighter -mt-1">{format(parseISO(w.date), "dd")}</span>
                        </div>
                        <div className="flex flex-col gap-0.5">
                           <h3 className="font-bold tracking-tight text-lg leading-tight">
                              {w.entries[0]?.movementName} 
                              {w.entries.length > 1 && ` & ${w.entries.length - 1} more`}
                           </h3>
                           <div className="flex items-center gap-2">
                              <span className="text-[10px] uppercase tracking-widest font-bold text-text-tertiary">
                                {w.entries.length} sets 
                                {w.entries.some(e => e.weight) && ` · ${w.entries.reduce((a,b) => a + (b.weight || 0), 0)} kg`}
                              </span>
                           </div>
                        </div>
                     </div>
                     <div className="flex items-center gap-2">
                        <button 
                           onClick={(e) => { e.stopPropagation(); handleDeleteWorkout(w.id); }}
                           className="p-4 text-danger/30 hover:text-danger active:scale-95 transition-all -mr-4"
                        >
                           <Trash2 className="w-4 h-4" />
                        </button>
                        <ChevronDown className={cn("w-5 h-5 text-text-tertiary transition-transform duration-300", expandedId === w.id ? "rotate-180" : "rotate-0")} />
                     </div>
                   </div>
                   
                   {expandedId === w.id && (
                     <div className="p-4 bg-bg-accent/5 animate-fade-in border-t border-border/10">
                        <WorkoutList 
                          entries={w.entries}
                          onDelete={(entryId) => handleDeleteEntry(w.id, entryId)}
                          onDuplicate={() => {}} // No duplicate from history for now
                          onUpdate={(entryId, updates) => handleUpdateEntry(w.id, entryId, updates)}
                          onDeleteMovement={(movementName) => handleDeleteMovement(w.id, movementName)}
                        />
                     </div>
                   )}
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="card-depth p-12 flex flex-col items-center justify-center text-center gap-4 text-text-tertiary animate-pulse mt-12">
            <div className="w-16 h-16 bg-bg-tertiary rounded-3xl flex items-center justify-center">
               <Calendar className="w-8 h-8 opacity-20" />
            </div>
            <p className="text-sm font-bold tracking-tight uppercase leading-relaxed">No history recorded<br/>Finish a workout to see it here!</p>
        </div>
      )}
    </div>
  );
}
