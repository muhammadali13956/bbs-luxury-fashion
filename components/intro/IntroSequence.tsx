"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const SESSION_KEY = "bbs-intro-played";

export default function IntroSequence({ children }: { children: React.ReactNode }) {
  const [showIntro, setShowIntro] = useState<boolean | null>(null);

  useEffect(() => {
    const played = sessionStorage.getItem(SESSION_KEY);
    if (played) {
      setShowIntro(false);
    } else {
      setShowIntro(true);
      const timer = setTimeout(() => {
        sessionStorage.setItem(SESSION_KEY, "1");
        setShowIntro(false);
      }, 3200);
      return () => clearTimeout(timer);
    }
  }, []);

  // Avoid a server/client flash — render nothing until we know.
  if (showIntro === null) return <div className="min-h-screen bg-void" />;

  return (
    <>
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="intro"
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-void"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(20px)" }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
          >
            <div className="relative">
              {/* Ambient glow behind the mark */}
              <motion.div
                className="absolute inset-0 -z-10 rounded-full blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(139,92,246,0.55), transparent 70%)",
                }}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1.6, opacity: 1 }}
                transition={{ duration: 2.4, ease: "easeOut" }}
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.85, letterSpacing: "0.4em" }}
                animate={{ opacity: 1, scale: 1, letterSpacing: "0.15em" }}
                transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                className="glass-panel-strong relative rounded-[2rem] px-16 py-12"
              >
                {/* Glass reflection sweep across the wordmark */}
                <motion.div
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]"
                  aria-hidden="true"
                >
                  <motion.div
                    className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                    initial={{ x: "-150%" }}
                    animate={{ x: "250%" }}
                    transition={{ duration: 1.8, delay: 0.6, ease: "easeInOut" }}
                  />
                </motion.div>

                <h1 className="font-display text-6xl font-medium text-gradient-aurora md:text-8xl">
                  BBS
                </h1>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.4, duration: 0.8 }}
                  className="mt-3 text-center font-mono text-[0.65rem] uppercase tracking-[0.5em] text-white/50"
                >
                  Maison de Mode
                </motion.p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: showIntro ? 3.0 : 0 }}
      >
        {children}
      </motion.div>
    </>
  );
}
