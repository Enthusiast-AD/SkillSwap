import { Navbar } from "../components/Navbar";
import { HeroSection } from "../components/HeroSection";
import { ExchangeModesSection } from "../components/ExchangeModesSection";
import { HowItWorks } from "../components/HowItWorks";
import { SmartMatching } from "../components/SmartMatching";
import { CTASection } from "../components/CTASection";
import { Footer } from "../components/Footer";
import { SEO } from "../components/SEO";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-950 overflow-x-hidden font-sans selection:bg-blue-600/15 selection:text-blue-900">
      <SEO
        title="Free Student Skill Exchange Platform"
        description="Teach skills you know, earn credits, and learn new skills from peers through live 1:1 video sessions."
        path="/"
        type="website"
      />
      <Navbar />
      <main>
        <HeroSection />
        <ExchangeModesSection />
        <HowItWorks />
        <SmartMatching />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
