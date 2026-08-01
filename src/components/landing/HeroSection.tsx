'use client';

import { motion, Variants, useReducedMotion } from 'framer-motion';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { GITHUB_REPOSITORY_URL } from '@/lib/constants';
import { useAuthStore } from '@/stores/authStore';
import { useDemoStore } from '@/stores/demoStore';
import { ArrowRight, Sparkles } from 'lucide-react';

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
  const { isAuthenticated } = useAuthStore();
  const { isDemoMode } = useDemoStore();
  const isLoggedIn = isAuthenticated || isDemoMode;
  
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

  const tryDemoHref = isLoggedIn ? '/dashboard?intent=guided-demo' : '/register?intent=guided-demo';

  return (
    <section className="relative w-full min-h-[90vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden pt-20 pb-12">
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
        <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-8 border border-primary/30 bg-primary/10 text-primary text-xs font-mono rounded-full shadow-sm">
          <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
          DOCENTRA ENTERPRISE RAG PLATFORM
        </motion.div>

        <motion.h1 variants={fadeUp} className="font-heading text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-[1.08] text-foreground">
          Private Knowledge.<br/><span className="text-primary">Intelligent Answers.</span>
        </motion.h1>

        <motion.p variants={fadeUp} className="text-xl md:text-2xl text-muted-foreground max-w-2xl mb-12 font-sans leading-relaxed">
          Upload enterprise documents. Retrieve verified knowledge. Generate grounded answers strictly from your private data without hallucinations.
        </motion.p>

        <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-4">
          <Link href={tryDemoHref} className={buttonVariants({ size: "lg", className: "rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-8 h-14 text-lg font-heading font-bold shadow-lg shadow-primary/25 gap-2" })}>
            <Sparkles className="w-5 h-5" /> Try Demo
          </Link>
          
          <Link href="#architecture" className={buttonVariants({ variant: "outline", size: "lg", className: "rounded-xl border-border/80 hover:bg-muted text-foreground px-8 h-14 text-lg font-heading font-semibold gap-2" })}>
            Architecture <ArrowRight className="w-4 h-4" />
          </Link>

          {!isLoggedIn ? (
            <Link href="/login" className={buttonVariants({ variant: "ghost", size: "lg", className: "rounded-xl text-muted-foreground hover:text-foreground px-6 h-14 text-lg font-heading" })}>
              Login
            </Link>
          ) : (
            <Link href="/dashboard" className={buttonVariants({ variant: "ghost", size: "lg", className: "rounded-xl text-muted-foreground hover:text-foreground px-6 h-14 text-lg font-heading" })}>
              Workspace
            </Link>
          )}

          <Link href={GITHUB_REPOSITORY_URL} target="_blank" className={buttonVariants({ variant: "ghost", size: "lg", className: "rounded-xl text-muted-foreground hover:text-foreground px-6 h-14 text-lg font-heading" })}>
            GitHub
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
