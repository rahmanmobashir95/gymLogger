"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const { user, login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      router.push("/");
    }
  }, [user, router]);

  const handleLogin = async () => {
    setError(null);
    try {
      await login();
    } catch (e: any) {
      setError(e.message || "Failed to sign in. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-primary px-4">
      <div className="w-full max-w-sm animate-modal-in">
        <div className="card-depth p-8 flex flex-col items-center text-center gap-6">
          <motion.div 
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="w-20 h-20 bg-accent/10 rounded-3xl flex items-center justify-center shadow-lg relative overflow-hidden"
          >
             <motion.div 
               animate={{ 
                 rotate: [45, 90, 45],
                 scale: [1, 1.1, 1]
               }}
               transition={{ 
                 duration: 4, 
                 repeat: Infinity, 
                 ease: "easeInOut" 
               }}
               className="w-10 h-10 bg-accent rounded-2xl rotate-45" 
             />
             <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent -translate-x-full animate-shimmer" />
          </motion.div>
          
          <div className="space-y-1">
             <h1 className="text-2xl font-bold tracking-tight">Gym Logger</h1>
             <p className="text-secondary text-sm">Minimal, mobile-first gym logging.</p>
          </div>

          <button
            onClick={handleLogin}
            className="w-full bg-accent hover:bg-accent-hover text-text-on-accent py-4 rounded-2xl font-bold shadow-lg flex items-center justify-center gap-3 active:scale-95 transition-all group"
          >
            <motion.div
              whileHover={{ rotate: 15, scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
            >
              <GoogleIcon className="w-5 h-5 fill-current" />
            </motion.div>
            Sign in with Google
          </button>

          {error && (
            <div className="w-full p-4 bg-danger/10 border border-danger/20 rounded-xl animate-fade-in">
              <p className="text-danger text-xs font-semibold">{error}</p>
              <button 
                onClick={() => setError(null)}
                className="mt-2 text-xs font-bold uppercase tracking-widest text-text-tertiary hover:text-text-primary"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="pt-4 border-t w-full">
            <p className="text-[10px] text-text-tertiary uppercase tracking-widest leading-loose">
              By signing in you agree to our <br/> Terms of Service & Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 488 512" className={className}>
      <path d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z" />
    </svg>
  );
}
