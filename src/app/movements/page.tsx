"use client";

import { useAuth } from "@/contexts/AuthContext";
import { getMovements, addMovement } from "@/lib/firestore";
import { Movement, MovementCategory } from "@/types";
import { useState, useEffect, useMemo } from "react";
import { Search, Plus, Filter, Trash2, Edit2, ChevronDown } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const categories: MovementCategory[] = [ 'Legs', 'Back', 'Chest', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Other' ];

export default function MovementsPage() {
  const { user } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<MovementCategory | 'All'>('All');
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState<MovementCategory>("Other");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      getMovements(user.uid).then(m => {
        setMovements(m);
        setLoading(false);
      });
    }
  }, [user]);

  const filteredMovements = useMemo(() => {
    return movements.filter(m => {
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = activeCategory === 'All' || m.category === activeCategory;
      return matchSearch && matchCat;
    }).sort((a,b) => a.name.localeCompare(b.name));
  }, [movements, search, activeCategory]);

  const handleAdd = async () => {
     if (!user || !newName.trim()) return;
     const id = await addMovement(user.uid, { name: newName, category: newCat, isCustom: true });
     setMovements(prev => [...prev, { id, name: newName, category: newCat, isCustom: true }]);
     setNewName("");
     setIsAdding(false);
  };

  return (
    <div className="space-y-6 pt-4 animate-fade-in relative min-h-[calc(100vh-8rem)]">
      <div className="flex flex-col gap-1 -ml-1">
         <h1 className="text-3xl font-bold tracking-tighter">Exercise Library</h1>
         <p className="text-text-tertiary font-bold uppercase tracking-widest text-[10px] ml-1">
            Browse and manage your movements
         </p>
      </div>

      <div className="space-y-4">
        {/* Search & Add */}
        <div className="flex gap-2">
           <div className="relative flex-1 group">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary group-focus-within:text-accent transition-colors" />
             <input 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               placeholder="Search exercises..."
               className="w-full bg-bg-tertiary p-3.5 pl-11 rounded-2xl outline-none focus:ring-2 focus:ring-accent transition-all font-medium"
             />
           </div>
           <button 
             onClick={() => setIsAdding(!isAdding)}
             className={cn("p-4 rounded-2xl active:scale-90 transition-all shadow-md", isAdding ? "bg-text-primary text-bg-primary" : "bg-accent text-text-on-accent")}
           >
             <Plus className="w-5 h-5" />
           </button>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide no-scrollbar">
          <button
             onClick={() => setActiveCategory('All')}
             className={cn("px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all border", 
               activeCategory === 'All' ? "bg-accent text-text-on-accent border-accent shadow-md scale-105" : "bg-bg-secondary text-text-tertiary border-border/50"
             )}
          >
            All
          </button>
          {categories.map(cat => (
            <button
               key={cat}
               onClick={() => setActiveCategory(cat)}
               className={cn("px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all border", 
                 activeCategory === cat ? "bg-accent text-text-on-accent border-accent shadow-md scale-105" : "bg-bg-secondary text-text-tertiary border-border/50"
               )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {isAdding && (
        <div className="card-depth p-4 space-y-4 animate-modal-in border-accent/20 ring-4 ring-accent/5">
           <div className="flex flex-col gap-1">
              <h3 className="font-bold text-accent">Create Custom Movement</h3>
           </div>
           <input 
             value={newName}
             onChange={(e) => setNewName(e.target.value)}
             placeholder="e.g. Incline Bench Press"
             className="w-full bg-bg-tertiary p-3 rounded-xl font-bold outline-none border border-border/50"
           />
           <div className="grid grid-cols-2 gap-2">
             <div className="relative">
               <select 
                 value={newCat}
                 onChange={(e) => setNewCat(e.target.value as MovementCategory)}
                 className="w-full bg-bg-tertiary p-3 rounded-xl font-bold appearance-none outline-none border border-border/50 text-sm"
               >
                 {categories.map(c => <option key={c} value={c}>{c}</option>)}
               </select>
               <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-text-tertiary" />
             </div>
             <button 
               onClick={handleAdd}
               className="bg-accent text-text-on-accent font-bold py-3 rounded-xl shadow-lg active:scale-95 transition-all text-sm"
             >
               Add Movement
             </button>
           </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => <div key={i} className="h-16 card-depth skeleton" />)}
        </div>
      ) : filteredMovements.length > 0 ? (
        <div className="grid grid-cols-1 gap-3">
          {filteredMovements.map(m => (
            <div key={m.id} className="card-depth px-5 py-4 flex items-center justify-between group active:bg-bg-accent shadow-sm">
               <div className="flex flex-col gap-0.5">
                  <h3 className="font-bold tracking-tight text-lg leading-tight">{m.name}</h3>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-text-tertiary">{m.category}</span>
               </div>
               <div className="flex items-center gap-1 opacity-20 group-hover:opacity-100 transition-opacity">
                  <button className="p-2 text-text-tertiary hover:text-accent active:scale-90 transition-all"><Edit2 className="w-4 h-4" /></button>
                  <button className="p-2 text-text-tertiary hover:text-danger active:scale-90 transition-all"><Trash2 className="w-4 h-4" /></button>
               </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-text-tertiary opacity-40 uppercase tracking-widest font-black text-sm">
          No movements found
        </div>
      )}
    </div>
  );
}
