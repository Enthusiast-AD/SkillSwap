import React from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { PeersyStageDemo } from "./landing/PeersyStageDemo";

export function HeroSection() {
  return (
    <section className="peersy-hero-sky relative pt-28 sm:pt-32 pb-16 sm:pb-24 overflow-hidden">
      <div className="container mx-auto px-6 relative z-10 flex flex-col items-center text-center max-w-4xl">
        <h1 className="font-display text-[2.55rem] leading-[1.05] sm:text-6xl lg:text-[4.25rem] font-semibold tracking-[-0.03em] text-white mb-5 max-w-3xl">
          Trade what you know. Learn what you need.
        </h1>

        <p className="text-base sm:text-lg text-blue-50/90 max-w-xl mb-8 leading-relaxed font-normal">
          One-on-one live video sessions with peers. Swap skills directly for free, or pay by the minute with credits.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14 w-full sm:w-auto">
          <Button
            asChild
            variant="surface"
            size="pill"
            className="w-full sm:w-auto h-12 px-7 text-[15px] font-semibold"
          >
            <Link to="/signup">
              Start swapping free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
          <button
            type="button"
            onClick={() =>
              document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })
            }
            className="t-press w-full sm:w-auto h-12 px-7 rounded-full border border-white/30 bg-white/12 text-white font-medium hover:bg-white/20 text-[15px] backdrop-blur-sm cursor-pointer whitespace-nowrap"
          >
            See how it works
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-6xl">
        <PeersyStageDemo />
      </div>
    </section>
  );
}
