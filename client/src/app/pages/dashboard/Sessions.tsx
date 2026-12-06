import { useEffect, useState } from "react";
import {
  Video,
  Calendar,
  Clock,
  User,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Scale,
  Coins,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { format } from "date-fns";

interface Session {
  id: string;
  status: "PENDING" | "SCHEDULED" | "COMPLETED" | "CANCELLED";
  mode: "BARTER" | "CREDITS";
  topic: string;
  scheduledAt?: string | null;
  durationMinutes?: number;
  actualDurationMinutes?: number | null;
  creditsReserved?: number;
  teacherId?: string;
  learnerId?: string;
  teacher?: { id: string; name: string; avatar?: string };
  learner?: { id: string; name: string; avatar?: string };
  skill?: { name: string };
  myReview?: { id: string; rating: number } | null;
}

type FilterTab = "ALL" | "SCHEDULED" | "PENDING" | "COMPLETED";

export default function Sessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [unread, setUnread] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<FilterTab>("ALL");
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const [sessionsRes, unreadRes] = await Promise.all([
        api.get("/sessions"),
        api.get("/sessions/unread-counts"),
      ]);
      if (sessionsRes.data.success) setSessions(sessionsRes.data.data);
      if (unreadRes.data.success) setUnread(unreadRes.data.data);
    } catch (error) {
      console.error("Failed to load sessions", error);
    } finally {
      setLoading(false);
    }
  };

  const getWindow = (s: Session) => {
    if (s.status !== "SCHEDULED" || !s.scheduledAt) return null;
    const start = new Date(s.scheduledAt).getTime() - 10 * 60 * 1000;
    const end =
      new Date(s.scheduledAt).getTime() + ((s.durationMinutes || 60) + 15) * 60 * 1000;
    return { start, end };
  };

  const statusStyles: Record<string, string> = {
    SCHEDULED: "bg-primary/10 text-primary border-primary/25",
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    CANCELLED: "bg-muted text-muted-foreground border-border",
  };

  const filtered =
    filter === "ALL" ? sessions : sessions.filter((s) => s.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
            Sessions
          </h1>
          <p className="text-muted-foreground mt-1.5 text-[15px]">
            Chat, agree on a time, and join your live meetings.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-card p-1 gap-1 self-start">
          {(["ALL", "SCHEDULED", "PENDING", "COMPLETED"] as FilterTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                filter === tab
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "ALL"
                ? "All"
                : tab === "SCHEDULED"
                  ? "Scheduled"
                  : tab === "PENDING"
                    ? "Pending"
                    : "Completed"}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed border-border">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="font-display text-lg font-semibold tracking-tight">
              {sessions.length === 0 ? "No sessions yet" : "No sessions in this view"}
            </h3>
            <p className="text-muted-foreground text-sm mt-1 mb-5">
              {sessions.length === 0
                ? "Request a session from a match to get started."
                : "Switch filters or find a new peer match."}
            </p>
            <Button onClick={() => navigate("/dashboard/matching")}>
              Find Matches <ChevronRight className="w-4 h-4" />
            </Button>
          </Card>
        ) : (
          filtered.map((session) => {
            const isRequester =
              session.learnerId === user?.id || session.learner?.id === user?.id;
            const otherPerson = isRequester ? session.teacher : session.learner;
            const win = getWindow(session);
            const joinable = Boolean(win && nowMs >= win.start && nowMs <= win.end);
            const windowPassed = Boolean(win && nowMs > win.end);

            return (
              <Card key={session.id} className="t-lift p-5 sm:p-6 border-border bg-card">
                <div className="flex flex-col lg:flex-row gap-5 lg:items-center justify-between">
                  <div className="flex gap-4 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-muted flex items-center justify-center shrink-0 border border-border overflow-hidden">
                      {otherPerson?.avatar ? (
                        <img
                          src={otherPerson.avatar}
                          alt={otherPerson.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5 text-muted-foreground" strokeWidth={1.8} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            statusStyles[session.status] || "border-border text-muted-foreground"
                          }`}
                        >
                          {session.status.toLowerCase()}
                        </Badge>
                        <Badge variant="outline" className="text-xs border-border text-muted-foreground">
                          {session.mode === "BARTER" ? (
                            <>
                              <Scale className="w-3 h-3 mr-1" /> Barter
                            </>
                          ) : (
                            <>
                              <Coins className="w-3 h-3 mr-1" /> Credit-paid
                            </>
                          )}
                        </Badge>
                      </div>
                      <h3 className="font-semibold tracking-tight truncate">{session.topic}</h3>
                      <p className="text-sm text-muted-foreground truncate mt-0.5">
                        with {otherPerson?.name || "Unknown"}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2 flex-wrap">
                        {session.scheduledAt ? (
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />{" "}
                            {format(new Date(session.scheduledAt), "MMM d, yyyy h:mm a")}
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-amber-600">
                            <Clock className="w-3.5 h-3.5" /> Time not agreed yet
                          </span>
                        )}
                        {session.durationMinutes ? (
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" /> {session.durationMinutes} min
                          </span>
                        ) : null}
                      </div>
                      {session.status === "COMPLETED" &&
                        session.actualDurationMinutes != null && (
                          <p className="text-xs text-muted-foreground mt-1.5">
                            Ran {session.actualDurationMinutes} min
                            {session.mode === "CREDITS"
                              ? ` • billed ${Math.min(
                                  session.actualDurationMinutes,
                                  session.durationMinutes ?? session.actualDurationMinutes
                                )} credits`
                              : " • barter"}
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 lg:items-end shrink-0">
                    <Button
                      variant="outline"
                      className="w-full lg:w-auto"
                      onClick={() => navigate(`/dashboard/session/${session.id}`)}
                    >
                      <MessageSquare className="w-4 h-4" />
                      {session.status === "PENDING"
                        ? isRequester
                          ? "Chat & schedule"
                          : "Review request"
                        : "Open session"}
                      {unread[session.id] ? (
                        <span className="ml-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[11px] font-semibold">
                          {unread[session.id]}
                        </span>
                      ) : null}
                    </Button>
                    {joinable && (
                      <Button
                        className="w-full lg:w-auto"
                        onClick={() => navigate(`/meet/${session.id}`)}
                      >
                        <Video className="w-4 h-4" /> Join classroom
                      </Button>
                    )}
                    {session.status === "SCHEDULED" && !joinable && session.scheduledAt && (
                      <p className="text-xs text-muted-foreground text-center lg:text-right">
                        {windowPassed
                          ? "Session window has passed"
                          : "Join opens 10 min before start"}
                      </p>
                    )}
                    {session.status === "COMPLETED" && !session.myReview && (
                      <Button
                        variant="outline"
                        className="w-full lg:w-auto text-primary border-primary/30 hover:bg-primary/5"
                        onClick={() => navigate(`/dashboard/session/${session.id}/review`)}
                      >
                        <CheckCircle2 className="w-4 h-4" /> Leave review
                      </Button>
                    )}
                    {session.status === "COMPLETED" && session.myReview && (
                      <p className="text-xs text-primary font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Reviewed ·{" "}
                        {session.myReview.rating}/5
                      </p>
                    )}
                    {session.status === "PENDING" && isRequester && (
                      <p className="text-xs text-amber-600 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" /> Awaiting teacher's response
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
