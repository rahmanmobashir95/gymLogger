"use client";

import { useState, useEffect, useRef } from "react";
import { Movement, WorkoutEntry } from "@/types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ChevronDown, Plus, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface WorkoutFormProps {
  movements: Movement[];
  lastEntry?: WorkoutEntry;
  onLog: (entry: Omit<WorkoutEntry, "id" | "createdAt">) => void;
}

export const WorkoutForm = ({ movements, lastEntry, onLog }: WorkoutFormProps) => {
  const [movementSearch, setMovementSearch] = useState("");
  const [reps, setReps] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredMovements, setFilteredMovements] = useState<Movement[]>([]);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const movementRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (movementSearch.trim()) {
      const filtered = movements
        .filter(m => m.name.toLowerCase().includes(movementSearch.toLowerCase()))
        .slice(0, 8);
      setFilteredMovements(filtered);
    } else {
      setFilteredMovements([]);
    }
  }, [movementSearch, movements]);

  // Handle smart defaults when a movement is selected
  const handleSelectMovement = (m: Movement) => {
    setMovementSearch(m.name);
    setShowDropdown(false);
    // Prefill if we have history for this movement
    // For now, let's just use the last entry if it matches
    if (lastEntry && lastEntry.movementName === m.name) {
      setReps(lastEntry.reps?.toString() || "");
      setWeight(lastEntry.weight?.toString() || "");
    }
  };

  const handleLog = () => {
    if (!movementSearch.trim()) return;
    onLog({
      movementName: movementSearch,
      reps: parseInt(reps) || null,
      weight: parseFloat(weight) || null,
      unit: "kg", // Default, could come from settings
    });
    // Re-focus and clear some fields
    movementRef.current?.focus();
    // Keep the weight/reps for fast consecutive logging
  };

  const handleRepeatLast = () => {
    if (lastEntry) {
      onLog({
        movementName: lastEntry.movementName,
        reps: lastEntry.reps,
        weight: lastEntry.weight,
        unit: lastEntry.unit,
      });
    }
  };

  return (
    <div className="card-depth p-4 space-y-4 animate-slide-up">
      <div className="relative">
        <input
          ref={movementRef}
          value={movementSearch}
          onChange={(e) => {
            setMovementSearch(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder="Exercise name..."
          className="w-full bg-bg-tertiary px-4 py-3.5 rounded-xl text-lg font-medium outline-none focus:ring-2 focus:ring-accent transition-all"
        />
        {showDropdown && filteredMovements.length > 0 && (
          <div 
            ref={dropdownRef}
            className="absolute top-full left-0 right-0 mt-2 bg-bg-secondary rounded-2xl shadow-xl z-50 border border-border overflow-hidden animate-fade-in"
          >
            {filteredMovements.map(m => (
              <button
                key={m.id}
                onClick={() => handleSelectMovement(m)}
                className="w-full text-left px-5 py-4 hover:bg-bg-accent transition-colors flex items-center justify-between group active:bg-accent-active"
              >
                <span className="font-semibold text-text-primary">{m.name}</span>
                <span className="text-[10px] uppercase tracking-widest text-text-tertiary font-bold mb-0.5">{m.category}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-widest text-text-tertiary font-bold ml-2">Weight (kg)</label>
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="0"
            className="w-full bg-bg-tertiary px-4 py-3.5 rounded-xl text-xl font-bold outline-none focus:ring-2 focus:ring-accent transition-all text-center"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] uppercase tracking-widest text-text-tertiary font-bold ml-2">Reps</label>
          <input
            type="number"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            placeholder="0"
            className="w-full bg-bg-tertiary px-4 py-3.5 rounded-xl text-xl font-bold outline-none focus:ring-2 focus:ring-accent transition-all text-center"
          />
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          onClick={handleLog}
          className="flex-1 bg-accent hover:bg-accent-hover text-text-on-accent py-4 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 group transition-all active:bg-accent-active"
        >
          <motion.div
            whileHover={{ rotate: 90 }}
            whileTap={{ scale: 0.8 }}
          >
            <Plus className="w-5 h-5" />
          </motion.div>
          Log Set
        </button>
        {lastEntry && (
          <button
            onClick={handleRepeatLast}
            className="bg-bg-accent text-accent px-5 rounded-xl font-bold border border-accent/20 transition-all flex items-center justify-center gap-2 shadow-sm group active:bg-bg-accent/80"
            title={`Repeat ${lastEntry.movementName}`}
          >
            <motion.div
              whileHover={{ rotate: -180 }}
              transition={{ type: "spring", stiffness: 200, damping: 10 }}
              whileTap={{ scale: 0.8 }}
            >
              <RotateCcw className="w-5 h-5" />
            </motion.div>
            <span className="hidden sm:inline">Repeat</span>
          </button>
        )}
      </div>
    </div>
  );
};
