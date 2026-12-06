import React from "react";

const steps = [
  {
    number: "01",
    title: "List what you teach and want",
    description:
      "Add the skills you can explain well and the ones you want to pick up, plus the weekly hours you are free.",
  },
  {
    number: "02",
    title: "Agree on barter or credits",
    description:
      "Message matches inside your session thread, propose a time from their availability, and lock in a direct swap or credit rate.",
  },
  {
    number: "03",
    title: "Meet live in the browser",
    description:
      "Join the built-in HD video room ten minutes before start. Share your screen, finish the class, and leave a review.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-[#F8FAFE] border-y border-slate-200/70 py-20 sm:py-28"
    >
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="max-w-2xl mb-14">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.1] font-semibold text-slate-950">
            How a skill swap happens.
          </h2>
          <p className="text-slate-600 text-base sm:text-lg mt-4 leading-relaxed">
            Three straightforward steps from adding your skills to joining a live session.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className="t-lift rounded-2xl border border-slate-200/90 bg-white p-7 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-mono font-semibold text-blue-600 mb-4">
                  {step.number}
                </div>
                <h3 className="font-display text-xl font-semibold text-slate-950 mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
