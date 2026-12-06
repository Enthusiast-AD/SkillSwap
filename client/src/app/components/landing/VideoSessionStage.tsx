import React, { useState, useEffect } from "react";
import { Mic, MicOff, MonitorUp, MessageCircle, Video, Clock } from "lucide-react";
import { TextMorph } from "torph/react";

/**
 * Stageshow dark-studio illustration of Peersy's LiveKit 1:1 classroom.
 * Demonstrates active screen share, participant video tiles, speaker focus,
 * and live elapsed billing timer without leaving the landing page.
 */
export function VideoSessionStage() {
  const [micOn, setMicOn] = useState(true);
  const [chatOpen, setChatOpen] = useState(true);
  const [seconds, setSeconds] = useState(1462);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0B0D12] text-white shadow-[0_24px_64px_-16px_rgba(11,18,32,0.35)]">
      {/* Studio Top Bar */}
      <div className="flex h-11 items-center justify-between border-b border-white/10 bg-[#10131A] px-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
          <span className="text-xs font-semibold text-white truncate">
            React State Patterns · 1:1 Session
          </span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-200 tabular-nums shrink-0">
          <Clock className="h-3 w-3 text-blue-400" />
          <span>{mm}:{ss}</span>
        </div>
      </div>

      {/* Stage + Chat Split */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_190px] min-h-[260px]">
        {/* Stage Area */}
        <div className="p-3.5 flex flex-col gap-3">
          {/* Shared Screen Frame */}
          <div className="relative flex-1 rounded-xl border border-blue-500/40 bg-[#121622] p-4 flex flex-col justify-between min-h-[155px]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-blue-300">
                Aarav is presenting screen
              </span>
              <span className="h-2 w-2 rounded-full bg-blue-400" />
            </div>

            {/* Quiet Code Window Inside Screen Share */}
            <div className="my-2 rounded-lg border border-white/10 bg-[#0B0D12] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
              <div className="text-blue-400">const [state, dispatch] = useReducer(</div>
              <div className="pl-4 text-slate-300">sessionReducer, initialState</div>
              <div className="text-blue-400">);</div>
            </div>

            <div className="flex items-center gap-2">
              <div className="h-1.5 w-16 rounded-full bg-white/15" />
              <div className="h-1.5 w-10 rounded-full bg-white/10" />
            </div>
          </div>

          {/* Participant Tiles Rail */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="relative flex items-center justify-between rounded-xl border border-blue-500/60 bg-[#151924] px-3 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-7 w-7 rounded-full bg-blue-600 text-[11px] font-semibold flex items-center justify-center shrink-0">
                  AM
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-white truncate">Aarav M.</div>
                  <div className="text-[10px] text-blue-300">Speaking</div>
                </div>
              </div>
              <Mic className="h-3.5 w-3.5 text-blue-400 shrink-0" />
            </div>

            <div className="relative flex items-center justify-between rounded-xl border border-white/10 bg-[#151924] px-3 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-7 w-7 rounded-full bg-slate-700 text-[11px] font-semibold flex items-center justify-center shrink-0">
                  YO
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-white truncate">You</div>
                  <div className="text-[10px] text-slate-400">
                    <TextMorph>{micOn ? "Mic live" : "Muted"}</TextMorph>
                  </div>
                </div>
              </div>
              {micOn ? (
                <Mic className="h-3.5 w-3.5 text-slate-300 shrink-0" />
              ) : (
                <MicOff className="h-3.5 w-3.5 text-red-400 shrink-0" />
              )}
            </div>
          </div>
        </div>

        {/* In-call Chat Drawer */}
        {chatOpen && (
          <div className="hidden sm:flex flex-col border-l border-white/10 bg-[#0F1218] p-3">
            <div className="text-[11px] font-semibold text-slate-300 pb-2.5 border-b border-white/10">
              Class chat
            </div>
            <div className="flex-1 space-y-2.5 py-3 text-[11px]">
              <div className="rounded-lg bg-white/10 px-2.5 py-2 text-slate-200 leading-snug">
                Try extracting the reducer into its own hook.
              </div>
              <div className="rounded-lg bg-blue-600 px-2.5 py-2 text-white leading-snug ml-3">
                Got it — sharing my screen next.
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[10px] text-slate-400">
              Message Aarav...
            </div>
          </div>
        )}
      </div>

      {/* Studio Control Bar */}
      <div className="flex items-center justify-center gap-2 border-t border-white/10 bg-[#10131A] px-4 py-2.5">
        <button
          type="button"
          onClick={() => setMicOn((m) => !m)}
          aria-label="Toggle microphone preview"
          className={`t-press h-8 w-8 rounded-full flex items-center justify-center cursor-pointer ${
            micOn ? "bg-white/10 text-white hover:bg-white/20" : "bg-red-500 text-white"
          }`}
        >
          {micOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
        </button>
        <div className="h-8 w-8 rounded-full bg-white/10 text-white flex items-center justify-center">
          <Video className="h-3.5 w-3.5" />
        </div>
        <div className="h-8 px-3 rounded-full bg-blue-600 text-white text-[11px] font-medium flex items-center gap-1.5">
          <MonitorUp className="h-3.5 w-3.5" />
          <span>Presenting</span>
        </div>
        <button
          type="button"
          onClick={() => setChatOpen((c) => !c)}
          aria-label="Toggle chat preview"
          className={`t-press h-8 w-8 rounded-full flex items-center justify-center cursor-pointer ${
            chatOpen ? "bg-blue-500/25 text-blue-300" : "bg-white/10 text-white"
          }`}
        >
          <MessageCircle className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
