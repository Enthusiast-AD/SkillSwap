import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { LoadingScreen } from "../../components/LoadingScreen";
import { ExternalLink, Clock, Video, Users, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

export default function MeetingRoom() {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [opened, setOpened] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await api.get(`/sessions/${sessionId}`);
        if (res.data.success) setSession(res.data.data);
        else {
          toast.error("Session not found");
          navigate("/dashboard/sessions");
        }
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to load session");
        navigate("/dashboard/sessions");
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const openMeetingTab = () => {
    setOpened(true);
    window.open(`/meet/${sessionId}`, "_blank", "noopener,noreferrer");
  };

  if (loading || !user) return <LoadingScreen label="Checking session" />;

  const scheduledAt = session?.scheduledAt ? new Date(session.scheduledAt) : null;
  const joinWindow = scheduledAt
    ? {
        start: scheduledAt.getTime() - 10 * 60 * 1000,
        end: scheduledAt.getTime() + ((session?.durationMinutes || 60) + 15) * 60 * 1000,
      }
    : null;
  const canJoin = Boolean(joinWindow && nowMs >= joinWindow.start && nowMs <= joinWindow.end);
  const isTeacher = user.id === session?.teacher?.id;

  const participant = (p: any, role: string) => (
    <div className="flex items-center gap-3 min-w-0">
      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
        {(p?.name || "?").charAt(0)}
      </div>
      <div className="min-w-0 text-left">
        <p className="text-sm font-medium truncate text-foreground">{p?.name || "Unknown"}</p>
        <p className="text-[11px] text-muted-foreground">{role}</p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-[65vh] py-8">
      <Card className="w-full max-w-md p-7 sm:p-8 border-border bg-card shadow-sm">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
          <Video className="w-5 h-5 text-primary" />
        </div>
        <h1 className="font-display text-xl font-semibold tracking-tight text-center mb-1">
          {session?.topic || "Session"}
        </h1>
        {scheduledAt && (
          <p className="text-sm text-muted-foreground text-center mb-1">
            {scheduledAt.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
          </p>
        )}
        <p className="text-xs text-muted-foreground mb-6 flex items-center justify-center gap-1">
          <Clock className="w-3.5 h-3.5" /> {session?.durationMinutes || 60} minutes
        </p>

        <div className="flex items-center justify-between gap-4 mb-6 px-3 py-3 rounded-xl bg-muted/60 border border-border/70">
          {participant(session?.teacher, "Host")}
          <div className="flex flex-col items-center gap-0.5 text-muted-foreground shrink-0">
            <Video className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] uppercase tracking-wider font-medium">1:1 Live</span>
          </div>
          {participant(session?.learner, "Student")}
        </div>

        {opened ? (
          <div className="space-y-3 text-center">
            <p className="text-sm text-primary font-medium">
              Classroom opened in a new tab.
            </p>
            <p className="text-xs text-muted-foreground">
              Return here or check Sessions after finishing to leave a review.
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link to={`/meet/${sessionId}`}>
                Open here instead <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        ) : canJoin ? (
          <div className="space-y-2.5">
            <Button asChild className="w-full">
              <Link to={`/meet/${sessionId}`}>
                <Video className="w-4 h-4" /> Enter classroom
              </Link>
            </Button>
            <Button variant="outline" onClick={openMeetingTab} className="w-full">
              <ExternalLink className="w-4 h-4" /> Open in new tab
            </Button>
            <p className="text-xs text-muted-foreground text-center pt-1 leading-relaxed">
              {isTeacher
                ? "You are the host. The class timer starts once both participants are in the room."
                : "You can check your camera and microphone in the lobby before joining."}
            </p>
          </div>
        ) : joinWindow && nowMs < joinWindow.start ? (
          <p className="text-sm text-amber-600 text-center font-medium">
            Join opens {new Date(joinWindow.start).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
          </p>
        ) : joinWindow && nowMs > joinWindow.end ? (
          <p className="text-sm text-amber-600 text-center font-medium">
            This session window has passed.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground text-center">
            This session is not scheduled yet.
          </p>
        )}

        {!canJoin && (
          <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Users className="w-3.5 h-3.5" /> Rooms open 10 minutes before start.
          </div>
        )}
      </Card>
    </div>
  );
}
