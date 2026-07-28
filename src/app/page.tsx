import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import HeroSection from '@/components/landing/HeroSection';
import ArchitectureVisualizer from '@/components/landing/ArchitectureVisualizer';
import FeatureShowcase from '@/components/landing/FeatureShowcase';
import TechStackSection from '@/components/landing/TechStackSection';
import FAQAndFooter from '@/components/landing/FAQAndFooter';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden relative selection:bg-primary/30">
      
      {/* Global Header */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-primary" />
          <span className="font-heading font-bold text-lg tracking-tight text-foreground">KineticLogic</span>
        </div>
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/login" className="text-sm font-mono text-muted-foreground hover:text-primary transition-colors">Log in</Link>
          <Link href="/try-demo" className={buttonVariants({ className: "rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-6" })}>
            Try Demo
          </Link>
        </nav>
      </header>

      {/* Main Sections */}
      <main className="pt-20">
        <HeroSection />
        <ArchitectureVisualizer />
        <FeatureShowcase />
        <TechStackSection />
        <FAQAndFooter />
      </main>
    </div>
  );
}
