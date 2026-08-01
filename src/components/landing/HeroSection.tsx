'use client';

import { motion, Variants, useReducedMotion } from 'framer-motion';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { GITHUB_REPOSITORY_URL, LIVE_DEMO_URL } from '@/lib/constants';

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 50, damping: 15 } }
};

export default function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const [particles, setParticles] = useState<{id: number, x: number, y: number, op: number, targetY: number, dur: number}[]>([]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const p = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
      y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
      op: Math.random() * 0.5 + 0.2,
      targetY: Math.random() * -200,
      dur: Math.random() * 10 + 10
    }));
    setParticles(p);
  }, [shouldReduceMotion]);

  return (
    <section className="relative w-full min-h-[90vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
      {/* Animated Particles Background */}
      <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px]" />
        {!shouldReduceMotion && particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute w-1 h-1 bg-primary rounded-full"
            initial={{
              x: p.x,
              y: p.y,
              opacity: p.op
            }}
            animate={{
              y: [null, p.targetY],
              opacity: [null, 0]
            }}
            transition={{
              duration: p.dur,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </div>

      <motion.div 
        className="relative z-10 max-w-5xl mx-auto flex flex-col items-center"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1 mb-8 border border-primary/30 bg-primary/10 text-primary text-xs font-mono">
          <span className="w-2 h-2 bg-primary animate-pulse" />
          ENTERPRISE RAG ARCHITECTURE
        </motion.div>

        <motion.h1 variants={fadeUp} className="font-heading text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-[1.1] text-foreground">
          Private AI.<br/>Engineered for <span className="text-primary">Velocity.</span>
        </motion.h1>

        <motion.p variants={fadeUp} className="text-xl md:text-2xl text-muted-foreground max-w-2xl mb-12 font-sans">
          Upload documents. Retrieve knowledge. Chat with AI. Ground every answer strictly in your own data without hallucinations.
        </motion.p>

        <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/try-demo" className={buttonVariants({ size: "lg", className: "rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-8 h-14 text-lg" })}>
            Try Demo
          </Link>
          <Link href={LIVE_DEMO_URL} target="_blank" className={buttonVariants({ variant: "outline", size: "lg", className: "rounded-xl border-border hover:bg-muted text-foreground px-8 h-14 text-lg" })}>
            Live Demo
          </Link>
          <Link href="/login" className={buttonVariants({ variant: "ghost", size: "lg", className: "rounded-xl text-muted-foreground hover:text-foreground px-8 h-14 text-lg" })}>
            Login
          </Link>
          <Link href={GITHUB_REPOSITORY_URL} target="_blank" className={buttonVariants({ variant: "ghost", size: "lg", className: "rounded-xl text-muted-foreground hover:text-foreground px-8 h-14 text-lg" })}>
            GitHub
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
