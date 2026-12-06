import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LiveKitRoom,
  useTracks,
  RoomAudioRenderer,
  useRoomContext,
  useLocalParticipant,
  VideoTrack,
} from "@livekit/components-react";
import { Track, RoomEvent, ConnectionState } from "livekit-client";
import "@livekit/components-styles";
import {
  MessageCircle,
  X,
  PhoneOff,
  Clock,
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  Users,
  Pin,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { LoadingScreen } from "../../components/LoadingScreen";
import { Logo } from "../../components/Logo";
import { Button } from "../../components/ui/button";
import { toast } from "sonner";
import api from "../../services/api";

type PinnedRef = { identity: string; source: Track.Source } | null;

interface ChatMessageItem {
  id: string;
  from: string;
  mine: boolean;
  text: string;
  ts: number;
}

interface MediaPreferences {
  audioEnabled: boolean;
  videoEnabled: boolean;
  audioDeviceId: string;
  videoDeviceId: string;
  outputDeviceId: string;
}

function initials(name?: string) {
  return (name || "?")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function VideoTile({
  trackRef,
  isStage,
  isPinned,
  onPinToggle,
  onSelectTile,
  live,
}: {
  trackRef: any;
  isStage?: boolean;
  isPinned?: boolean;
  onPinToggle?: () => void;
  onSelectTile?: () => void;
  live?: boolean;
}) {
  const participant = trackRef.participant;
  const isSelf = Boolean(participant.isLocal);
  const isCamera = trackRef.source === Track.Source.Camera;
  const hasVideo = Boolean(
    trackRef.publication?.videoTrack && !trackRef.publication.isMuted
  );
  const isSpeaking = participant.isSpeaking;
  const micMuted = !participant.isMicrophoneEnabled;

  return (
    <div
      onClick={!isStage ? onSelectTile : undefined}
      className={`relative rounded-xl overflow-hidden bg-[#12141a] border transition-colors ${
        isPinned ? "border-blue-500/70" : "border-white/10"
      } ${isStage ? "h-full w-full" : "h-full w-full cursor-pointer hover:border-blue-400/50"}`}
    >
      {hasVideo ? (
        <VideoTrack
          trackRef={trackRef}
          className={`w-full h-full ${
            isStage ? "object-contain" : "object-cover"
          } ${isSelf && isCamera ? "-scale-x-100" : ""}`}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#171a22] to-[#0d0f14]">
          <div
            className={`rounded-full bg-slate-800 border border-white/10 flex items-center justify-center font-display font-semibold text-slate-200 ${
              isStage ? "w-20 h-20 text-2xl" : "w-10 h-10 text-sm"
            }`}
          >
            {initials(participant.name || participant.identity)}
          </div>
          {isStage && (
            <span className="text-xs text-slate-400 font-medium">
              {isSelf
                ? "Your camera is off"
                : `${participant.name || participant.identity} turned camera off`}
            </span>
          )}
        </div>
      )}

      {isSpeaking && live && (
        <div className="absolute inset-0 rounded-xl ring-2 ring-blue-500/80 pointer-events-none" />
      )}

      <div className="absolute bottom-0 inset-x-0 p-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/65 backdrop-blur-sm text-[11px] font-medium text-white max-w-[78%]">
            {micMuted && <MicOff className="w-3 h-3 text-red-400 shrink-0" />}
            <span className="truncate">
              {isSelf ? "You" : participant.name || participant.identity}
            </span>
            {trackRef.source === Track.Source.ScreenShare && (
              <span className="text-blue-400 text-[10px] shrink-0">• presenting</span>
            )}
          </div>
          {isStage && onPinToggle && live && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPinToggle();
              }}
              title={isPinned ? "Unpin" : "Pin to stage"}
              className={`p-1.5 rounded-md bg-black/65 backdrop-blur-sm transition-colors cursor-pointer ${
                isPinned ? "text-blue-400" : "text-white/75 hover:text-white"
              }`}
            >
              <Pin className={`w-3.5 h-3.5 ${isPinned ? "fill-current" : ""}`} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ChatPanel({
  messages,
  onSend,
  onClose,
}: {
  messages: ChatMessageItem[];
  onSend: (text: string) => void;
  onClose: () => void;
}) {
  const [input, setInput] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    onSend(text);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0e1015] border-l border-white/10">
      <div className="flex items-center justify-between px-4 h-12 border-b border-white/10 shrink-0">
        <span className="text-sm font-semibold flex items-center gap-2 text-white">
          <MessageCircle className="w-4 h-4 text-blue-400" /> Class chat
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 hover:bg-white/10 rounded-md text-slate-300 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && (
          <p className="text-sm text-slate-500 text-center pt-6">
            No messages yet. Share links or notes here.
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[82%] px-3 py-2 rounded-xl text-sm ${
                m.mine
                  ? "bg-blue-600 text-white"
                  : "bg-white/10 border border-white/10 text-white"
              }`}
            >
              <p
                className={`text-[10px] mb-0.5 font-medium ${
                  m.mine ? "text-blue-100" : "text-slate-400"
                }`}
              >
                {m.from}
              </p>
              <p className="break-words leading-snug">{m.text}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="p-3 border-t border-white/10">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Message classroom..."
            className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={handleSend}
            className="t-press px-3.5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 cursor-pointer"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

function PreJoinLobby({
  session,
  isTeacher,
  prefs,
  onChangePrefs,
  onJoin,
  onBack,
}: {
  session: any;
  isTeacher: boolean;
  prefs: MediaPreferences;
  onChangePrefs: React.Dispatch<React.SetStateAction<MediaPreferences>>;
  onJoin: () => void;
  onBack: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    let active = true;

    async function setupPreview() {
      stopStream();
      setPermissionError(null);

      if (!prefs.videoEnabled && !prefs.audioEnabled) {
        if (videoRef.current) videoRef.current.srcObject = null;
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: prefs.videoEnabled
            ? prefs.videoDeviceId
              ? { deviceId: { exact: prefs.videoDeviceId } }
              : true
            : false,
          audio: prefs.audioEnabled
            ? prefs.audioDeviceId
              ? { deviceId: { exact: prefs.audioDeviceId } }
              : true
            : false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = prefs.videoEnabled ? stream : null;
        }

        const list = await navigator.mediaDevices.enumerateDevices();
        if (active) setDevices(list);
      } catch (err: any) {
        if (!active) return;
        const msg =
          err?.name === "NotAllowedError"
            ? "Camera or microphone permission was denied. Allow access in your browser address bar, or join muted."
            : "Could not access camera or microphone. Check that no other app is using them.";
        setPermissionError(msg);
      }
    }

    setupPreview();
    return () => {
      active = false;
      stopStream();
    };
  }, [prefs.audioEnabled, prefs.videoEnabled, prefs.audioDeviceId, prefs.videoDeviceId, stopStream]);

  const audioInputs = devices.filter((d) => d.kind === "audioinput");
  const videoInputs = devices.filter((d) => d.kind === "videoinput");
  const audioOutputs = devices.filter((d) => d.kind === "audiooutput");

  const handleEnter = () => {
    stopStream();
    onJoin();
  };

  return (
    <div className="min-h-[100dvh] bg-[#0B0D12] text-white flex flex-col">
      <div className="flex items-center justify-between px-4 sm:px-6 h-14 border-b border-white/10 bg-[#0E1117]">
        <div className="flex items-center gap-3 min-w-0">
          <Logo className="w-7 h-7" tone="light" />
          <div className="min-w-0">
            <h1 className="text-sm font-semibold truncate">{session?.topic || "Session"}</h1>
            <p className="text-[11px] text-slate-400">
              {session?.durationMinutes || 60} min · {isTeacher ? "Host" : "Student"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl grid lg:grid-cols-[1.25fr_1fr] gap-6 items-center">
          {/* Local Preview */}
          <div className="space-y-3">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-[#12151e] border border-white/10 flex items-center justify-center">
              {prefs.videoEnabled && !permissionError ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover -scale-x-100"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  <div className="w-16 h-16 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-lg font-display font-semibold text-white">
                    {initials(isTeacher ? session?.teacher?.name : session?.learner?.name)}
                  </div>
                  <span className="text-xs">
                    {permissionError ? "Camera unavailable" : "Camera is off"}
                  </span>
                </div>
              )}

              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChangePrefs((p) => ({ ...p, audioEnabled: !p.audioEnabled }))
                  }
                  className={`t-press w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                    prefs.audioEnabled
                      ? "bg-black/70 text-white border border-white/15 hover:bg-black/90"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {prefs.audioEnabled ? (
                    <Mic className="w-4 h-4" />
                  ) : (
                    <MicOff className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangePrefs((p) => ({ ...p, videoEnabled: !p.videoEnabled }))
                  }
                  className={`t-press w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                    prefs.videoEnabled
                      ? "bg-black/70 text-white border border-white/15 hover:bg-black/90"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {prefs.videoEnabled ? (
                    <Video className="w-4 h-4" />
                  ) : (
                    <VideoOff className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {permissionError && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{permissionError}</span>
              </div>
            )}
          </div>

          {/* Device Pickers & Join CTA */}
          <div className="rounded-2xl border border-white/10 bg-[#11141c] p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-white">
                Ready to join?
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                With {isTeacher ? session?.learner?.name : session?.teacher?.name} ·{" "}
                {session?.mode === "BARTER" ? "Direct barter" : "Credit-paid"}
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-400">Microphone</label>
                <select
                  value={prefs.audioDeviceId}
                  onChange={(e) =>
                    onChangePrefs((p) => ({ ...p, audioDeviceId: e.target.value }))
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#181c26] px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">Default microphone</option>
                  {audioInputs.map((d, idx) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.label || `Microphone ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-400">Camera</label>
                <select
                  value={prefs.videoDeviceId}
                  onChange={(e) =>
                    onChangePrefs((p) => ({ ...p, videoDeviceId: e.target.value }))
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#181c26] px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">Default camera</option>
                  {videoInputs.map((d, idx) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.label || `Camera ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>

              {audioOutputs.length > 0 && (
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-400">Speakers</label>
                  <select
                    value={prefs.outputDeviceId}
                    onChange={(e) =>
                      onChangePrefs((p) => ({ ...p, outputDeviceId: e.target.value }))
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#181c26] px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="">Default speakers</option>
                    {audioOutputs.map((d, idx) => (
                      <option key={d.deviceId} value={d.deviceId}>
                        {d.label || `Speaker ${idx + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <Button onClick={handleEnter} size="pill" className="w-full h-11">
              <Video className="w-4 h-4" /> Join class
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ClassRoom({
  session,
  isTeacher,
  teacherId,
  learnerId,
  userId,
  outputDeviceId,
  onLiveChange,
  onHostEndedSession,
  onLeave,
}: {
  session: any;
  isTeacher: boolean;
  teacherId: string;
  learnerId: string;
  userId: string;
  outputDeviceId: string;
  onLiveChange: (live: boolean) => void;
  onHostEndedSession: () => void;
  onLeave: () => void;
}) {
  const room = useRoomContext();
  const [pinned, setPinned] = useState<PinnedRef>(null);
  const [teacherPresent, setTeacherPresent] = useState(false);
  const [learnerPresent, setLearnerPresent] = useState(false);
  const [hadPeerOnce, setHadPeerOnce] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [unreadChat, setUnreadChat] = useState(0);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const startedMsRef = useRef<number | null>(
    session?.startedAt ? new Date(session.startedAt).getTime() : null
  );
  const showChatRef = useRef(showChat);
  showChatRef.current = showChat;

  const { localParticipant, isMicrophoneEnabled, isCameraEnabled, isScreenShareEnabled } =
    useLocalParticipant();

  const live = isTeacher ? learnerPresent : teacherPresent;

  useEffect(() => {
    if (live) {
      setHadPeerOnce(true);
      if (!startedMsRef.current) startedMsRef.current = Date.now();
    }
    onLiveChange(live);
  }, [live, onLiveChange]);

  // Apply chosen speaker device if supported by browser
  useEffect(() => {
    if (!outputDeviceId) return;
    room.switchActiveDevice("audiooutput", outputDeviceId).catch(() => {});
  }, [room, outputDeviceId]);

  // Presence watcher
  useEffect(() => {
    const update = () => {
      const localId = room.localParticipant.identity;
      setTeacherPresent(localId === teacherId || room.remoteParticipants.has(teacherId));
      setLearnerPresent(localId === learnerId || room.remoteParticipants.has(learnerId));
    };
    update();
    room.on(RoomEvent.ParticipantConnected, update);
    room.on(RoomEvent.ParticipantDisconnected, update);
    room.on(RoomEvent.ConnectionStateChanged, update);
    return () => {
      room.off(RoomEvent.ParticipantConnected, update);
      room.off(RoomEvent.ParticipantDisconnected, update);
      room.off(RoomEvent.ConnectionStateChanged, update);
    };
  }, [room, teacherId, learnerId]);

  // Persistent data channel listener (chat + host end-session signal)
  useEffect(() => {
    const handleData = (payload: Uint8Array, participant?: any) => {
      const raw = new TextDecoder().decode(payload);
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.type === "end_session" && participant?.identity === teacherId) {
          onHostEndedSession();
          return;
        }
        if (parsed?.type === "chat" && typeof parsed.text === "string") {
          setMessages((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              from: parsed.senderName || participant?.name || "Peer",
              mine: false,
              text: parsed.text,
              ts: parsed.ts || Date.now(),
            },
          ]);
          if (!showChatRef.current) setUnreadChat((c) => c + 1);
          return;
        }
      } catch {
        // Fallback plain-text payload
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          from: participant?.name || participant?.identity || "Peer",
          mine: false,
          text: raw,
          ts: Date.now(),
        },
      ]);
      if (!showChatRef.current) setUnreadChat((c) => c + 1);
    };

    room.on(RoomEvent.DataReceived, handleData);
    return () => {
      room.off(RoomEvent.DataReceived, handleData);
    };
  }, [room, teacherId, onHostEndedSession]);

  // Elapsed timer while class is live or has started
  useEffect(() => {
    if (!live) return;
    const base = startedMsRef.current ?? Date.now();
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - base) / 1000)));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [live]);

  const sendChat = async (text: string) => {
    const payload = JSON.stringify({
      type: "chat",
      text,
      senderName: localParticipant.name || "Peer",
      ts: Date.now(),
    });
    try {
      await room.localParticipant.publishData(new TextEncoder().encode(payload), {
        reliable: true,
      });
      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-${Math.random()}`, from: "You", mine: true, text, ts: Date.now() },
      ]);
    } catch {
      toast.error("Could not send message. Check your connection.");
    }
  };

  const toggleMic = async () => {
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch {
      toast.error("Could not toggle microphone. Check browser permissions.");
    }
  };

  const toggleCamera = async () => {
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled);
    } catch {
      toast.error("Could not toggle camera. Check browser permissions.");
    }
  };

  const toggleScreen = async () => {
    try {
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled);
    } catch {
      toast.error("Screen sharing was cancelled or blocked.");
    }
  };

  const handleHostEndClass = async () => {
    try {
      const payload = JSON.stringify({ type: "end_session" });
      await room.localParticipant.publishData(new TextEncoder().encode(payload), {
        reliable: true,
      });
    } catch {
      // Proceed even if broadcast fails
    }
    try {
      await room.disconnect();
    } catch {
      // ignore
    }
    onLeave();
  };

  const handleLeave = async () => {
    try {
      await room.disconnect();
    } catch {
      // ignore
    }
    onLeave();
  };

  const tracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: true },
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ]);

  const cameraTracks = tracks.filter((t: any) => t.source === Track.Source.Camera);
  const screenTracks = tracks.filter((t: any) => t.source === Track.Source.ScreenShare);

  const teacherCam = cameraTracks.find((t: any) => t.participant.identity === teacherId);
  const anyScreen = screenTracks[0];
  const teacherScreen = screenTracks.find((t: any) => t.participant.identity === teacherId);
  const remoteCam = cameraTracks.find((t: any) => t.participant.identity !== userId);
  const localCam = cameraTracks.find((t: any) => t.participant.identity === userId);

  const stage: any =
    (pinned &&
      tracks.find(
        (t: any) =>
          t.participant.identity === pinned.identity && t.source === pinned.source
      )) ||
    teacherScreen ||
    anyScreen ||
    teacherCam ||
    remoteCam ||
    localCam ||
    null;

  const stageParticipantId = stage?.participant?.identity;
  const stageSource = stage?.source;

  const railTracks = tracks.filter((t: any) => {
    const same = t.participant.identity === stageParticipantId;
    if (same && t.source === stageSource) return false;
    return true;
  });

  useEffect(() => {
    if (
      pinned &&
      !tracks.some(
        (t: any) =>
          t.participant.identity === pinned.identity && t.source === pinned.source
      )
    ) {
      setPinned(null);
    }
  }, [tracks, pinned]);

  const togglePin = (identity: string, source: Track.Source) => {
    setPinned((prev) =>
      prev?.identity === identity && prev.source === source ? null : { identity, source }
    );
  };

  const fmtElapsed = (s: number) => {
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const sec = String(s % 60).padStart(2, "0");
    return `${m}:${sec}`;
  };

  const otherName = isTeacher ? session?.learner?.name : session?.teacher?.name;

  return (
    <div className="relative h-full flex flex-col">
      {/* Stage + rail region */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        {/* Non-blocking status banner if peer temporarily disconnected */}
        {!live && hadPeerOnce && (
          <div className="mx-3 mt-3 md:mx-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-3">
            <span>
              {otherName || "Your partner"} disconnected. Waiting for them to rejoin—you can finish and leave whenever you're ready.
            </span>
          </div>
        )}

        {/* Stage */}
        <div className="flex-1 min-h-0 p-3 md:p-4">
          <div className="h-full w-full">
            {stage ? (
              <VideoTile
                trackRef={stage}
                isStage
                isPinned={Boolean(
                  pinned &&
                    stage.participant.identity === pinned.identity &&
                    stage.source === pinned.source
                )}
                onPinToggle={() => togglePin(stage.participant.identity, stage.source)}
                live={live}
              />
            ) : (
              <div className="h-full w-full rounded-xl border border-white/10 bg-[#12141a] flex items-center justify-center text-slate-400 text-sm">
                Connecting video...
              </div>
            )}
          </div>
        </div>

        {/* Participant rail */}
        {railTracks.length > 0 && (
          <div className="shrink-0 px-3 pb-3 md:px-4 md:pb-4">
            <div className="flex gap-2 overflow-x-auto no-scrollbar h-24 md:h-32">
              {railTracks.map((t: any) => (
                <div
                  key={`${t.participant.identity}-${t.source}`}
                  className="h-full w-36 md:w-48 shrink-0"
                >
                  <VideoTile
                    trackRef={t}
                    isPinned={
                      pinned?.identity === t.participant.identity && pinned.source === t.source
                    }
                    onPinToggle={() => togglePin(t.participant.identity, t.source)}
                    onSelectTile={() => togglePin(t.participant.identity, t.source)}
                    live={live}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Initial waiting overlay (only before the other peer has arrived once) */}
        {!live && !hadPeerOnce && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-[#11141c] border border-white/10 rounded-2xl p-8 max-w-sm w-full text-center">
              <div className="w-12 h-12 mx-auto mb-5 rounded-full bg-blue-500/15 flex items-center justify-center">
                <div className="w-2.5 h-2.5 bg-blue-400 rounded-full animate-pulse" />
              </div>
              <h3 className="font-display text-lg font-semibold mb-2 text-white">
                {isTeacher ? "Waiting for your student" : "Waiting for your host"}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-6">
                {isTeacher
                  ? `${otherName || "The learner"} hasn't joined yet. The class starts automatically once they enter.`
                  : `${otherName || "Your host"} will join shortly. Stay on this page to begin.`}
              </p>
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <Clock className="w-3.5 h-3.5" /> Timer begins once both peers are present
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Control bar */}
      <div className="shrink-0 border-t border-white/10 bg-[#0e1117] px-3 py-3 flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMic}
            title={isMicrophoneEnabled ? "Mute microphone" : "Unmute microphone"}
            className={`t-press w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
              isMicrophoneEnabled
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-red-500 text-white hover:bg-red-600"
            }`}
          >
            {isMicrophoneEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={toggleCamera}
            title={isCameraEnabled ? "Turn camera off" : "Turn camera on"}
            className={`t-press w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
              isCameraEnabled
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-red-500 text-white hover:bg-red-600"
            }`}
          >
            {isCameraEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={toggleScreen}
            title={isScreenShareEnabled ? "Stop presenting" : "Present your screen"}
            className={`t-press h-10 px-3.5 rounded-full flex items-center gap-2 text-xs font-medium cursor-pointer ${
              isScreenShareEnabled
                ? "bg-blue-600 text-white hover:bg-blue-500"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <MonitorUp className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isScreenShareEnabled ? "Stop presenting" : "Present"}
            </span>
          </button>
        </div>

        <div className="w-px h-6 bg-white/10 mx-1 hidden sm:block" />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowChat((s) => {
                if (!s) setUnreadChat(0);
                return !s;
              });
            }}
            title="Toggle chat"
            className={`t-press relative w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
              showChat ? "bg-blue-600/25 text-blue-400" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            {unreadChat > 0 && !showChat && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-blue-500 text-[10px] font-semibold text-white flex items-center justify-center">
                {unreadChat > 9 ? "9+" : unreadChat}
              </span>
            )}
          </button>
          <div
            className="hidden sm:flex items-center gap-1.5 px-3 h-10 rounded-full bg-white/10 text-xs text-slate-300"
            title="Participants"
          >
            <Users className="w-3.5 h-3.5" />
            {isTeacher ? (learnerPresent ? "2" : "1") : teacherPresent ? "2" : "1"}
          </div>
          {(live || hadPeerOnce) && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 h-10 rounded-full bg-white/10 text-xs text-slate-300 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-blue-400" /> {fmtElapsed(elapsed)}
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-white/10 mx-1 hidden sm:block" />

        <div className="flex items-center gap-2">
          {isTeacher && (
            <button
              type="button"
              onClick={handleHostEndClass}
              className="t-press h-10 px-4 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>End class</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleLeave}
            className="t-press h-10 px-4 rounded-full bg-red-500/90 hover:bg-red-600 text-white text-xs font-medium flex items-center gap-2 cursor-pointer"
          >
            <PhoneOff className="w-4 h-4" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </div>

      {/* Chat drawer */}
      {showChat && (
        <div className="absolute top-0 right-0 bottom-0 w-80 max-w-[88vw] z-30 t-panel">
          <ChatPanel
            messages={messages}
            onSend={sendChat}
            onClose={() => setShowChat(false)}
          />
        </div>
      )}
    </div>
  );
}

export default function StandaloneMeeting() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [token, setToken] = useState<string>("");
  const [serverUrl, setServerUrl] = useState<string>("");
  const [inLobby, setInLobby] = useState(true);
  const [prefs, setPrefs] = useState<MediaPreferences>({
    audioEnabled: true,
    videoEnabled: true,
    audioDeviceId: "",
    videoDeviceId: "",
    outputDeviceId: "",
  });
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const startTimeRef = useRef<number | null>(null);
  const endedRef = useRef(false);
  const liveStartedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const loadRoomCredentials = useCallback(async () => {
    setLoading(true);
    setConnectionError(null);
    try {
      const [sessionRes, tokenRes] = await Promise.all([
        api.get(`/sessions/${sessionId}`),
        api.get(`/sessions/${sessionId}/token`),
      ]);
      if (sessionRes.data.success && tokenRes.data.success) {
        setSession(sessionRes.data.data);
        setToken(tokenRes.data.data.token);
        const resolvedUrl =
          tokenRes.data.data.url || import.meta.env.VITE_LIVEKIT_URL || "";
        setServerUrl(resolvedUrl);
        if (!resolvedUrl) {
          setConnectionError(
            "LiveKit server URL is missing. Configure VITE_LIVEKIT_URL or LIVEKIT_URL on the server."
          );
        }
      } else {
        toast.error("Session not found");
        navigate("/dashboard/sessions");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load session");
      navigate("/dashboard/sessions");
    } finally {
      setLoading(false);
    }
  }, [sessionId, navigate]);

  useEffect(() => {
    loadRoomCredentials();
  }, [loadRoomCredentials]);

  const endMeeting = useCallback(
    (goToReview = true) => {
      if (endedRef.current) return;
      endedRef.current = true;
      clearTimers();
      let duration = 0;
      if (startTimeRef.current) {
        duration = Math.max(1, Math.ceil((Date.now() - startTimeRef.current) / 60000));
      }
      api.post(`/sessions/${sessionId}/leave`).catch(() => {});
      if (goToReview) {
        navigate(`/dashboard/session/${sessionId}/review?duration=${duration}`);
      }
    },
    [sessionId, navigate, clearTimers]
  );

  const handleConnected = useCallback(() => {
    if (!startTimeRef.current) startTimeRef.current = Date.now();
    setConnected(true);
    setConnectionError(null);
    api.post(`/sessions/${sessionId}/join`).catch(() => {});
  }, [sessionId]);

  const handleLiveChange = useCallback(
    (live: boolean) => {
      if (!live || liveStartedRef.current) return;
      liveStartedRef.current = true;
      const durationMs = (session?.durationMinutes || 60) * 60 * 1000;
      const endId = window.setTimeout(() => {
        if (!endedRef.current) {
          toast.info("Scheduled session time is complete.");
          endMeeting(true);
        }
      }, durationMs);
      timersRef.current.push(endId);

      if (durationMs > 5 * 60 * 1000) {
        const warnId = window.setTimeout(() => {
          if (!endedRef.current) toast.warning("5 minutes remaining in this session.");
        }, durationMs - 5 * 60 * 1000);
        timersRef.current.push(warnId);
      }
    },
    [session, endMeeting]
  );

  const isTeacher = Boolean(user?.id && session?.teacher?.id === user.id);
  const teacherId = session?.teacher?.id;

  const handleHostEndedSession = useCallback(() => {
    if (!endedRef.current) {
      toast.info("The host ended the class.");
      endMeeting(true);
    }
  }, [endMeeting]);

  if (loading || !user) return <LoadingScreen label="Preparing classroom" />;

  if (connectionError) {
    return (
      <div className="min-h-[100dvh] bg-[#0B0D12] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-white/10 bg-[#11141c] p-7 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-500/15 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-red-400" />
          </div>
          <h2 className="font-display text-lg font-semibold">Unable to join video room</h2>
          <p className="text-sm text-slate-400 leading-relaxed">{connectionError}</p>
          <div className="flex gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => navigate(`/dashboard/session/${sessionId}`)}
              className="flex-1 bg-transparent border-white/15 text-white hover:bg-white/10"
            >
              Back to session
            </Button>
            <Button onClick={loadRoomCredentials} className="flex-1">
              <RefreshCw className="w-4 h-4" /> Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (inLobby) {
    return (
      <PreJoinLobby
        session={session}
        isTeacher={isTeacher}
        prefs={prefs}
        onChangePrefs={setPrefs}
        onJoin={() => setInLobby(false)}
        onBack={() => navigate(`/dashboard/session/${sessionId}`)}
      />
    );
  }

  return (
    <div className="h-[100dvh] flex flex-col bg-[#0B0D12] text-white overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 h-12 bg-[#0e1117] border-b border-white/10 shrink-0 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Logo className="w-7 h-7 shrink-0" tone="light" />
          <div className="min-w-0">
            <h1 className="text-sm font-semibold truncate">{session?.topic || "Session"}</h1>
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3" /> {session?.durationMinutes || 60} min
              {isTeacher && <span className="text-blue-400">• Host</span>}
            </p>
          </div>
        </div>
        {connected && (
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Connected
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 flex min-h-0">
        <div className="flex-1 min-w-0 relative">
          {token && serverUrl ? (
            <LiveKitRoom
              token={token}
              serverUrl={serverUrl}
              connect={true}
              onConnected={handleConnected}
              onDisconnected={() => {
                setConnected(false);
              }}
              onError={(err) => {
                toast.error(err?.message || "Connection error in video room");
              }}
              onMediaDeviceFailure={(failure) => {
                toast.error(
                  `Media device issue (${failure ?? "unknown"}). Check camera/mic permissions.`
                );
              }}
              audio={
                prefs.audioEnabled
                  ? prefs.audioDeviceId
                    ? { deviceId: prefs.audioDeviceId }
                    : true
                  : false
              }
              video={
                prefs.videoEnabled
                  ? prefs.videoDeviceId
                    ? { deviceId: prefs.videoDeviceId }
                    : true
                  : false
              }
              options={{ adaptiveStream: true, dynacast: true }}
            >
              <div className="h-full w-full">
                <ClassRoom
                  session={session}
                  isTeacher={isTeacher}
                  teacherId={teacherId}
                  learnerId={session?.learner?.id}
                  userId={user.id}
                  outputDeviceId={prefs.outputDeviceId}
                  onLiveChange={handleLiveChange}
                  onHostEndedSession={handleHostEndedSession}
                  onLeave={() => endMeeting(true)}
                />
                <RoomAudioRenderer />
              </div>
            </LiveKitRoom>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400">
              Video room is unavailable.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
