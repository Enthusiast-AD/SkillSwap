import { Navbar } from "../../components/Navbar";
import { Footer } from "../../components/Footer";
import { SEO } from "../../components/SEO";
import { Coins, BookOpen, HelpCircle, MessageSquare } from "lucide-react";

const faqs = [
  {
    question: "How does the credit system work?",
    answer:
      "Every new member receives 60 starting credits. Teaching a credit-paid session earns 1 credit per minute (60 credits for a full hour). Credits are reserved when you book and settled for the exact minutes spent in the room—unused minutes refund automatically.",
    icon: Coins,
  },
  {
    question: "What is the difference between barter and credits?",
    answer:
      "In a direct barter session, both members agree to swap skills one-for-one with zero credits exchanged. Credit sessions let you learn from someone even when you don't have a skill they currently want.",
    icon: BookOpen,
  },
  {
    question: "Is Peersy free to use?",
    answer:
      "Yes. Peersy charges no platform fees or subscriptions. Credits are non-monetary community units earned strictly by teaching.",
    icon: HelpCircle,
  },
  {
    question: "How do scheduling and live sessions work?",
    answer:
      "Pick an open time from your partner's weekly availability slots in the session thread. Once both peers agree, the built-in HD video room opens 10 minutes before the scheduled start.",
    icon: MessageSquare,
  },
];

export default function HelpCenter() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <div className="min-h-screen bg-white text-slate-950 flex flex-col">
      <Navbar tone="light" />
      <SEO
        title="Help Center - FAQs"
        description="Answers to common questions about the Peersy credit system, direct skill bartering, scheduling sessions, and live video rooms."
        path="/help"
        jsonLd={faqJsonLd}
      />

      <main className="flex-1 pt-28 sm:pt-32 pb-24 container mx-auto px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-slate-950 mb-4">
            Help Center
          </h1>
          <p className="text-slate-600 text-lg mb-14 leading-relaxed max-w-2xl">
            Answers to the most common questions about credits, barter swaps, scheduling, and live classrooms.
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {faqs.map((faq) => {
              const Icon = faq.icon;
              return (
                <div
                  key={faq.question}
                  className="t-lift rounded-2xl border border-slate-200 bg-[#F8FAFE] p-7"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="font-display text-lg font-semibold text-slate-950 mb-2.5">
                    {faq.question}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {faq.answer}
                  </p>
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
