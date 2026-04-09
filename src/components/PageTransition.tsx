"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

const variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? "20px" : "-20px",
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? "20px" : "-20px",
    opacity: 0,
  }),
};

const tabOrder = ["/", "/templates", "/movements", "/history", "/settings"];

export const PageTransition = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const index = pathname ? tabOrder.indexOf(pathname) : 0;
  const [prevIndex, setPrevIndex] = useState(index);
  
  useEffect(() => {
    if (index !== -1) {
       setPrevIndex(index);
    }
  }, [index]);

  const direction = index > prevIndex ? 1 : -1;

  // Protect AnimatePresence from SSR issues
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return <>{children}</>;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        custom={direction}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{
          x: { type: "spring", stiffness: 300, damping: 30 },
          opacity: { duration: 0.2 },
        }}
        className="w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};
