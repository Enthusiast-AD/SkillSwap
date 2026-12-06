import { Navbar } from "../../components/Navbar";
import { Footer } from "../../components/Footer";
import { SEO } from "../../components/SEO";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: "By accessing or using Peersy, you agree to comply with these Terms of Service. Peersy is designed strictly for peer-to-peer skill exchange and learning.",
  },
  {
    title: "2. The Exchange Protocol",
    body: "No monetary payments are permitted inside Peersy. Credits are non-transferable community units with no cash value. Repeated unexcused no-shows or misrepresented skills may result in account suspension.",
  },
  {
    title: "3. Conduct & Privacy",
    body: "Respect your peers' time and privacy during live video sessions. Recording or redistributing sessions without explicit participant consent is prohibited.",
  },
];

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-white text-slate-950 flex flex-col">
      <Navbar tone="light" />
      <SEO
        title="Terms of Service"
        description="Peersy terms of service: skill exchange protocol, credit policy, and conduct."
        path="/terms"
      />

      <main className="flex-1 pt-28 sm:pt-32 pb-24 container mx-auto px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-slate-950 mb-4">
            Terms of Service
          </h1>
          <p className="text-slate-600 text-lg mb-14 leading-relaxed">
            The rules that keep Peersy a fair, safe place to exchange skills.
          </p>

          <div className="space-y-10 border-t border-slate-200 pt-10">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="font-display text-xl font-semibold text-slate-950 mb-3">
                  {section.title}
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
