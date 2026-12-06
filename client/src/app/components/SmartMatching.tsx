import React, { useEffect, useId, useRef, useState } from "react";
import { BorderBeam } from "border-beam";
import { TextMorph } from "torph/react";
import {
  ArrowLeftRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Calendar,
  GraduationCap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import riyaPhoto from "../../assets/peers/riya.webp";
import devanshPhoto from "../../assets/peers/devansh.webp";
import noahPhoto from "../../assets/peers/noah.webp";

interface SkillSample {
  skill: string;
  peerName: string;
  initials: string;
  photo?: string;
  teaches: string;
  wants: string;
  slot: string;
  mode: string;
}

const CYCLE_INTERVAL_MS = 3600;

const SKILL_SAMPLES: SkillSample[] = [
  {
    skill: "React",
    peerName: "Riya Kulkarni",
    initials: "RK",
    photo: riyaPhoto,
    teaches: "React hooks & state",
    wants: "Figma auto-layout",
    slot: "Tue · 7:00 PM",
    mode: "Open to direct barter",
  },
  {
    skill: "Python",
    peerName: "Devansh Nair",
    initials: "DN",
    photo: devanshPhoto,
    teaches: "Python & pandas",
    wants: "SQL query tuning",
    slot: "Wed · 6:00 PM",
    mode: "Barter or 60 credits/hr",
  },
  {
    skill: "Figma",
    peerName: "Maya Lin",
    initials: "ML",
    teaches: "Design systems in Figma",
    wants: "TypeScript basics",
    slot: "Thu · 8:30 PM",
    mode: "Open to direct barter",
  },
  {
    skill: "SQL",
    peerName: "Kabir Verma",
    initials: "KV",
    teaches: "Postgres indexing & joins",
    wants: "Conversational Spanish",
    slot: "Sat · 11:00 AM",
    mode: "Barter or 60 credits/hr",
  },
  {
    skill: "Spanish",
    peerName: "Lucia Morales",
    initials: "LM",
    teaches: "Spanish speaking practice",
    wants: "Git & pull requests",
    slot: "Fri · 5:30 PM",
    mode: "Open to direct barter",
  },
  {
    skill: "Guitar",
    peerName: "Noah Bennett",
    initials: "NB",
    photo: noahPhoto,
    teaches: "Acoustic fingerpicking",
    wants: "Python scripting",
    slot: "Sun · 4:00 PM",
    mode: "Barter or 60 credits/hr",
  },
];

function useAutoCycle(
  count: number,
  { intervalMs, paused }: { intervalMs: number; paused: boolean }
) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (paused || count <= 1) return;
    const timeoutId = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, intervalMs);

    return () => window.clearTimeout(timeoutId);
  }, [activeIndex, count, intervalMs, paused]);

  return [activeIndex, setActiveIndex] as const;
}

function StackedCrossfade({
  items,
  activeIndex,
}: {
  items: string[];
  activeIndex: number;
}) {
  return (
    <span className="grid">
      {items.map((text, index) => {
        const isActive = index === activeIndex;
        return (
          <span
            key={text}
            aria-hidden={!isActive || undefined}
            className={`[grid-area:1/1] transition-[opacity,transform,filter] duration-200 ease-[var(--t-ease-out)] motion-reduce:transition-none ${
              isActive
                ? "opacity-100 translate-y-0 blur-0"
                : "opacity-0 translate-y-1 blur-[2px] pointer-events-none select-none"
            }`}
          >
            {text}
          </span>
        );
      })}
    </span>
  );
}

export function SmartMatching() {
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const containerRef = useRef<HTMLDivElement>(null);

  const [userPicked, setUserPicked] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(() =>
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
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.35 }
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const interactionPaused = hovered || focusWithin || !inView || !tabVisible;
  const paused = userPicked || reducedMotion || interactionPaused;

  const [activeIndex, setActiveIndex] = useAutoCycle(SKILL_SAMPLES.length, {
    intervalMs: CYCLE_INTERVAL_MS,
    paused,
  });

  const current = SKILL_SAMPLES[activeIndex] ?? SKILL_SAMPLES[0];

  const handleSelectSkill = (index: number) => {
    setUserPicked(true);
    setActiveIndex(index);
  };

  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="container mx-auto px-6 max-w-6xl">
        <div
          ref={containerRef}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setFocusWithin(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setFocusWithin(false);
            }
          }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
        >
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.1] font-semibold text-slate-950">
              Pick a skill. See who teaches it.
            </h2>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              Filter peers by what they teach, check their weekly slots, and send a session request with your preferred mode.
            </p>

            {/* Interactive Skill Selector */}
            <div
              role="tablist"
              aria-label="Filter peers by skill"
              className="flex flex-wrap gap-2 pt-1"
            >
              {SKILL_SAMPLES.map((item, index) => {
                const active = index === activeIndex;
                return (
                  <button
                    key={item.skill}
                    id={`${baseId}-tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={panelId}
                    onClick={() => handleSelectSkill(index)}
                    className={`t-press relative overflow-hidden rounded-full px-4 py-2 text-sm font-medium border cursor-pointer ${
                      active
                        ? "bg-blue-600 text-white border-blue-600 shadow-[0_2px_10px_rgba(37,99,235,0.28)]"
                        : "bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:text-slate-950"
                    }`}
                  >
                    <span className="relative z-10">{item.skill}</span>
                    {active && !userPicked && !reducedMotion && (
                      <span
                        key={`progress-${activeIndex}`}
                        aria-hidden="true"
                        className="t-progress pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-white/60"
                        style={{
                          ["--t-progress-duration" as string]: `${CYCLE_INTERVAL_MS}ms`,
                          animationPlayState: interactionPaused ? "paused" : "running",
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6">
            <BorderBeam
              size="sm"
              colorVariant="ocean"
              theme="light"
              strength={0.5}
              borderRadius={20}
              duration={3}
            >
              <div
                id={panelId}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-${activeIndex}`}
                aria-live={userPicked ? "polite" : "off"}
                className="rounded-[20px] border border-slate-200/90 bg-white p-6 sm:p-7 shadow-[0_14px_40px_-14px_rgba(11,18,32,0.1)]"
              >
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative h-12 w-12 shrink-0">
                      <div className="relative h-full w-full overflow-hidden rounded-full ring-2 ring-white shadow-[0_0_0_1px_rgba(226,232,240,0.9)]">
                        {SKILL_SAMPLES.map((sample, index) => {
                          const isActive = index === activeIndex;
                          return sample.photo ? (
                            <img
                              key={sample.skill}
                              src={sample.photo}
                              alt={sample.peerName}
                              width={48}
                              height={48}
                              loading="lazy"
                              decoding="async"
                              aria-hidden={!isActive || undefined}
                              className={`absolute inset-0 h-full w-full rounded-full object-cover transition-opacity duration-300 ease-[var(--t-ease-out)] motion-reduce:transition-none ${
                                isActive ? "opacity-100" : "opacity-0 pointer-events-none"
                              }`}
                            />
                          ) : (
                            <div
                              key={sample.skill}
                              aria-hidden={!isActive || undefined}
                              className={`absolute inset-0 flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white font-display font-semibold text-sm transition-opacity duration-300 ease-[var(--t-ease-out)] motion-reduce:transition-none ${
                                isActive ? "opacity-100" : "opacity-0 pointer-events-none"
                              }`}
                            >
                              {sample.initials}
                            </div>
                          );
                        })}
                      </div>
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="font-display text-lg font-semibold text-slate-950 truncate">
                          <TextMorph>{current.peerName}</TextMorph>
                        </div>
                        <BadgeCheck
                          className="h-4 w-4 text-blue-600 shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        <TextMorph>{current.mode}</TextMorph>
                      </div>
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 rounded-lg px-3 py-1.5 shrink-0 whitespace-nowrap">
                    <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <TextMorph>{current.slot}</TextMorph>
                  </div>
                </div>

                <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 py-5">
                  <div className="rounded-xl bg-[#F8FAFE] border border-slate-200/70 p-4 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                      <GraduationCap
                        className="h-3.5 w-3.5 text-slate-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Teaches</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-950">
                      <StackedCrossfade
                        items={SKILL_SAMPLES.map((s) => s.teaches)}
                        activeIndex={activeIndex}
                      />
                    </div>
                  </div>

                  <div
                    aria-hidden="true"
                    className="hidden sm:flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-500 shadow-xs absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
                  >
                    <ArrowLeftRight
                      className="h-3.5 w-3.5 transition-transform duration-500 ease-[var(--t-ease-out)] motion-reduce:transition-none"
                      style={{ transform: `rotate(${activeIndex * 180}deg)` }}
                    />
                  </div>

                  <div className="rounded-xl bg-[#F8FAFE] border border-slate-200/70 p-4 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                      <BookOpen
                        className="h-3.5 w-3.5 text-slate-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Wants to learn</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-950">
                      <StackedCrossfade
                        items={SKILL_SAMPLES.map((s) => s.wants)}
                        activeIndex={activeIndex}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <span className="text-xs text-slate-500">
                    Sample peer profile · live matches inside
                  </span>
                  <Button asChild variant="ink" size="sm">
                    <Link to="/signup" className="group">
                      Find matches
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 ease-[var(--t-ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                    </Link>
                  </Button>
                </div>
              </div>
            </BorderBeam>
          </div>
        </div>
      </div>
    </section>
  );
}
