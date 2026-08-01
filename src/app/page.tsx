import HeroSection from '@/components/landing/HeroSection';
import ArchitectureVisualizer from '@/components/landing/ArchitectureVisualizer';
import FeatureShowcase from '@/components/landing/FeatureShowcase';
import TechStackSection from '@/components/landing/TechStackSection';
import FAQAndFooter from '@/components/landing/FAQAndFooter';
import LandingNavbar from '@/components/landing/LandingNavbar';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden relative selection:bg-primary/30">
      
      {/* Global Header */}
      <LandingNavbar />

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
