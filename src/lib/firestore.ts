import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  getDoc,
  serverTimestamp,
  writeBatch
} from "firebase/firestore";
import { db } from "./firebase";
import { Workout, WorkoutEntry, Movement, Template, UserSettings } from "@/types";

// Movements
export const getMovements = async (userId: string): Promise<Movement[]> => {
  const colRef = collection(db, "users", userId, "movements");
  const snapshot = await getDocs(colRef);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Movement));
};

export const addMovement = async (userId: string, movement: Omit<Movement, "id">) => {
  const colRef = collection(db, "users", userId, "movements");
  const docRef = doc(colRef);
  await setDoc(docRef, { ...movement, id: docRef.id });
  return docRef.id;
};

// Workouts
export const getWorkouts = async (userId: string): Promise<Workout[]> => {
  const colRef = collection(db, "users", userId, "workouts");
  const q = query(colRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  // Filter out empty workouts as per rules
  return snapshot.docs
    .map(d => ({ id: d.id, ...d.data() } as Workout))
    .filter(w => w.entries && w.entries.length > 0);
};

export const getWorkoutByDate = async (userId: string, date: string): Promise<Workout | null> => {
  const colRef = collection(db, "users", userId, "workouts");
  const q = query(colRef, where("date", "==", date));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Workout;
};

export const addEntriesToWorkout = async (userId: string, date: string, newEntries: WorkoutEntry[], workoutId?: string) => {
  const colRef = collection(db, "users", userId, "workouts");
  
  if (workoutId && workoutId !== "temp-id") {
    const workoutDoc = await getDoc(doc(colRef, workoutId));
    if (workoutDoc.exists()) {
       const existing = workoutDoc.data() as Workout;
       await updateDoc(doc(colRef, workoutId), { entries: [...existing.entries, ...newEntries] });
       return;
    }
  }

  const workout = await getWorkoutByDate(userId, date);
  
  if (workout) {
    const updatedEntries = [...workout.entries, ...newEntries];
    await updateDoc(doc(colRef, workout.id), { entries: updatedEntries });
  } else {
    const docRef = doc(colRef);
    await setDoc(docRef, {
      id: docRef.id,
      date,
      entries: newEntries,
      createdAt: Date.now(),
      completed: false
    });
  }
};

export const updateWorkout = async (userId: string, workoutId: string, updates: Partial<Workout>) => {
  const docRef = doc(db, "users", userId, "workouts", workoutId);
  await updateDoc(docRef, updates);
};

export const deleteWorkout = async (userId: string, workoutId: string) => {
  const docRef = doc(db, "users", userId, "workouts", workoutId);
  await deleteDoc(docRef);
};

// Templates
export const getTemplates = async (userId: string): Promise<Template[]> => {
  const colRef = collection(db, "users", userId, "templates");
  const q = query(colRef, orderBy("order", "asc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Template));
};

export const saveTemplate = async (userId: string, template: Omit<Template, "id">) => {
  const colRef = collection(db, "users", userId, "templates");
  const docRef = doc(colRef);
  await setDoc(docRef, { ...template, id: docRef.id });
};

// Settings
export const getUserSettings = async (userId: string): Promise<UserSettings | null> => {
  const docRef = doc(db, "users", userId, "settings", "current");
  const snapshot = await getDoc(docRef);
  if (!snapshot.exists()) return null;
  return snapshot.data() as UserSettings;
};

export const updateUserSettings = async (userId: string, settings: Partial<UserSettings>) => {
  const docRef = doc(db, "users", userId, "settings", "current");
  await setDoc(docRef, settings, { merge: true });
};

// Seeding
export const seedDefaultData = async (
  userId: string, 
  movements: Omit<Movement, "id">[], 
  templates: Omit<Template, "id">[],
  workouts: Omit<Workout, "id">[] = []
) => {
  const batch = writeBatch(db);
  
  // Seed movements
  const moveCol = collection(db, "users", userId, "movements");
  movements.forEach(m => {
    const d = doc(moveCol);
    batch.set(d, { ...m, id: d.id });
  });

  // Seed templates
  const tempCol = collection(db, "users", userId, "templates");
  templates.forEach(t => {
    const d = doc(tempCol);
    batch.set(d, { ...t, id: d.id });
  });

  // Seed workouts
  const workCol = collection(db, "users", userId, "workouts");
  workouts.forEach(w => {
    const d = doc(workCol);
    batch.set(d, { ...w, id: d.id });
  });

  // Initial settings
  const settingsDoc = doc(db, "users", userId, "settings", "current");
  batch.set(settingsDoc, { unit: 'kg', theme: 'system' });

  await batch.commit();
};
