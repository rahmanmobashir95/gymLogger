"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!pathname || !isClient) return;
    if (!loading && !user && pathname !== "/login") {
      router.push("/login");
    }
  }, [user, loading, pathname, router, isClient]);

  if (!isClient || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary">
         <div className="animate-pulse flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-accent rounded-full animate-pulse-ring" />
            <p className="text-secondary uppercase text-xs font-bold tracking-widest">Gym Logger</p>
         </div>
      </div>
    );
  }

  if (!user && pathname !== "/login") return null;

  return <>{children}</>;
};
