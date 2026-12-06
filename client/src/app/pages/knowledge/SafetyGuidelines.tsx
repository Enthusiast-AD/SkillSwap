import { Navbar } from "../../components/Navbar";
import { Footer } from "../../components/Footer";
import { SEO } from "../../components/SEO";
import { ShieldCheck, Eye, Lock, UserCheck } from "lucide-react";

const guidelines = [
  {
    title: "Check profiles and reviews",
    description:
      "Review skills, bios, and past session ratings before requesting or accepting a session.",
    icon: UserCheck,
  },
  {
    title: "Meet inside Peersy rooms",
    description:
      "Keep communication and video sessions on the platform so time tracking, chat, and credit escrow stay protected.",
    icon: Lock,
  },
  {
    title: "Report unexcused no-shows",
    description:
      "If a learner misses a scheduled session, hosts can submit a no-show report two minutes after start for admin review.",
    icon: Eye,
  },
  {
    title: "Protect your personal details",
    description:
      "Avoid sharing private phone numbers, payment links, or sensitive credentials during live calls.",
    icon: ShieldCheck,
  },
];

export default function SafetyGuidelines() {
  return (
    <div className="min-h-screen bg-white text-slate-950 flex flex-col">
      <Navbar tone="light" />
      <SEO
        title="Safety Guidelines"
        description="Peersy safety guidelines: check profiles, meet on-platform, report no-shows, and protect your privacy during skill exchanges."
        path="/safety"
      />

      <main className="flex-1 pt-28 sm:pt-32 pb-24 container mx-auto px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-slate-950 mb-4">
            Safety Guidelines
          </h1>
          <p className="text-slate-600 text-lg mb-14 leading-relaxed">
            Clear standards and built-in safeguards to keep every peer session reliable and respectful.
          </p>

          <div className="space-y-5">
            {guidelines.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="t-lift rounded-2xl border border-slate-200 bg-[#F8FAFE] p-6 sm:p-7 flex flex-col sm:flex-row gap-5 items-start"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-600/10 text-blue-600 shrink-0 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-slate-950 mb-1.5">
                      {item.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
