import React, { useState } from "react";
import { BorderBeam } from "border-beam";
import { TextMorph } from "torph/react";
import { Scale, Coins, Video, MessageCircle, Clock, ShieldCheck } from "lucide-react";
import { VideoSessionStage } from "./landing/VideoSessionStage";

interface CrossfadeTextProps {
  active: "BARTER" | "CREDITS";
  barter: string;
  credits: string;
}

function CrossfadeText({ active, barter, credits }: CrossfadeTextProps) {
  const isBarter = active === "BARTER";
  const baseClass =
    "[grid-area:1/1] transition-[opacity,transform,filter] duration-200 ease-[var(--t-ease-out)] motion-reduce:transition-none";

  return (
    <span className="grid">
      <span
        aria-hidden={!isBarter || undefined}
        className={`${baseClass} ${
          isBarter
            ? "opacity-100 translate-y-0 blur-0"
            : "opacity-0 translate-y-1 blur-[2px] pointer-events-none select-none"
        }`}
      >
        {barter}
      </span>
      <span
        aria-hidden={isBarter || undefined}
        className={`${baseClass} ${
          !isBarter
            ? "opacity-100 translate-y-0 blur-0"
            : "opacity-0 translate-y-1 blur-[2px] pointer-events-none select-none"
        }`}
      >
        {credits}
      </span>
    </span>
  );
}

export function ExchangeModesSection() {
  const [mode, setMode] = useState<"BARTER" | "CREDITS">("BARTER");

  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="container mx-auto px-6 max-w-6xl space-y-24 sm:space-y-32">
        {/* Part 1: Two Fair Ways to Learn */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.1] font-semibold text-slate-950">
              Two fair ways to book a session.
            </h2>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              Every member starts with 60 free credits. Trade skills one-for-one at zero cost, or spend credits when you only want to learn.
            </p>

            {/* Interactive Mode Selector */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-[#F8FAFE] p-1 gap-1">
              <button
                type="button"
                onClick={() => setMode("BARTER")}
                className={`t-press inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium cursor-pointer ${
                  mode === "BARTER"
                    ? "bg-white text-slate-950 shadow-sm border border-slate-200/80"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                <Scale
                  className={`w-4 h-4 text-blue-600 transition-transform duration-200 ease-[var(--t-ease-out)] ${
                    mode === "BARTER" ? "scale-110" : "scale-100"
                  }`}
                />
                Direct barter
              </button>
              <button
                type="button"
                onClick={() => setMode("CREDITS")}
                className={`t-press inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium cursor-pointer ${
                  mode === "CREDITS"
                    ? "bg-white text-slate-950 shadow-sm border border-slate-200/80"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                <Coins
                  className={`w-4 h-4 text-blue-600 transition-transform duration-200 ease-[var(--t-ease-out)] ${
                    mode === "CREDITS" ? "scale-110" : "scale-100"
                  }`}
                />
                Credit escrow
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <BorderBeam
              size="md"
              colorVariant="ocean"
              theme="light"
              strength={0.55}
              borderRadius={20}
              duration={3.4}
            >
              <div className="rounded-[20px] border border-slate-200/90 bg-[#F8FAFE] p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-500">
                      <TextMorph>
                        {mode === "BARTER" ? "Barter exchange rate" : "Escrow rate"}
                      </TextMorph>
                    </div>
                    <div className="font-display text-3xl sm:text-4xl font-semibold text-slate-950 mt-1 tabular-nums">
                      <TextMorph numbers>
                        {mode === "BARTER" ? "0 credits" : "1 credit / min"}
                      </TextMorph>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200/90 px-4 py-3 text-left sm:text-right shrink-0 whitespace-nowrap">
                    <div className="text-xs text-slate-500">
                      <TextMorph>
                        {mode === "BARTER" ? "Balance impact" : "42-min session bill"}
                      </TextMorph>
                    </div>
                    <div className="text-base font-semibold text-blue-600 mt-0.5 tabular-nums">
                      <TextMorph numbers>
                        {mode === "BARTER" ? "No credits spent" : "42 charged · 18 refunded"}
                      </TextMorph>
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5 pt-6">
                  <div className="rounded-xl bg-white border border-slate-200/80 p-4 min-w-0">
                    <div className="text-xs font-medium text-slate-500 mb-1.5">
                      How it settles
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      <CrossfadeText
                        active={mode}
                        barter="Both members teach each other a skill. Credits stay untouched."
                        credits="Credits lock when booked and transfer strictly for elapsed room minutes."
                      />
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200/80 p-4 min-w-0">
                    <div className="text-xs font-medium text-slate-500 mb-1.5">
                      If a session ends early
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      <CrossfadeText
                        active={mode}
                        barter="Reschedule in session chat or flag an unexcused no-show."
                        credits="Unused reserved credits return straight to your balance."
                      />
                    </p>
                  </div>
                </div>
              </div>
            </BorderBeam>
          </div>
        </div>

        {/* Part 2: Built-in Live Video Classroom */}
        <div id="live-classroom" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <VideoSessionStage />
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.1] font-semibold text-slate-950">
              A live video room built for teaching.
            </h2>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              No calendar links or external meeting apps. Rooms open ten minutes before start right in your browser.
            </p>

            <div className="space-y-4 pt-1">
              <div className="flex items-start gap-3.5">
                <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Video className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-950">
                    Camera and mic check before entry
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                    Pick your microphone, camera, and speaker in the lobby before joining live.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <MessageCircle className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-950">
                    Screen sharing and persistent chat
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                    Pin code or slides to the stage and share snippets without losing message history.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-950">
                    Verified time tracking
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                    Room join and finish events track actual session length for accurate credit settlement.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
