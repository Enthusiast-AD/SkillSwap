import React from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";

export function CTASection() {
  return (
    <section className="peersy-cta-wash bg-white border-t border-slate-200/70 py-24 sm:py-32 text-center">
      <div className="container mx-auto px-6 max-w-3xl flex flex-col items-center">
        <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-950 mb-5">
          Start your first skill swap today.
        </h2>
        <p className="text-slate-600 text-base sm:text-lg mb-9 max-w-lg leading-relaxed">
          Create your profile in under a minute, get 60 starting credits, and book a live 1:1 session with a peer.
        </p>
        <Button
          asChild
          variant="default"
          size="pill"
          className="h-12 px-8 text-[15px] font-semibold"
        >
          <Link to="/signup">
            Start swapping free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
