import React, { useEffect, useRef, useState } from "react";
import { BorderBeam } from "border-beam";
import { TextMorph } from "torph/react";
import {
  Calendar,
  CalendarCheck,
  Check,
  Clock,
  Coins,
  Lock,
  Repeat,
  Video,
} from "lucide-react";

type Arrangement = "BARTER" | "CREDITS";

/**
 * Stageshow hero illustration of Peersy's session workspace.
 * Demonstrates direct barter vs credit escrow settlement, slot confirmation,
 * and mode-reactive satellite notification with reduced-motion and visibility guards.
 */
export function PeersyStageDemo() {
  const rootRef = useRef<HTMLDivElement>(null);

  const [arrangement, setArrangement] = useState<Arrangement>("BARTER");
  const [slotConfirmed, setSlotConfirmed] = useState(true);
  const [isUserControlled, setIsUserControlled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== "undefined" ? document.visibilityState === "visible" : true
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const onMotionChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", onMotionChange);
    return () => mediaQuery.removeEventListener("change", onMotionChange);
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsInView(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (isUserControlled || isHovered || !isInView || !isTabVisible || reducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setArrangement((prev) => (prev === "BARTER" ? "CREDITS" : "BARTER"));
    }, 4200);

    return () => window.clearInterval(timer);
  }, [isUserControlled, isHovered, isInView, isTabVisible, reducedMotion]);

  const selectMode = (mode: Arrangement) => {
    setIsUserControlled(true);
    setArrangement(mode);
  };

  const toggleConfirm = () => {
    setIsUserControlled(true);
    setSlotConfirmed((prev) => !prev);
  };

  const isBarter = arrangement === "BARTER";

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative mx-auto w-full max-w-5xl pt-2 pb-4"
    >
      <div className="relative">
        <BorderBeam
          size="line"
          colorVariant="ocean"
          theme="light"
          strength={0.65}
          borderRadius={20}
          duration={3.2}
        >
          <div
            className="relative overflow-hidden rounded-[20px] border border-slate-200/90 bg-white shadow-[0_24px_70px_-16px_rgba(15,39,94,0.18),0_4px_18px_rgba(15,39,94,0.06)]"
            style={{
              maskImage:
                "linear-gradient(to bottom, black 78%, rgba(0,0,0,0.88) 91%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, black 78%, rgba(0,0,0,0.88) 91%, transparent 100%)",
            }}
          >
            {/* Quiet Browser Chrome */}
            <div className="flex h-10 items-center justify-between border-b border-slate-200/80 bg-[#F8FAFE] px-4">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300/90" />
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-[11px] font-medium text-slate-500">
                <Lock className="h-3 w-3 text-slate-400" />
                <span>peersy.vercel.app/sessions</span>
              </div>
              <div className="w-12" aria-hidden="true" />
            </div>

            {/* App Workspace */}
            <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] text-left">
              {/* Quiet Sidebar (filler bars at edges, keeping focus on the focal session) */}
              <div className="hidden md:flex flex-col gap-5 border-r border-slate-100 bg-[#FAFBFD] p-5">
                <div className="flex items-center gap-2.5">
                  <div className="h-6 w-6 rounded-md bg-blue-600/15 flex items-center justify-center">
                    <div className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
                  </div>
                  <div className="h-2.5 w-16 rounded-full bg-slate-300/80" />
                </div>

                <div className="space-y-2.5 pt-1">
                  <div className="h-7 rounded-lg bg-slate-100/70 px-2.5 flex items-center">
                    <div className="h-2 w-20 rounded-full bg-slate-300/80" />
                  </div>
                  <div className="h-7 rounded-lg bg-blue-50/90 border border-blue-100 px-2.5 flex items-center">
                    <div className="h-2 w-24 rounded-full bg-blue-500/70" />
                  </div>
                  <div className="h-7 rounded-lg px-2.5 flex items-center">
                    <div className="h-2 w-14 rounded-full bg-slate-200" />
                  </div>
                  <div className="h-7 rounded-lg px-2.5 flex items-center">
                    <div className="h-2 w-20 rounded-full bg-slate-200" />
                  </div>
                </div>

                <div className="mt-auto rounded-xl border border-slate-200/70 bg-white p-3">
                  <div className="h-2 w-12 rounded-full bg-slate-200 mb-2" />
                  <div className="text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    <TextMorph numbers>
                      {isBarter ? "60 credits" : "0 reserved"}
                    </TextMorph>
                  </div>
                </div>
              </div>

              {/* Main Focal Panel */}
              <div className="p-5 sm:p-7 pb-12">
                {/* Header & Mode Switch */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative h-11 w-11 shrink-0">
                      <div className="h-full w-full rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white font-display font-semibold text-sm flex items-center justify-center ring-2 ring-white shadow-[0_0_0_1px_rgba(226,232,240,0.9)]">
                        AM
                      </div>
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[15px] font-semibold text-slate-950 truncate">
                        Aarav Mehta · TypeScript Architecture
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 truncate">
                        <TextMorph>
                          {isBarter
                            ? "He teaches TypeScript · You teach UI Motion"
                            : "60-min credit session · billed by actual minutes"}
                        </TextMorph>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Mode Toggle */}
                  <div
                    className="relative grid grid-cols-2 rounded-xl bg-slate-100 p-1 self-start sm:self-auto shrink-0"
                    role="tablist"
                    aria-label="Session mode"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white shadow-sm transition-transform duration-300 ease-[var(--t-ease-out)] motion-reduce:transition-none"
                      style={{
                        transform: isBarter ? "translateX(0%)" : "translateX(100%)",
                      }}
                    />
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isBarter}
                      onClick={() => selectMode("BARTER")}
                      className={`t-press relative z-10 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                        isBarter
                          ? "text-slate-950"
                          : "text-slate-600 hover:text-slate-950"
                      }`}
                    >
                      <Repeat className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Direct barter</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={!isBarter}
                      onClick={() => selectMode("CREDITS")}
                      className={`t-press relative z-10 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                        !isBarter
                          ? "text-slate-950"
                          : "text-slate-600 hover:text-slate-950"
                      }`}
                    >
                      <Coins className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Credit escrow</span>
                    </button>
                  </div>
                </div>

                {/* Proposal + Settlement Row */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-[1.25fr_1fr] gap-4">
                  {/* Schedule Proposal Card */}
                  <div className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-4 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Calendar className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-[13px] font-semibold text-slate-950">
                            Thu, 6:30 PM – 7:30 PM
                          </div>
                          <div className="text-xs text-slate-500">
                            <TextMorph>
                              {slotConfirmed
                                ? "Both peers agreed · room peersy-84f2"
                                : "Awaiting confirmation from Aarav"}
                            </TextMorph>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        60 min session
                      </span>
                      <button
                        type="button"
                        onClick={toggleConfirm}
                        className={`t-press inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                          slotConfirmed
                            ? "bg-blue-600 text-white shadow-[0_2px_8px_rgba(37,99,235,0.28)]"
                            : "bg-white border border-slate-200 text-slate-800 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="relative grid h-3.5 w-3.5 shrink-0 place-items-center"
                        >
                          <Check
                            className={`[grid-area:1/1] h-3.5 w-3.5 transition-[transform,opacity] duration-200 ease-[var(--t-ease-spring)] motion-reduce:transition-none ${
                              slotConfirmed ? "scale-100 opacity-100" : "scale-0 opacity-0"
                            }`}
                          />
                          <CalendarCheck
                            className={`[grid-area:1/1] h-3.5 w-3.5 transition-[transform,opacity] duration-200 ease-[var(--t-ease-out)] motion-reduce:transition-none ${
                              !slotConfirmed ? "scale-100 opacity-100" : "scale-75 opacity-0"
                            }`}
                          />
                        </span>
                        <TextMorph>
                          {slotConfirmed ? "Scheduled" : "Confirm slot"}
                        </TextMorph>
                      </button>
                    </div>
                  </div>

                  {/* Escrow / Cost Card */}
                  <div className="rounded-xl border border-slate-200/80 bg-white p-4 flex flex-col justify-between gap-3">
                    <div className="text-xs font-medium text-slate-500">
                      <TextMorph>
                        {isBarter ? "Skill swap settlement" : "Credit escrow"}
                      </TextMorph>
                    </div>

                    <div className="text-2xl font-display font-semibold text-slate-950 tabular-nums tracking-tight">
                      <TextMorph numbers>
                        {isBarter ? "0 credits" : "60 credits"}
                      </TextMorph>
                    </div>

                    <div className="text-xs text-slate-500 leading-relaxed">
                      <TextMorph>
                        {isBarter
                          ? "Direct swap — zero credits leave either balance."
                          : "Held at booking. Unused minutes refund on exit."}
                      </TextMorph>
                    </div>
                  </div>
                </div>

                {/* Quiet secondary rows (minimal filler beneath the focal story) */}
                <div className="mt-4 space-y-2.5 pt-2">
                  <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-7 w-7 rounded-full bg-slate-100" />
                      <div className="h-2.5 w-36 rounded-full bg-slate-200/90" />
                    </div>
                    <div className="h-2.5 w-16 rounded-full bg-slate-100" />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-7 w-7 rounded-full bg-slate-100" />
                      <div className="h-2.5 w-44 rounded-full bg-slate-200/80" />
                    </div>
                    <div className="h-2.5 w-12 rounded-full bg-slate-100" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </BorderBeam>

        {/* Satellite Card straddling the right edge */}
        <div className="hidden lg:flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-[0_14px_34px_-8px_rgba(11,18,32,0.16)] absolute -right-4 top-20 z-20 max-w-[245px]">
          <div className="relative grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white shrink-0">
            <Video
              aria-hidden="true"
              className={`[grid-area:1/1] h-4 w-4 transition-[transform,opacity] duration-200 ease-[var(--t-ease-out)] motion-reduce:transition-none ${
                isBarter ? "opacity-100 rotate-0" : "opacity-0 -rotate-12"
              }`}
            />
            <Coins
              aria-hidden="true"
              className={`[grid-area:1/1] h-4 w-4 transition-[transform,opacity] duration-200 ease-[var(--t-ease-out)] motion-reduce:transition-none ${
                !isBarter ? "opacity-100 rotate-0" : "opacity-0 rotate-12"
              }`}
            />
          </div>
          <div className="min-w-0 text-left">
            <div className="text-xs font-semibold text-slate-950 whitespace-nowrap overflow-hidden">
              <TextMorph>{isBarter ? "Live room opens" : "60 credits held"}</TextMorph>
            </div>
            <div className="text-[11px] text-slate-500 whitespace-nowrap overflow-hidden">
              <TextMorph>
                {isBarter
                  ? "10 min before start · HD audio"
                  : "Unused minutes refund on exit"}
              </TextMorph>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
