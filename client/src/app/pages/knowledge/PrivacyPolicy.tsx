import { Navbar } from "../../components/Navbar";
import { Footer } from "../../components/Footer";
import { SEO } from "../../components/SEO";

const sections = [
  {
    title: "What we collect",
    body: "We collect only the information needed to run the platform: your name, email address, the skills you list, your session history, and optional profile details such as your bio and avatar.",
  },
  {
    title: "How we protect it",
    body: "All data is transmitted over encrypted connections and stored securely. Passwords are hashed, and live video rooms use short-lived signed access tokens. We never sell your personal data to third parties.",
  },
  {
    title: "Communication",
    body: "We send transactional emails related to your account, such as session requests, scheduling confirmations, and 10-minute session reminders.",
  },
  {
    title: "Your rights",
    body: "You can inspect or update your profile, skills, and availability at any time from your dashboard, or contact support to request data export or deletion.",
  },
];

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white text-slate-950 flex flex-col">
      <Navbar tone="light" />
      <SEO
        title="Privacy Policy"
        description="How Peersy collects, uses, and protects your data."
        path="/privacy"
      />

      <main className="flex-1 pt-28 sm:pt-32 pb-24 container mx-auto px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-slate-950 mb-4">
            Privacy Policy
          </h1>
          <p className="text-slate-600 text-lg mb-14 leading-relaxed">
            How Peersy handles and protects the information you share on the platform.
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
